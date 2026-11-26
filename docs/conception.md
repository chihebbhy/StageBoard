# Conception – StageBoard

## 1. Architecture

```mermaid
flowchart LR
  B[Navigateur<br/>Angular 20] -- "HTTP :4200" --> N[Nginx<br/>conteneur frontend]
  N -- "/ → fichiers statiques" --> B
  N -- "/api/* (proxy)" --> A[API Express<br/>conteneur api :3000]
  A -- Prisma --> D[(PostgreSQL<br/>conteneur db)]
  A -. "/api-docs" .-> S[Swagger UI]
```

- Le navigateur appelle toujours `/api/...` en relatif : Nginx relaie vers l'API, donc pas de CORS ni d'URL codée en dur.
- En développement, `ng serve` joue le même rôle grâce à `proxy.conf.json`.

## 2. Modèle de données

```mermaid
erDiagram
  USER ||--o| COMPANY : "possède (0..1)"
  USER ||--o{ APPLICATION : "dépose"
  COMPANY ||--o{ OFFER : "publie"
  OFFER ||--o{ APPLICATION : "reçoit"

  USER {
    int id PK
    string name
    string email UK
    string password "hash bcrypt"
    enum role "STUDENT | COMPANY | ADMIN"
  }
  COMPANY {
    int id PK
    string name
    string city
    string description "optionnel"
    string website "optionnel"
    int ownerId FK,UK
  }
  OFFER {
    int id PK
    string title
    string description
    string location
    int durationMonths "1..12"
    int stipend "optionnel, TND/mois"
    datetime deadline
    int companyId FK
  }
  APPLICATION {
    int id PK
    string coverLetter
    string cvUrl
    enum status "PENDING | ACCEPTED | REJECTED"
    int studentId FK
    int offerId FK
  }
```

Contraintes : `email` unique, `Company.ownerId` unique (une entreprise par compte), `(studentId, offerId)` unique (une candidature par offre), suppressions en cascade.

## 3. Cas d'utilisation

```mermaid
flowchart LR
  V((Visiteur)) --> UC1[Consulter / rechercher offres et entreprises]
  V --> UC2[S'inscrire / se connecter]
  E((Étudiant)) --> UC1
  E --> UC3[Postuler à une offre]
  E --> UC4[Suivre / modifier / retirer ses candidatures]
  C((Entreprise)) --> UC1
  C --> UC5[Gérer son entreprise]
  C --> UC6[Publier / modifier / supprimer ses offres]
  C --> UC7[Accepter / refuser les candidatures]
  A((Admin)) --> UC8[Modérer toutes les ressources]
```

## 4. Séquence : un étudiant postule

```mermaid
sequenceDiagram
  actor É as Étudiant
  participant F as Angular
  participant I as Interceptors
  participant A as API Express
  participant D as PostgreSQL

  É->>F: /offers/2/apply
  F->>F: authGuard + roleGuard(STUDENT)
  É->>F: Remplit le formulaire (validateurs)
  F->>I: ApplicationService.create()
  I->>A: POST /api/applications + Authorization: Bearer JWT
  A->>A: authenticate, requireRole(STUDENT), validation
  A->>D: offre existe et date limite non dépassée ?
  A->>D: INSERT application
  alt déjà postulé
    D-->>A: violation unique (P2002)
    A-->>I: 409 "Cette ressource existe déjà"
    I-->>É: snackbar d'erreur (errorInterceptor)
  else succès
    A-->>F: 201 + candidature
    F->>F: items.update() (signal) → la liste se met à jour
    F-->>É: snackbar "Candidature envoyée !"
  end
```

## 5. Frontend

### Arborescence

```
src/app/
├── core/       logique non visuelle
│   ├── models.ts           interfaces TypeScript (User, Company, Offer, Application)
│   ├── crud.service.ts     classe abstraite : items/loading (signals) + GET/POST/PUT/DELETE
│   ├── data.services.ts    CompanyService, OfferService, ApplicationService
│   ├── auth.service.ts     token, user, role (signals), login/register/logout
│   ├── guards.ts           authGuard, roleGuard
│   └── interceptors.ts     authInterceptor, errorInterceptor
├── shared/     briques réutilisables
│   ├── offer-card.ts       @Input offer, canManage · @Output remove
│   ├── status-chip.ts      @Input status
│   ├── pipes.ts            deadline, stipend, statusLabel
│   └── validators.ts       futureDateValidator, matchFieldsValidator
└── pages/      composants routés (chargés à la demande)
```

### Routes

| Chemin | Composant | Protection |
|--------|-----------|------------|
| `/offers` | OfferList | public |
| `/offers/:id` | OfferDetail | public |
| `/offers/new` | OfferForm | COMPANY |
| `/offers/:id/edit` | OfferForm | COMPANY, ADMIN |
| `/offers/:offerId/apply` | ApplicationForm | STUDENT |
| `/companies`, `/companies/:id` | CompanyList, CompanyDetail | public |
| `/companies/new` | CompanyForm | COMPANY |
| `/companies/:id/edit` | CompanyForm | COMPANY, ADMIN |
| `/applications` | ApplicationList | connecté |
| `/applications/:applicationId/edit` | ApplicationForm | STUDENT |
| `/login`, `/register` | LoginPage, RegisterPage | public |

### Gestion d'état

Chaque service de données expose `items` et `loading` (signals). Les pages lisent ces signals ; `create`, `update` et `remove` mettent la liste à jour après la réponse de l'API, sans rechargement.
Les recherches et filtres sont des `computed()` dérivés de `items` et d'un signal de saisie.

## 6. Choix techniques

| Choix | Raison |
|-------|--------|
| Express + JavaScript | Même langage que le front, peu de configuration |
| Prisma | Schéma typé, relations et contraintes déclaratives, client généré |
| Spécification OpenAPI écrite à la main (`openapi.js`) | Documentation complète et centralisée, servie par `swagger-ui-express` |
| JWT sans état | Pas de session serveur, simple à transmettre via l'interceptor |
| Composants standalone + lazy loading | Pas de NgModule, chaque page est un chunk séparé |
| Liaison des paramètres de route aux `@Input` | Code des pages plus court que `ActivatedRoute` |
| Contrôles d'accès côté API | Les guards Angular améliorent l'ergonomie mais ne protègent rien seuls |

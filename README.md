# StageBoard – Plateforme d'offres de stage

Application web full stack permettant aux **entreprises** de publier des offres de stage et aux **étudiants** d'y postuler.
Frontend **Angular 20** (Material), API REST **Node.js / Express** documentée avec **Swagger UI**, base **PostgreSQL** (Prisma), le tout conteneurisé avec **Docker**.

![Liste des offres](docs/captures/app-offres.png)

## Fonctionnalités

| Rôle | Ce qu'il peut faire |
|------|---------------------|
| Visiteur | Consulter et rechercher les offres et les entreprises |
| **STUDENT** | Postuler (lettre de motivation + lien CV), modifier une candidature en attente, la retirer, suivre son statut |
| **COMPANY** | Créer et personnaliser la page de son entreprise (logo, couverture, secteur, taille, année de création), publier / modifier / supprimer ses offres, accepter ou refuser les candidatures reçues (décision définitive) |
| **ADMIN** | Tous les droits sur toutes les ressources |

Entités (CRUD complet) : **Company**, **Offer**, **Application** (+ **User** pour l'authentification).

Chaque utilisateur personnalise son **profil** (photo, image de couverture, bio) depuis « Mon profil » ; les entreprises voient le profil public de leurs candidats (sans l'email).

Interface responsive avec **mode sombre** (bouton dans la barre du haut ; suit le réglage du système par défaut, choix mémorisé).

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Docker Engine + Docker Compose v2)
- Ports libres : `4200`, `3000`

## Lancement

```bash
docker compose up --build
```

Optionnel : `cp .env.example .env` pour changer les mots de passe et le secret JWT. Sans `.env`, des valeurs de développement par défaut sont utilisées.

| Service | URL |
|---------|-----|
| Application Angular | http://localhost:4200 |
| API REST | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/api-docs |
| Spécification OpenAPI (JSON) | http://localhost:3000/api-docs.json |

Au démarrage, l'API synchronise le schéma de la base puis insère des données de démonstration.

### Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| ADMIN | `admin@jobboard.tn` | `password123` |
| STUDENT | `etudiant@jobboard.tn` | `password123` |
| COMPANY | `rh@techcorp.tn` | `password123` |

Autres comptes (même mot de passe) : étudiants `ahmed@`, `youssef@`, `mehdi@`, `ilyes@`, `omar@`, `nizar@`, `karim@jobboard.tn` ; entreprises `rh@datawave.tn`, `rh@cloudnova.tn`, `rh@finsmart.tn`, `rh@greenlink.tn`, `rh@medisoft.tn`. Au total : 6 entreprises, 16 offres, 20 candidatures. Les logos et couvertures de démo sont servis par le frontend (`frontend/public/demo`), les photos viennent de pravatar.cc (initiale affichée hors ligne).

Pour repartir d'une base vide : `docker compose down -v`.

## Documentation de l'API (Swagger UI)

Chaque endpoint est documenté : description, paramètres, corps de requête, schémas et codes de réponse (200/201/204/400/401/403/404/409).
Pour tester les routes protégées : `POST /api/auth/login`, copier le `token`, puis bouton **Authorize**.

![Swagger UI](docs/swagger-ui.png)

| Ressource | Endpoints |
|-----------|-----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Companies | `GET/POST /api/companies`, `GET/PUT/DELETE /api/companies/{id}` |
| Offers | `GET/POST /api/offers`, `GET/PUT/DELETE /api/offers/{id}` |
| Applications | `GET/POST /api/applications`, `GET/PUT/DELETE /api/applications/{id}` |

## Principes Angular mis en œuvre

| Principe | Où dans le code |
|----------|-----------------|
| Composants réutilisables `@Input` / `@Output` | `shared/offer-card.ts` (reçoit `offer`, émet `remove`), utilisé dans la liste des offres **et** la fiche entreprise ; `shared/status-chip.ts` |
| Directives structurelles | `@if`, `@for`, `@switch` dans tous les templates (ex. `pages/applications/application-list.ts`) |
| Pipes personnalisés | `shared/pipes.ts` : `deadline` (« Dans 5 jours », « Expirée »), `stipend`, `statusLabel` |
| Services & injection de dépendances | `core/crud.service.ts` (logique CRUD commune), `core/data.services.ts`, `core/auth.service.ts` |
| Routage + paramètres de route | `app.routes.ts` (lazy loading), `:id`, `:offerId`, `:applicationId` liés aux `@Input` via `withComponentInputBinding()` |
| Formulaires réactifs + validateurs personnalisés | `shared/validators.ts` : `futureDateValidator` (date limite), `matchFieldsValidator` (confirmation du mot de passe) ; formulaires dans `pages/*/…-form.ts` |
| HttpClient (CRUD complet) | `core/crud.service.ts` : `GET`, `POST`, `PUT`, `DELETE` |
| Gestion d'état avec Signals | `items`, `loading` dans les services ; `computed()` pour la recherche et les filtres ; `user`, `role` dans `AuthService` |
| Tests unitaires | `core/data.services.spec.ts` (service), `shared/offer-card.spec.ts` (composant), `shared/pipes-validators.spec.ts`, `app.spec.ts` |
| **Bonus** Guards | `core/guards.ts` : `authGuard` (redirection vers `/login?returnUrl=…`), `roleGuard` (rôles dans `data.roles`) |
| **Bonus** Interceptors | `core/interceptors.ts` : `authInterceptor` (ajout du JWT), `errorInterceptor` (message d'erreur centralisé, déconnexion sur 401) |

## Développement sans Docker

```bash
# Base de données seule
docker compose up -d db

# API (port 3000)
cd backend
npm install
# Windows PowerShell : $env:DATABASE_URL="..." ; $env:JWT_SECRET="dev"
export DATABASE_URL=postgresql://jobboard:jobboard@localhost:5432/jobboard JWT_SECRET=dev
npx prisma db push && npm run db:seed && npm run dev
```

Pour exposer le port de la base en local, ajouter `ports: ["5432:5432"]` au service `db`.

```bash
# Frontend (port 4200, /api est redirigé vers l'API par proxy.conf.json)
cd frontend
npm install
npm start
```

## Tests

```bash
cd frontend && npx ng test --watch=false --browsers=ChromeHeadless   # 16 tests (Jasmine/Karma)
cd backend && npm test                                                # 12 tests node:test (règles d'accès : nécessite l'API lancée)
```

Sans Chrome installé, pointer `CHROME_BIN` vers Edge ou Chromium.

## Architecture

```
├── docker-compose.yml        # db (PostgreSQL) + api + frontend
├── .env.example
├── backend/                  # API Express
│   ├── Dockerfile
│   ├── prisma/schema.prisma  # modèle de données
│   ├── prisma/seed.js        # données de démo (idempotent)
│   └── src/
│       ├── app.js            # montage des routes + Swagger UI
│       ├── auth.js           # JWT : authenticate, requireRole
│       ├── http.js           # validation des entrées, gestion des erreurs
│       ├── openapi.js        # spécification OpenAPI 3
│       └── routes/           # auth, companies, offers, applications
├── frontend/                 # Angular 20
│   ├── Dockerfile            # build Node → Nginx
│   ├── nginx.conf            # SPA + proxy /api → api:3000
│   └── src/app/
│       ├── core/             # modèles, services, guards, interceptors
│       ├── shared/           # composants réutilisables, pipes, validateurs
│       └── pages/            # pages routées (auth, offers, companies, applications)
├── docs/                     # cahier des charges, conception, maquettes, démo
├── rapport/                  # rapport PDF
└── presentation/             # support de soutenance
```

**Choix techniques**

- Le frontend appelle `/api` en relatif : en production Nginx relaie vers le conteneur `api`, en développement `proxy.conf.json` relaie vers `localhost:3000`. Pas de CORS ni d'URL codée en dur.
- Les règles d'accès (propriétaire / rôle) sont vérifiées **côté API** ; les guards et l'affichage conditionnel côté Angular servent seulement à l'ergonomie.
- Mots de passe hachés avec bcrypt, authentification sans état par JWT.

## Documentation

| Document | Contenu |
|----------|---------|
| [Cahier des charges](docs/cahier-des-charges.md) | Acteurs, besoins, règles de gestion |
| [Conception](docs/conception.md) | Architecture, modèle de données, cas d'utilisation, séquence, routes |
| [Maquettes](docs/maquettes.md) | Captures de tous les écrans |
| [Scénario de démo](docs/demo.md) | Déroulé de la soutenance |
| [Mise en place GitHub](docs/github.md) | Dépôt, Kanban, Issues, Pull Requests |
| Rapport | `rapport/rapport.pdf` (source HTML, export : `./scripts/export-pdf.sh`) |
| Présentation | `presentation/presentation.pdf` |

## Organisation Git

Une branche par fonctionnalité (`feature/api-crud`, `feature/core-services`, `feature/pages`, `feature/tests`, `feature/docker`, `docs/readme`), fusionnées dans `main` (`--no-ff`, historique visible) ; les évolutions suivantes passent par des Pull Requests GitHub.
Suivi des tâches dans GitHub Projects : *Suivi du projet - StageBoard*.

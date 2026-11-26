# Cahier des charges – StageBoard

## 1. Contexte

Les étudiants cherchent chaque année des stages (stage d'été, PFE) et les entreprises reçoivent des candidatures par email, sans suivi.
**StageBoard** centralise les offres de stage et les candidatures : les entreprises publient leurs offres, les étudiants postulent en ligne et suivent l'état de leurs candidatures.

## 2. Acteurs

| Acteur | Description |
|--------|-------------|
| Visiteur | Personne non connectée |
| Étudiant (`STUDENT`) | Cherche un stage et postule |
| Entreprise (`COMPANY`) | Compte recruteur, possède **une** entreprise |
| Administrateur (`ADMIN`) | Modère toute la plateforme (compte créé par le seed, pas d'inscription) |

## 3. Besoins fonctionnels

### Authentification
- F1. S'inscrire en tant qu'étudiant ou entreprise (nom, email unique, mot de passe ≥ 6 caractères, confirmation).
- F2. Se connecter / se déconnecter ; la session est conservée après rechargement de la page.
- F3. Une session expirée renvoie vers la page de connexion.

### Entreprises
- F4. Tout le monde consulte la liste des entreprises (recherche par nom ou ville) et la fiche d'une entreprise avec ses offres.
- F5. Un compte entreprise crée **son** profil d'entreprise (nom, ville, site web, description), puis le modifie ou le supprime.

### Offres de stage
- F6. Tout le monde consulte et recherche les offres (titre, ville, entreprise) ; la carte affiche durée, gratification et temps restant avant la date limite.
- F7. Une entreprise publie, modifie et supprime **ses** offres (titre, description, lieu, durée 1–12 mois, gratification optionnelle, date limite future).

### Candidatures
- F8. Un étudiant postule à une offre ouverte (lettre de motivation ≥ 50 caractères, lien vers le CV) ; une seule candidature par offre.
- F9. L'étudiant consulte ses candidatures et leur statut, modifie une candidature **en attente** et peut la retirer.
- F10. L'entreprise consulte les candidatures reçues sur ses offres et les accepte ou les refuse.
- F11. Filtrage des candidatures par statut (en attente, acceptée, refusée).

### Administration
- F12. L'administrateur peut modifier ou supprimer toute entreprise, offre ou candidature.

## 4. Règles de gestion

- R1. Un compte `COMPANY` possède au plus une entreprise.
- R2. Seul le propriétaire (ou l'admin) modifie/supprime une entreprise ou ses offres.
- R3. La date limite d'une offre est dans le futur ; une offre expirée n'accepte plus de candidatures.
- R4. Une candidature acceptée ou refusée n'est plus modifiable par l'étudiant.
- R5. Supprimer une entreprise supprime ses offres ; supprimer une offre supprime ses candidatures.

## 5. Besoins non fonctionnels

- API REST documentée avec OpenAPI / Swagger UI (`/api-docs`).
- Sécurité : mots de passe hachés (bcrypt), authentification JWT, contrôles d'accès vérifiés **côté serveur**, validation de toutes les entrées.
- Lancement de tout le projet avec `docker compose up --build`, aucun secret dans le dépôt.
- Interface en français, responsive, basée sur Angular Material.
- Tests unitaires (Angular) et tests d'intégration des règles d'accès (API).

## 6. Hors périmètre

Téléversement de fichiers CV (lien uniquement), messagerie, notifications par email, pagination côté serveur.

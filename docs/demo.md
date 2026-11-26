# Scénario de démonstration (soutenance, ~8 min)

Avant : `docker compose down -v && docker compose up --build` (base propre avec les données de démo).
Ouvrir deux onglets : http://localhost:4200 et http://localhost:3000/api-docs.

| # | Action | Ce que ça montre |
|---|--------|------------------|
| 1 | Liste des offres, taper « devops » dans la recherche | `@for`, signal + `computed()` (filtre sans appel API), pipes `deadline` et `stipend` |
| 2 | Cliquer une offre | Route avec paramètre `:id` lié à un `@Input` |
| 3 | Aller sur `/applications` sans être connecté | `authGuard` → redirection vers `/login?returnUrl=…` |
| 4 | Connexion `etudiant@jobboard.tn` / `password123` | Retour automatique vers la page demandée, `AuthService` (signals) |
| 5 | Offre « Stage PFE » → « Déjà postulé » ; offre « DevOps » → Postuler | Formulaire réactif : erreurs de validation, URL invalide |
| 6 | Envoyer la candidature | `HttpClient` POST, `authInterceptor` (onglet Réseau : en-tête `Authorization`), mise à jour du signal |
| 7 | Renvoyer la même candidature (Swagger ou re-postuler) | `errorInterceptor` : message 409 centralisé |
| 8 | Taper `/offers/new` en étudiant | `roleGuard` → redirection |
| 9 | Connexion `rh@techcorp.tn` → Candidatures → Accepter / Refuser, filtrer par statut | `@switch` par rôle, `PUT`, composant `StatusChip` |
| 10 | Nouvelle offre : choisir une date passée | Validateur personnalisé `futureDateValidator` |
| 11 | Créer l'offre puis la supprimer depuis sa carte | `@Output() remove` de `OfferCard`, `DELETE` |
| 12 | Swagger UI : `POST /auth/login` → Authorize → `GET /applications` | Documentation complète, schémas, codes de réponse |
| 13 | Terminal : `cd frontend && npx ng test --watch=false` | Tests unitaires |

## Questions probables

- **Pourquoi des signals ?** État synchrone et réactif sans `subscribe` dans les templates ; `computed()` recalcule seulement quand une dépendance change.
- **Pourquoi une classe `CrudService` abstraite ?** Les trois ressources ont le même CRUD ; la logique (et ses tests) existe une seule fois.
- **Les guards suffisent-ils pour la sécurité ?** Non : ils améliorent l'ergonomie. L'API vérifie le jeton, le rôle et le propriétaire à chaque requête (tests dans `backend/test/api.test.js`).
- **Pourquoi Nginx proxifie `/api` ?** Même origine pour le navigateur : pas de CORS, pas d'URL d'API codée en dur dans le build.
- **Build multi-étapes ?** L'image finale ne contient que Nginx et les fichiers compilés (pas Node ni `node_modules`).

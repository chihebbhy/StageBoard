#!/usr/bin/env bash
# Creates the labels, the GitHub Project "Suivi du projet - StageBoard" and one Issue per task.
# Prerequisites: GitHub CLI (https://cli.github.com), `gh auth login`, then `gh auth refresh -s project`,
# and the repository already pushed.
# Usage (Git Bash):  REPO=Angluar-ICE4/nom-prenom-projet-angular ./scripts/github-setup.sh
set -euo pipefail

REPO="${REPO:?Set REPO, e.g. REPO=Angluar-ICE4/nom-prenom-projet-angular}"
OWNER="${REPO%%/*}"
DONE_DATE="${DONE_DATE:-$(date +%Y-%m-%d)}"
# Adjust to your real deadlines before running.
RAPPORT_DATE="${RAPPORT_DATE:-2026-12-10}"
SOUTENANCE_DATE="${SOUTENANCE_DATE:-2026-12-15}"

for label in "backend:1d76db" "frontend:d93f0b" "docker:0e8a16" "documentation:0075ca" "tests:fbca04" "gestion:5319e7"; do
  gh label create "${label%%:*}" --color "${label##*:}" --repo "$REPO" --force >/dev/null
done

PROJECT=$(gh project create --owner "$OWNER" --title "Suivi du projet - StageBoard" --format json --jq .number)
gh project link "$PROJECT" --owner "$OWNER" --repo "$REPO" >/dev/null
echo "Project #$PROJECT created"

# issue <title> <label> <due date> <done|todo> <description>
issue() {
  local body url
  body=$(printf '**Responsable :** @me\n\n**Description :** %s\n\n**Date limite :** %s\n\n**État :** %s\n' \
    "$5" "$3" "$([ "$4" = done ] && echo 'Terminé' || echo 'À faire')")
  url=$(gh issue create --repo "$REPO" --title "$1" --label "$2" --assignee @me --body "$body")
  gh project item-add "$PROJECT" --owner "$OWNER" --url "$url" >/dev/null
  [ "$4" = done ] && gh issue close "$url" --reason completed >/dev/null
  echo "  $1 -> $url"
}

D=$DONE_DATE
issue "Cahier des charges"                          documentation "$D" done "Acteurs, besoins fonctionnels et règles de gestion (docs/cahier-des-charges.md)."
issue "Maquettes des écrans"                        documentation "$D" done "Écrans principaux et parcours utilisateurs (docs/maquettes.md)."
issue "Conception : architecture et modèle de données" documentation "$D" done "Architecture, diagramme entité-association, cas d'utilisation, séquence (docs/conception.md)."
issue "Initialisation du dépôt"                     gestion  "$D" done "Structure du dépôt, .gitignore, .env.example, normalisation des fins de ligne."
issue "API : schéma Prisma et données de démo"      backend  "$D" done "Modèles User, Company, Offer, Application ; seed idempotent."
issue "API : authentification JWT et rôles"         backend  "$D" done "Inscription, connexion, /auth/me, middlewares authenticate et requireRole."
issue "API : CRUD entreprises, offres, candidatures" backend "$D" done "Routes REST complètes avec validation des entrées et contrôle du propriétaire."
issue "API : documentation Swagger UI"              backend  "$D" done "Spécification OpenAPI 3 servie sur /api-docs : descriptions, paramètres, corps, codes de réponse."
issue "Front : services, signals, guards, interceptors" frontend "$D" done "CrudService à base de signals, AuthService, authGuard/roleGuard, authInterceptor/errorInterceptor."
issue "Front : composants partagés, pipes, validateurs" frontend "$D" done "OfferCard (@Input/@Output), StatusChip, pipes deadline/stipend/statusLabel, validateurs personnalisés."
issue "Front : pages offres"                        frontend "$D" done "Liste avec recherche, détail, formulaire de création/modification."
issue "Front : pages entreprises"                   frontend "$D" done "Liste, fiche entreprise avec ses offres, formulaire."
issue "Front : authentification et candidatures"    frontend "$D" done "Connexion, inscription, formulaire de candidature, tableau des candidatures par rôle."
issue "Tests unitaires Angular"                     tests    "$D" done "Tests de OfferService, OfferCard, OfferForm, pipes et validateurs."
issue "Tests d'intégration de l'API"                tests    "$D" done "Règles d'accès : 401, 403, 409, statut des candidatures (backend/test/api.test.js)."
issue "Conteneurisation Docker"                     docker   "$D" done "Dockerfiles front (Node puis Nginx) et API, docker-compose avec PostgreSQL."
issue "README"                                      documentation "$D" done "Prérequis, commande de lancement, URL, comptes de démo, capture Swagger."
issue "Rapport (PDF)"                               documentation "$D" done "Rédaction de rapport/rapport.html et export en PDF (rapport/rapport.pdf)."
issue "Support de présentation"                     documentation "$D" done "Diapositives presentation/presentation.html et export en PDF."
issue "Préparation de la soutenance"                gestion  "$SOUTENANCE_DATE" todo "Répéter la démonstration (docs/demo.md) et les explications techniques."

echo
echo "Done. Open the project, rename the Status options to:"
echo "  📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé"
echo "then place the open issues in their column."

# Mise en place GitHub

## 1. Créer et pousser le dépôt

1. Accepter l'invitation de l'organisation **Angluar-ICE4**.
2. Créer le dépôt **vide** `nom-prenom-projet-angular` dans l'organisation (sans README ni .gitignore).
3. Pousser toutes les branches :

```bash
git remote add origin https://github.com/Angluar-ICE4/nom-prenom-projet-angular.git
git push -u origin main
git push origin --all
```

4. *Settings → Collaborators* : ajouter l'enseignant.

## 2. Kanban et Issues

Installer [GitHub CLI](https://cli.github.com), puis :

```bash
gh auth login
gh auth refresh -s project
REPO=Angluar-ICE4/nom-prenom-projet-angular ./scripts/github-setup.sh
```

Le script crée les labels, le projet **Suivi du projet - StageBoard**, une Issue par tâche (responsable, description, date limite, état) et ferme les tâches déjà terminées.
Ensuite, dans le projet : renommer les options du champ *Status* en `📌 Backlog`, `📝 À faire`, `🔄 En cours`, `👀 En revue`, `✅ Terminé`, puis ranger les Issues ouvertes.

## 3. Pull Requests

Les branches `docs/rapport` et `docs/presentation` ne sont **pas** fusionnées : ouvrir une Pull Request pour chacune.

```bash
gh pr create --base main --head docs/rapport --title "Rapport du projet" --body "Closes #<numéro de l'issue Rapport>"
gh pr create --base main --head docs/presentation --title "Support de présentation" --body "Closes #<numéro de l'issue Présentation>"
```

Pour toute nouvelle modification : `git checkout -b feature/xxx`, commits, `git push -u origin feature/xxx`, puis Pull Request → déplacer l'Issue dans *👀 En revue* → fusionner → *✅ Terminé*.

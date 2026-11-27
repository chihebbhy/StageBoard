# Mise en place GitHub

## 1. Dépôt

Le dépôt est `chihebbhy/StageBoard` (privé).

```bash
git remote add origin https://github.com/chihebbhy/StageBoard.git
git push -u origin main
git push origin --all
```

## 2. Kanban et Issues

Installer [GitHub CLI](https://cli.github.com), puis :

```bash
gh auth login
gh auth refresh -s project
REPO=chihebbhy/StageBoard ./scripts/github-setup.sh
```

Le script crée les labels, le projet **Suivi du projet - StageBoard**, une Issue par tâche (responsable, description, date limite, état) et ferme les tâches déjà terminées.
Ensuite, dans le projet : renommer les options du champ *Status* en `📌 Backlog`, `📝 À faire`, `🔄 En cours`, `👀 En revue`, `✅ Terminé`, puis ranger les Issues ouvertes.

## 3. Pull Requests

Chaque modification passe par une branche et une Pull Request :

```bash
git checkout -b feature/xxx
# commits...
git push -u origin feature/xxx
gh pr create --base main --title "..." --body "Closes #<numéro de l'issue>"
```

Déplacer l'Issue dans *👀 En revue*, fusionner la Pull Request, puis *✅ Terminé*.

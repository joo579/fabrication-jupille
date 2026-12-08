# Fabrication Jupille — logiciel PC

## Mettre en ligne (une seule fois)

1. Sur GitHub, crée un nouveau dépôt nommé **fabrication-jupille** (compte `joo579`).
2. Envoie-y tout le contenu de ce dossier (y compris le dossier caché `.github`).
3. Dans le dépôt : **Settings → Actions → General → Workflow permissions** → coche **Read and write permissions**.

## Créer l'installateur

1. Dans le dépôt : **Releases → Draft a new release**.
2. Tag : `v1.0.0` (le même numéro que `"version"` dans `package.json`), puis **Publish release**.
3. Onglet **Actions** : attends que la construction passe au vert (environ 5 min).
4. Dans la release, télécharge **Fabrication-Jupille-Setup-1.0.0.exe** et lance-le sur le PC.

Windows peut afficher « Windows a protégé votre ordinateur » (le programme n'est pas signé) : **Informations complémentaires → Exécuter quand même**.
L'installation se fait dans ta session, sans droits administrateur.

## Publier une mise à jour

1. Modifie les fichiers du dossier `app/`.
2. Augmente `"version"` dans `package.json` (ex. `1.0.1`).
3. Crée une release avec le tag `v1.0.1`.

Les PC où le logiciel est installé la téléchargent seuls et proposent de redémarrer.

## Tester sans installer

Ouvre simplement `app/index.html` dans Edge ou Chrome.

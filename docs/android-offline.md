# MonCV Android — mode hors ligne

Le build Vite `--mode android` utilise un client oRPC local (aucun appel HTTP API),
SQLite via le plugin Tauri SQL, et une identité anonyme locale. Le build desktop
conserve son architecture existante. Aucun compte, serveur Node, URL API, Docker
ou service distant n'est nécessaire au fonctionnement sur Android.

## Compiler

- Installer les dépendances : `pnpm install --frozen-lockfile`.
- Avec Rust installé, préparer le verrou Cargo : `cargo update --workspace --manifest-path src-tauri/Cargo.toml`.
  Le workflow Android exécute cette commande également. Vérifier et committer le nouveau Cargo.lock s'il est régénéré.
- Vérifier : `pnpm --filter web typecheck` puis `pnpm --filter web test src/libs/offline/database.test.ts`.
- Générer le frontend : `pnpm build:web:android`.
- Avec le SDK/NDK Android configurés : `pnpm tauri android build --debug --apk --target aarch64 --ci`.
  GitHub Actions > Android APK > Run workflow réalise ces étapes.
  Les téléchargements de dépendances et polices nécessitent Internet **pendant le build** uniquement.

## Fonctionnalités locales

Création, édition, duplication, suppression, verrouillage, tri, tags, import
JSON, photos incorporées, aperçu PDF et exports PDF/DOCX/JSON via le sélecteur
Android. Le fichier SQLite `moncv-offline.db` est dans le stockage privé de
l'application. Les préférences utilisent le stockage client existant.
Le catalogue embarque IBM Plex Serif, Fira Sans Condensed, Inter, Noto Sans Arabic
et Noto Naskh Arabic, avec leurs licences. Les polices distantes ne sont pas
disponibles ; les CV importés utilisant d'autres familles peuvent changer d'aspect.

Pas de connexion, de partage public par URL, de synchronisation, de statistiques
distantes, d'IA, ni d'import PDF/DOCX par IA. Les JSON contenant une URL de photo
distante sont rejetés : enlever cette URL et réimporter la photo locale.
Les liens externes présents dans un CV restent des liens, non des ressources téléchargées.

## Validation sur téléphone (indispensable)

1. Installer l'APK ARM64 depuis l'artifact moncv-android-offline-debug-apk.
2. Activer le mode avion avant d'ouvrir MonCV. Le tableau de bord doit s'afficher sans VITE_API_URL.
3. Créer un CV, modifier les champs, ajouter une photo et choisir une police locale.
4. Revenir au tableau de bord, fermer et relancer l'application : vérifier les modifications.
5. Tester le PDF, le DOCX et le JSON dans le dossier choisi, puis réimporter le JSON.
6. Tester le français, l'arabe (direction RTL et rendu des glyphes), le verrouillage, la suppression et la duplication.
7. Si un écran de diagnostic apparaît, relever son message exact. Le diagnostic de démarrage et
   la limite de temps d'ouverture SQLite sont conservés. Un échec de sauvegarde déclenche une notification.

Le stockage SQLite n'est pas chiffré par l'application. La désinstallation ou
l'effacement des données peut supprimer tous les CV. Exporter régulièrement les
JSON. Aucune migration automatique des CV du serveur vers SQLite : les importer
par JSON. Une fermeture forcée durant une écriture peut perdre la dernière modification.

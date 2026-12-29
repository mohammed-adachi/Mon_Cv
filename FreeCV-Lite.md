# FreeCV sur Android

Dans Actions → Android APK → Run workflow, choisir le format voulu.

- test-apk produit un APK de test ARM64. Aucune clé personnelle requise. Le nom de l'artefact de test reste inchangé. Le profil Rust de développement désactive les informations de débogage et supprime les symboles. Le débogage natif est donc moins détaillé.
- release-apk produit un APK ARM64 optimisé et signé pour une installation directe.
- release-aab produit un bundle ARM64 signé pour Google Play. Il ne s'installe pas directement. Avant chaque nouvelle publication, augmenter le versionCode Android et vérifier les exigences Play Console.

Les tags v* conservent le mode test. La taille réellement obtenue et le SHA-256 se trouvent dans le résumé du job. Un AAB ne représente pas la taille finale sur le téléphone.

## Signature des deux versions Release

Utiliser la clé existante si l'application a déjà une clé de publication ou d'importation. Pour une première publication uniquement, voici une commande Ubuntu à lancer localement avec un JDK installé. Choisir un mot de passe fort, garder une sauvegarde sécurisée du fichier et du mot de passe hors du dépôt. Ne pas mettre ces valeurs dans une conversation, dans un commit ou dans les journaux.

```bash
umask 077
mkdir -p "$HOME/.freecv"
keytool -genkeypair -keystore "$HOME/.freecv/upload.p12" -storetype PKCS12 -alias freecv -keyalg RSA -keysize 3072 -validity 10000
base64 -w 0 "$HOME/.freecv/upload.p12" > "$HOME/.freecv/upload.b64"
```

Dans le dépôt GitHub, ouvrir Settings → Secrets and variables → Actions → New repository secret. Ajouter les deux secrets suivants.

- FREECV_KEYSTORE_BASE64 contient le texte complet du fichier upload.b64. Ce texte est aussi sensible que la clé privée.
- FREECV_KEYSTORE_PASSWORD contient le mot de passe du fichier upload.p12.

Pour une clé existante avec un alias différent de freecv ou un mot de passe de clé distinct, ajouter aussi FREECV_KEY_ALIAS ou FREECV_KEY_PASSWORD selon le besoin. Réserver le workflow signé à une branche de confiance. Ne jamais publier le fichier de clé.

## Protéger les CV

Exporter chaque CV au format JSON et conserver les copies en dehors de l'application avant de changer de signature. Une nouvelle clé ne permet pas de remplacer directement une application signée avec une autre clé. Même deux builds Debug peuvent avoir des clés différentes sur des runners temporaires. Une désinstallation efface les données locales. Vérifier les sauvegardes avant toute désinstallation.

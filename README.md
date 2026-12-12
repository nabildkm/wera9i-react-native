# Docly — version hors ligne (React Native / Expo)

Application de rappel d'expiration de documents : CIN, passeport, vignette, visite technique, assurance, permis, carte grise.
Tout fonctionne **sur le téléphone**, sans serveur, sans compte, sans paiement.

## Ce que fait cette version

- Ajouter / modifier / supprimer des documents (type, titre, date d'expiration, titulaire, numéro, notes).
- Rappels à 30 jours, 7 jours et 1 jour de l'expiration (plus le délai choisi dans le formulaire), notification locale à 09:00.
- Liste avec code couleur : vert (valide), orange (bientôt), rouge (expiré) + filtre.
- Barre d'onglets en bas : « Mes papiers » et « Paramètres ».
- Paramètres : thème automatique, clair ou sombre, et langue (anglais, français, arabe).

## Ce qui n'est pas là (volontairement)

- Pas de compte, pas de connexion Google : la base est locale (SQLite).
- Pas de synchronisation entre téléphones.
- Pas de paiement / abonnement Pro, pas de limite de documents.
- Pas de backend : le projet Laravel reste à part et n'est pas utilisé ici.

## Structure

```
App.js                 écran liste (point d'entrée)
src/db.js              SQLite local (expo-sqlite) : documents
src/notify.js          notifications locales (expo-notifications), programme les rappels
src/theme.js           palettes claire et sombre, types de documents, calculs de dates
src/DocumentForm.js    formulaire ajout / modification
src/SettingsScreen.js  écran Paramètres : thème, langue, rappels
src/uiTheme.js         contexte du thème (palette claire / sombre)
app.json               configuration Expo (nom, icône, permissions Android)
android/               projet Android généré (expo prebuild) — utilisé pour construire l'APK
```

## Construire un APK

> Avant de zipper une version, lancez `node scripts/version-check.cjs` : il lit la version dans `app.json`, `package.json`, `package-lock.json` et `android/app/build.gradle` et échoue si l’une des quatre n’est pas d’accord (on peut lui passer la version attendue et le versionCode : `node scripts/version-check.cjs 1.0.7 8`).


```bash
npm install
npx expo prebuild --platform android      # déjà fait : dossier android/ inclus
cd android && ./gradlew assembleRelease   # APK : android/app/build/outputs/apk/release/app-release.apk
```

Prérequis : Node 22, JDK 17, Android SDK (platform 37 et build-tools 37.0.0), CMake 3.22.1 et NDK 27.1.12297006. Le projet cible Android API 36. Le dossier Android n’inclut aucune clé : pour un nouveau build local de test, générez une clé de debug dans `android/app/debug.keystore` ou régénérez le projet Android avec Expo. Une nouvelle clé ne permet pas d’installer votre build par-dessus l’APK fourni.
L'APK de test est signé avec la clé de debug. Pour publier sur le Play Store, il faut une vraie clé de signature (`android/app/build.gradle`, section `signingConfigs`) et un `versionCode` incrémenté à chaque envoi.

## Données

La base SQLite vit dans le stockage privé de l'application (`wra9i.db`). Si l'application est désinstallée, la base part avec elle. Les notifications sont reprogrammées à chaque ouverture de l'application.

## Notes de build (machine utilisée pour l'APK livré)

L'APK fourni a été construit sur une machine de 2 Go de RAM, ce qui a demandé quelques réglages. Sur une machine normale, tout peut rester par défaut.

Réglages utilisés dans `android/gradle.properties` (à remettre par défaut si vous avez de la RAM) :

```
org.gradle.jvmargs=-Xmx1280m -XX:MaxMetaspaceSize=384m
org.gradle.workers.max=1
org.gradle.parallel=false
kotlin.compiler.execution.strategy=in-process
android.enableMinifyInReleaseBuilds=false
android.enableResourceOptimizations=false
android.enablePngCrunchInReleaseBuilds=false
reactNativeArchitectures=arm64-v8a
expo.useLegacyPackaging=true
```

Commande exacte utilisée :

```bash
./gradlew assembleRelease --no-daemon --max-workers=1 \
  -PreactNativeArchitectures=arm64-v8a \
  -x lintVitalAnalyzeRelease -x lintVitalReportRelease -x lintVitalRelease
```

Prérequis installés en plus du SDK : `cmake;3.22.1` et le NDK `27.1.12297006` (l'architecture nouvelle compile un petit module C++). `expo.useLegacyPackaging=true` compresse les bibliothèques natives dans l'APK (28 Mo -> 16,9 Mo) et elles sont extraites à l'installation. Pour le Play Store, préférez `useLegacyPackaging=false`, activez R8 (`enableMinifyInReleaseBuilds=true`) et signez avec votre propre clé.

## Version 1.0.1

Ajout simplifié : type, date via le calendrier de l’application, puis Enregistrer. Les champs supplémentaires sont facultatifs. Un build de ce paquet s’installe à côté de l’ancienne application, pas par-dessus (voir la note sur l’identifiant plus bas). Les adaptateurs `.web.js` sont réservés à la vérification visuelle dans le navigateur et ne valident ni SQLite ni les notifications Android.

## Version 1.0.2

Le nouvel écran reprend le modèle crème et vert : prochaine échéance, filtres, état vide et boutons fixes. La barre d’un document indique la part du temps restant depuis son ajout (0 % une fois expiré). L’anglais est la langue initiale. Le sélecteur EN/FR/AR est disponible sur l’accueil et dans Sauvegarde. La préférence est enregistrée dans la base SQLite ; les rappels à venir sont reprogrammés dans la langue choisie. Le sélecteur de date Android et les fenêtres système peuvent suivre la langue du téléphone.

Le paquet Android est `com.nabil_dk.docly`, différent de l’ancien `app.wra9i.local` : Android les traite comme deux applications séparées. Un build de ce paquet s’installe à côté de l’ancienne application, pas par-dessus, et la nouvelle démarre vide ; les documents déjà enregistrés restent dans l’ancienne. Exportez une sauvegarde avant toute désinstallation. Vérification Web (interface seulement) : `npx expo export --platform web --output-dir /tmp/wra9i-web` puis `node scripts/visual-qa.cjs /tmp/wra9i-web /tmp/wra9i-qa` avec Chrome installé.

## Version 1.0.3

Le bas du formulaire ne passe plus sous le bouton Enregistrer : le contenu défilant réserve la hauteur exacte du pied de page, et les liens situés sous le pli restent entiers. Sur les écrans courts (710 px de haut ou moins), les espacements se resserrent pour que le bloc principal tienne au-dessus du pied de page.

## Version 1.0.4

Les trois commandes de l’en-tête (badge hors ligne, langue, sauvegarde) passent dans une barre en bas de l’écran, sous le bouton « + Ajouter un document » et séparée par un filet fin. En arabe la barre est inversée : badge à droite, sauvegarde à gauche. Le choix de la langue s’ouvre dans cette barre et reste sur une seule ligne à 320 px de large. L’écran d’ajout garde uniquement le bouton Enregistrer en bas.

## Version 1.0.7

La barre du bas devient une vraie barre d'onglets, pleine largeur et posée sur un filet fin : « Mes papiers » (avec le nombre de documents sur l'icône) et « Paramètres » (roue dentée), l'onglet actif étant surligné par une pastille arrondie derrière son icône. L'écran Sauvegarde disparaît complètement, avec son bouton, ses textes et l'export / restauration JSON. À la place, un écran Paramètres avec deux blocs : Thème (Automatique, Clair, Sombre) et Langue (English, Français, العربية avec les drapeaux). Le mode sombre est un vrai thème : toutes les pages, la carte de la prochaine échéance, les filtres, les badges, les barres de progression et la barre d'onglets ont leur palette sombre, et le choix du thème comme de la langue est gardé au redémarrage. Les dates ont maintenant leur propre couleur, plus discrète que le titre et confortable à lire dans les deux thèmes, partout où une date s'affiche.

## Version 1.0.8

Le nom de l’app s’affiche en latin, **Docly**, partout : nom et slug Expo, libellé du lanceur, en-tête de la liste, textes d’aide et documentation. Le sélecteur de date quitte le bleu Material par défaut pour le vert de l’app (#0f766e) : en-tête du calendrier, jour sélectionné, boutons Enregistrer et Annuler. L’écran Paramètres ne contient plus que Thème et Langue ; le bloc Rappels (test de notification, nombre de rappels programmés) et son message d’erreur sont retirés. Chaque document programme maintenant trois rappels, à 30 jours, 7 jours et 1 jour de l’expiration, à 09:00 heure locale, plus le délai choisi dans le formulaire s’il est différent. Ils sont reprogrammés à chaque enregistrement et à chaque ouverture, le canal Android est créé avant la programmation, l’autorisation est demandée au moment de l’enregistrement, et un échec de programmation n’est plus avalé : l’app affiche la raison.

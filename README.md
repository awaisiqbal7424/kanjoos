# Kanjoos

Say what you spent. Kanjoos keeps the record. Free for everyone, with no ads. Live at https://kanjoosai.pages.dev. Records stay on the phone, unless the person chooses to log in with Google; then a copy is kept in their account (`ai/src/account.js`). The app counts its users with a random ID and an optional name, never their spending (`ai/src/stats.js`). Kanjoos AI is optional and off until you turn it on; it uses the small helper in `ai/`.

- `docs/` is the web app (iPhone, Android, computer). Cloudflare Pages (project `kanjoosai`) serves this folder; the old GitHub Pages address points people there.
- `android/` is the Android app. It shows the same screens and adds payment alerts, voice, a daily reminder and offline receipt reading.
- `test/` checks the money logic: `node --test test/core.test.js test/ai.test.mjs test/account.test.mjs`

## Put it on an iPhone

1. In this repo, open **Settings > Pages**. Under "Branch" choose `main` and `/docs`, then **Save**. On a free GitHub plan the repo must be public for this. The repo holds only code, never anyone's records.
2. After a minute or two, open `https://YOUR-NAME.github.io/kanjoos/` in Safari on the iPhone.
3. Tap **Share > Add to Home Screen**, then open Kanjoos from the Home Screen.

Records live only on that phone. Use **Settings > Save a backup file** in the app every week.

## Get the Android test APK

Every push to `main` builds it. Open **Releases > Kanjoos test build** and download `kanjoos-test.apk`. Android may warn about apps from outside Google Play, and Play Protect may block apps that read notifications.

## Google Play

`play/` is the app for Google Play (`com.kanjoosai.app`). Every screen is packed inside it, so a change in `docs/` reaches it only with a new build: raise `versionCode` in `play/app/build.gradle`, run **Actions > Google Play file**, sign the `.aab` with the upload key and upload it. The upload key is never in this repo.

`android/app/test.keystore` is public and only for test installs. Never use it for Google Play.

The privacy policy for the store page is `docs/privacy.html`.

## Changing the web app

After any change in `docs/`, raise the number in `const V = 'kanjoos-18'` in `docs/sw.js`, so phones fetch the new version.

## Credits

Rubik font (SIL Open Font License) and Tesseract.js (Apache License 2.0). Licences are next to the files.

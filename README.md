# Design Masters

Website, Facebook landing pages, admin panel and native Android app. One package list feeds all of them.

| Part | Where |
|---|---|
| Main website (English, $) | `src/index.html` → `/` |
| Facebook ad page, USA | `src/start.html` → `/start` |
| Facebook ad page, Bangladesh | `src/bd.html` → `/bd` |
| Orders, packages, settings | `/admin` |
| API | `functions/api` |
| Android app (Kotlin, Compose) | `android/` |

## Change packages
Open `/admin`, tab প্যাকেজ, save. The website and the app both read `/api/content`, so no new app version is needed. `content/default.json` is only the starting list.

## Go live (Cloudflare Pages)
1. Workers & Pages → Create → Pages → connect this repository. Build command `npm run build`, output `dist`.
2. Create a KV namespace and bind it as `DB`.
3. Add a secret `ADMIN_PASSWORD` (12 characters or more).
4. Redeploy. If the address is not `designmasters.pages.dev`, set a `SITE` variable for the build and change `SITE` in `android/app/build.gradle.kts`.

## App
Every push that touches `android/` builds the app and walks through every screen on Android 8 and 16 emulators. Artifacts: `app` (APK files), `shots-*` (screen pictures). `play-store` appears when `KEYSTORE_B64` and `KEYSTORE_PASS` secrets exist (key alias `designmasters`). Raise `versionCode` for each release. Keep `android/app/src/main/assets/content.json` the same as `content/default.json`.

Orders are deleted automatically after two years, as the privacy page says.

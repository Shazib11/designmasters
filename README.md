# Design Masters

Website in English and Bangla, Facebook landing pages, admin panel and native Android app. One set of packages, photos, guides and tips feeds all of them.

| Part | Address | Source |
|---|---|---|
| Website | `/` and `/bn` | `lib/page.js`, `lib/copy.js` |
| Service pages | `/services/...`, `/bn/services/...` | `P` in `lib/copy.js` |
| Guides | `/guides`, `/bn/guides` | admin panel, starting set in `content/guides` |
| Facebook ad pages | `/start` (USA), `/bd` (Bangladesh), not indexed | `lib/page.js` |
| Admin panel | `/admin`, can be installed as its own app | `src/admin.html`, `src/admin.js` |
| API | `/api/...` | `functions/api` |
| Android app (Kotlin, Compose) | | `android/` |

## How it updates itself
No timer, computer or AI is involved. Every page is made when it is opened, using today's date in Dhaka: the tip of the day changes, the order of the photos changes, and a guide appears on its own date. The sitemap and the feeds follow. When dated guides run out, write new ones in the panel.

## Hosting (Cloudflare Pages)
Build command `npm run build`, output `dist`. KV namespace bound as `DB`, secret `ADMIN_PASSWORD` (12 characters or more). After buying a domain, set the variable `SITE` (for example `https://example.com`) for both the build and the functions, and change `SITE` in `android/app/build.gradle.kts`.

If the database cannot be read, visitors get the copy from the last build.

## Starting content
`python3 tools/feed.py` turns `content/guides/*.txt` and `content/tips.txt` into `content/feed.json`. After the first save in the panel, the saved version is used instead.

## App
Every push that touches `android/` builds the app and walks through every screen on Android 8 and 16 emulators. The newest APK and the pictures are on the `app-files` branch. `play-store` appears when `KEYSTORE_B64` and `KEYSTORE_PASS` secrets exist (key alias `designmasters`). Raise `versionCode` for each release. `android/app/src/main/assets/content.json` and `feed.json` must stay the same as the files in `content/`.

Orders are deleted automatically after two years, as the privacy page says.

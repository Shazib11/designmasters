# Design Masters

Website in English and Bangla, Facebook landing pages, admin panel and native Android app. One set of packages, photos, guides and tips feeds all of them.

| Part | Address | Source |
|---|---|---|
| Website | `/` and `/bn` | `lib/page.js`, `lib/copy.js` |
| Service pages | `/services/...`, `/bn/services/...` | `P` in `lib/copy.js` |
| Guides | `/guides`, `/bn/guides` | admin panel, starting set in `content/guides` |
| Facebook ad pages | `/start` (USA), `/bd` (Bangladesh), not indexed | `lib/page.js` |
| Digital invitations | `/services/digital-invitation-card`, maker inside the site at `/invitation-maker` | the maker itself is the separate project `Shazib11/nimontron` |
| Admin panel | `/admin`, can be installed as its own app | `src/admin.html`, `src/admin.js` |
| API | `/api/...` | `functions/api` |
| Android app (Kotlin, Compose) | | `android/` |

## How it updates itself
Every page is made when it is opened, using today's date in Dhaka: the tip, the order of the photos and dated guides change by themselves.

Once an hour `cron/worker.js` (a Worker with an hourly timer) and any visitor may start `functions/_lib/facebook.js`. It reads the newest posts of the owner's Facebook page, Workers AI decides which service each belongs to and writes English and Bangla text, and the post appears on the website and in the app. The page is connected in the panel. Posts deleted on Facebook disappear here too. Test: `node test/facebook.mjs`.

## 3D and speed
Visitors never download a 3D engine. The pen and the service objects are drawn once by `tools/scene` into small pictures (`npm i && npm run build && python3 render.py`), and CSS turns the photos on the first screen. Finished pages are kept in Cloudflare's cache for the visitor's city and renewed in the background after a minute, and posts and reviews are read from KV, not from the database. Changes in the panel show within about two minutes.

## Brand
`public/img/logo.svg`, `logo-dark.svg`, `mark.svg`. PNG files for Facebook are in `brand/`. `python3 tools/pictures.py` makes every icon and share picture again.

## Hosting (Cloudflare Pages)
Build command `npm run build`, output `dist`. KV namespace bound as `DB` (texts, photos, uploaded files), D1 database bound as `SQL` (orders, messages, posts, reviews), Workers AI bound as `AI`, secret `ADMIN_PASSWORD` (12 characters or more). After buying a domain, set the variable `SITE` (for example `https://example.com`) for both the build and the functions, and change `SITE` in `android/app/build.gradle.kts`.

If the database cannot be read, visitors get the copy from the last build.

## Starting content
`python3 tools/feed.py` turns `content/guides/*.txt` and `content/tips.txt` into `content/feed.json`. After the first save in the panel, the saved version is used instead.

## App
Every push that touches `android/` builds the app and walks through every screen on Android 8 and 16 emulators. The newest APK and the pictures are on the `app-files` branch. `play-store` appears when `KEYSTORE_B64` and `KEYSTORE_PASS` secrets exist (key alias `designmasters`). Raise `versionCode` for each release. `android/app/src/main/assets/content.json` and `feed.json` must stay the same as the files in `content/`.

Uploaded files expire after 45 days. Orders older than two years are removed by the hourly timer, as the privacy page says.

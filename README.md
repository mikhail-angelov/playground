# Playground

This app is a naive implementation of [codepen.io](https://codepen.io), designed to demonstrate effective development with AI support.

## [Live](https://js2go.ru/)

## Screens
![image](https://github.com/user-attachments/assets/ca538b38-000d-4226-bf89-98bff0ad3556)

![image](https://github.com/user-attachments/assets/d09f8ef6-7b52-488d-bfba-8e1addc1c1b3)


## Features

- **TypeScript**: Strongly typed programming language that helps catch errors early.
- **React**: A JavaScript library for building user interfaces.
- **Tailwind CSS**: A utility-first CSS framework for rapid UI development.
- **Next.js**: App Router, server rendering and HTTP endpoints.
- **Socket.IO**: Real-time bidirectional communication for collaborative features.
- **localStorage**: Browser-local project drafts, levels and exercise progress.

## Getting Started

To get started with Playground, follow these steps:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/playground.git
   cd playground
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run migration:run
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000` to see your application in action.

## Persistence and publishing

Use the same DB_STORAGE for migrations and the app. Both default to sqlite.db.
Before deploying a new image, back up SQLite, pull the image, run `make migrate`
and check the exit status before switching the application. This command uses
the production Compose volume at /app/database.db. Migration 0003 adds the
published revision and enforces a unique projectId. If duplicate IDs exist,
resolve their ownership before retrying. Migration 0004 also normalizes Telegram
handles. Resolve duplicate nonempty handles before retrying the migration. Find them with
`SELECT lower(ltrim(trim(telegram), '@')), count(*) FROM users GROUP BY 1 HAVING count(*) > 1 AND lower(ltrim(trim(telegram), '@')) <> '';` The migration never deletes projects.

Each publication stages HTML, source JSON and any new cover under a unique
revision. A conditional SQLite write selects the completed revision. A stale
editor receives HTTP 409. Objects from interrupted uploads remain unreferenced.

Studio, Practice and Arcade use Web Locks for local writes. Serve over HTTPS
or localhost. The Socket.IO server exposes join, leave and message for external
clients. Check external usage before retiring it.

## Building for Production

The single-stage Docker build uses Node.js 26 on Alpine. BuildKit caches npm
downloads outside the image. The build disables npm install scripts, keeps
the matching musl binary bundled with
`better-sqlite3` 13.2 and opens an in-memory database to verify it. A missing
or incompatible binary fails the build. No SQLite compiler toolchain is
required. Playwright stays outside the runtime.

To build the application for production, run:

```bash
npm run build
```

The Next.js build lives in `.next` and the Socket.IO server in `dist`.
Local builds serve assets from the application. The release workflow sets
`NEXT_PUBLIC_ASSET_PREFIX=https://js2go-static.storage.yandexcloud.net` during
both the Next.js build and the Docker build. After building, it runs
`node scripts/publish-static.mjs` with the bucket-specific GitHub secrets
`STATIC_ACCESS_KEY_ID` and `STATIC_SECRET_ACCESS_KEY`. It uploads the same
build's hashed files, the versioned Monaco editor, a versioned QuickJS mirror,
the pinned Day.js and Lodash scripts and their type declarations.
The dev and build scripts stage Monaco's browser files from the locked npm
package. Only the release workflow uploads them. Keep previous files
available for existing tabs and rollbacks. The bucket allows anonymous object
reads and CORS from https://js2go.ru. User projects stay in a separate bucket.

## JavaScript practice

Open `/practice` for the interview course. Each exercise has an editable
starter, public tests and a target time and space complexity. Answers and
progress live in this browser, separately from Studio drafts and Arcade levels.

Use Node 22.18+ or a current LTS release to build the practice assets.
Each exercise gets a build fingerprint from its definition, ordered tests,
checker and QuickJS runtime. A changed exercise needs a fresh test run.
Editing creates a new local revision. The worker can update only that
revision's result. If another tab saves an edit, download your copy before
reloading the shared draft.

The dev and build scripts bundle the exercise logic into
`public/practice-worker.js`. The app serves this small worker on the first run.
In release builds the worker fetches the QuickJS engine from jsDelivr at the
installed npm version. It retries from the static bucket if the CDN fails,
exceeds 2.5 seconds or returns different bytes. Both downloads use the SHA-384
integrity value computed from the installed package. Builds without
`NEXT_PUBLIC_ASSET_PREFIX` load the same engine locally from `/quickjs/`.
After editing the worker or problems during development, rerun
`node scripts/prepare-assets.mjs` to refresh it.

Each test uses a fresh QuickJS runtime with a 16 MiB heap limit, an interrupt
deadline and a separate worker timeout. Only synchronous answers are supported.
The results describe public test cases, not a server-verified grade.

After the tests pass, the worker measures batches on four input sizes.
The trend is a log-log fit of timings on this device. The memory column
estimates the lowest QuickJS heap limit under which a prepared call returns
the expected result, in 1 KiB increments. Slow calls skip this search.
Neither measurement proves the worst-case time or auxiliary space of a solution.

## Arcade

Open `/arcade` to play Firefly Trail or make a level. The builder checks the
shortest route that collects all three items before reaching the exit. Editing
saves a local level in My projects. After beating a level, share the challenge
link with another player. Its URL fragment contains the map and settings, so
anyone with the link can play without signing in. The local edit link works
only in the browser that saved it.

Open a copy in Studio to edit the HTML, CSS and JavaScript. Changes to this
copy stay separate from the visual level. Publishing code still requires
sign-in.

## Search and analytics

The production origin is [js2go.ru](https://js2go.ru). Add each indexable page to
`src/lib/seo.ts` and use `pageMetadata` in its server page or layout. That list
also generates [sitemap.xml](https://js2go.ru/sitemap.xml). Other pages default to
`noindex`. Keep the Google and Yandex verification files in `public` and the Bing
verification meta tag in the root layout.

Set `YANDEX_METRICA_ID` on the production container. The counter runs only on
`js2go.ru` after opt-in. Visitors can change their choice in the footer.
The app sends normalized paths and fixed event names. Do not pass source text,
project names, email addresses, prompts, filenames, draft IDs or raw errors.
Webvisor, click maps and automatic link tracking are disabled. The standalone
HTML template excludes analytics. Previously exported pages keep their original
markup until republished.

In [Metrica](https://metrika.yandex.ru/goals?id=105856531), use exact matches for the JavaScript event IDs.

| Event | When it fires |
| --- | --- |
| `practice_run` | Learner runs the tests for a JavaScript exercise |
| `practice_pass` | All public tests passed |
| `arcade_code_edit` | First manual code edit in an exported Arcade copy during an editor session |
| `game_start` | First move in a starter game |
| `challenge_start` | First move in a game opened from a challenge link |
| `game_win` | Player completes a game outside the builder |
| `level_edit` | First change to the map or move limit, excluding cosmetic edits |
| `level_test` | Author starts a test run |
| `level_share` | The browser reports that sharing or copying the challenge link succeeded |
| `editor_open` | Monaco mounts in the project editor |
| `code_edit` | First manual code change in that editor |
| `preview_run` | User starts a run, including by shortcut |
| `draft_restore` | A saved draft opens successfully from its local URL |
| `project_fork` | A local copy is saved |
| `login_request` | The server accepts a login email request |
| `login_success` | The browser returns after a successful sign-in |
| `project_publish` | The server confirms publication or an update |
| `publish_error` | The publication request fails |
| `share_copy` | A result or code link is copied to the clipboard |
| `ai_request` | A prompt is submitted |
| `ai_apply` | Generated files are applied |
| `tool_use` | A JSON format, Markdown edit, library run, PNG export or 3D edit. The `tool` parameter identifies the tool |

For the activation funnel, compare visits with `editor_open`, `code_edit` and
`preview_run`. Track `project_publish` and `share_copy` separately from failed
attempts. Counts cover visitors who opted in and whose browsers loaded Metrica.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.

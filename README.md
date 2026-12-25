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
- **Vite**: A fast build tool and development server for modern web projects.
- **Socket.IO**: Real-time bidirectional communication for collaborative features.
- **IndexedDB**: Persistent client-side storage for offline capabilities.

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
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:5173` to see your application in action.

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
build's hashed files, the versioned Monaco editor and the two library declarations.
The dev and build scripts stage Monaco's browser files from the locked npm
package. Only the release workflow uploads them. Keep previous files
available for existing tabs and rollbacks. The bucket allows anonymous object
reads and CORS from https://js2go.ru. User projects stay in a separate bucket.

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

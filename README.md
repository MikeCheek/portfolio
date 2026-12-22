# Michele Pulvirenti’s portfolio

Next.js Pages Router, React, TypeScript and Sass. Deployed on Vercel. The homepage, archive, project details and art category galleries are generated at build time. The art landing page chooses its category covers on each request.

## Run locally

Use Node.js 22 and npm. Install with `npm ci`, then run `npm run dev`. No Firebase keys are needed. Vercel Analytics and Speed Insights are mounted once in `pages/_app.tsx`. Cookiebot uses the existing site ID. Check consent and analytics on the configured deployment domain.

## Update a project

1. Edit `utilities/projects.json`. Keep IDs stable or add a permanent redirect in `next.config.js`. Choose category keys from `P_CATEGORY` in `utilities/info.ts`.
2. Register local images in `utilities/info.ts`. Set `featured: true` to show the project on the homepage. Cards and link previews use the first project screenshot. The order follows the JSON file. For galleries, keep captions in image order. Use only public repository URLs. The Local AI Lab dashboard screenshot uses sample data.
3. Run `npm run compute-embeddings` after changing a title, description or technology list. Commit the regenerated vector file. This downloads MiniLM on the first run and computes embeddings locally. The build uses normalized vector dot products to choose related projects. The Galaxy map uses the same vectors to connect each destination with its three nearest neighbors.
4. Run `npm run check-types`, `npm run lint` and `npm run build`. The build also generates the sitemap. Start it with `npm start` and run `node scripts/check-portfolio.mjs` in a second terminal. For a different port, pass the local URL as the first argument.

## Other assets and integrations

- Regenerate the homepage project visuals with `node scripts/project-visuals.mjs`. The static illustrations use project diagrams, charts and sampled points from the original screenshots and demo.
- Gallery metadata lives in `utilities/artImages.tsx`. Add files under `public/images` with matching capitalization.
- `/projects` accepts `q`, `category` and `view=list` for shareable filtered views. `/api/v1/data/projects` returns the catalog. The retired Firestore tracking routes return HTTP 410.
- Project pages fetch README text from GitHub after a short delay, with an eight-second timeout. A successful fetch opens the section automatically unless the visitor has already toggled it. Project content and screenshots remain usable offline once loaded.
- The homepage runs Conway’s Game of Life behind the content. Use the glider button to edit the same board in the foreground, or open `/life` for the standalone version. `/projectgalaxy` includes a star map and optional 3D flight. `/info` calculates statistics from the project catalog and requests site language data from GitHub.

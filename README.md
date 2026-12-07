# Mr. Lister website

Marketing and documentation for [Mr. Lister](https://github.com/mrlstr/mrlstr),
currently at the M0 scaffold stage. Astro builds static HTML and Starlight docs.
One Cloudflare Worker serves the assets, not Cloudflare Pages.

## Run locally

Use Node Active LTS (`.nvmrc` names the current major) and pnpm 11.23.0.

```text
pnpm install --frozen-lockfile
pnpm sync-docs
pnpm check
pnpm test
pnpm dev
pnpm dev:docs
pnpm build
pnpm exec wrangler deploy --dry-run
pnpm audit --audit-level high
```

The marketing development server serves `/`; the docs server serves `/docs`.
The build runs both Astro configurations into `dist/`, with Starlight's base
set to `/docs`. Type checking runs plain `tsc` with `@astrojs/ts-content-mapper`,
which lets TypeScript 7.1 parse `.astro` files directly; `astro check` is no
longer used. TypeScript is pinned to the 7.1 release candidate until 7.1 ships.

## App-owned documentation

`scripts/sync-docs.mjs` copies all `docs/**/*.md`, plus `README.md` and
`GLOSSARY.md`, from the sibling `../mrlstr-app` repository into
`src/content/docs/`. Set `MRLSTR_APP_DIR` to use another local checkout.
In CI, or if the sibling is absent, it clones
`https://github.com/mrlstr/mrlstr` at depth 1 into a temporary directory.
Existing frontmatter and all source content are unchanged; missing frontmatter
gets a Starlight title from the first H1. Generated Markdown is ignored by Git.
The site owns only the docs landing page, `index.mdx`.
Edit app docs in `mrlstr/mrlstr`, then rebuild this site to publish updates.
A compatible SHA-256-capable Git installation is required for CI clones.

## Deployment

GitHub Actions deploys, not Workers Builds: Workers Builds cannot clone a
SHA-256 repository. `deploy.yml` runs after the CI workflow succeeds on
`main` (`workflow_run`), checks out the commit CI passed, and calls
`wrangler deploy` through `cloudflare/wrangler-action`. Only same-repository
push runs qualify, and a run whose commit is no longer the `main` tip skips
the deploy. A manual `workflow_dispatch` deploys the ref it was started from. `preview.yml` runs on
pull requests from this repository, uploads a Worker version, and comments the
preview URL on the PR; fork PRs build in CI but skip the upload.

Repository secrets: `CLOUDFLARE_API_TOKEN` (Workers Scripts edit, scoped to
account `0d312085ad5deb57410b6514ea94d191`) and `CLOUDFLARE_ACCOUNT_ID`. They
live in the `production` and `preview` environments.

The checked-in Worker is `mrlstr-site`, with static assets bound as `ASSETS`.
Custom domains are `mrlstr.com`, `www.mrlstr.com`, and `docs.mrlstr.com`. The
Worker redirects `www` to the canonical host and `docs.mrlstr.com` to
`mrlstr.com/docs`, preserving paths and queries.

Enable Cloudflare Web Analytics in the dashboard if desired; no analytics
token, cookies, or tracking scripts are bundled in the site.

## Licence

Site code is MIT, copyright 2026 Will Hall. Marketing copy, logos, and brand
assets are excluded; see `NOTICE.md`. Imported app documentation retains its
source licence from `mrlstr/mrlstr`; this site does not relicense it.

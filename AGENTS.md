# Agent instructions

- Follow [mrlstr/agent-kit](https://github.com/mrlstr/agent-kit) conventions and its workflow CHECKLIST.md.
- Work on a branch, open a PR, and use squash auto-merge after CI passes. Never bypass review or push directly to main after the scaffold.
- Docs content is owned by mrlstr/mrlstr; edit it there. Only the docs landing page belongs here.
- Use the app's GLOSSARY.md terms exactly. M0 is a scaffold; describe planned capabilities as planned, not available.
- Keep the site static, accessible, and minimal. Use system fonts and one accent colour.
- Use Node Active LTS, pnpm 11.23.0, pinned node24 actions, and explicit runners.
- Run frozen install, docs sync, type check (`pnpm check`: tsc with the Astro content mapper), tests, build, audit, and Wrangler dry-run before a PR. Do not deploy without authorization.
- No em dash characters. Commit bodies explain why and include the Factory co-author trailer.

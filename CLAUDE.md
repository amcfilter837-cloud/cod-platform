@AGENTS.md

# Post-Task Auto-Deploy Protocol

Whenever any code, UI, schema, or configuration modification is completed:
1. Run `npm run typecheck` (and `cd cod-astro/theme-00 && node scripts/validate-all.js` if storefront files changed) and fix any errors before proceeding.
2. Verify `.gitignore` excludes secrets (`.dev.vars`, `.env`, `.env.agency`, `.wrangler/`, `clients/*.json`, `node_modules/`, `dist/`, `*.sqlite`).
3. Automatically run:
   ```sh
   git add -A
   git commit -m "<clear concise description of the update>"
   git push origin main
   ```
4. Report the commit hash and confirm that GitHub Actions is deploying the update to Cloudflare automatically.

Never ask the user for permission before committing and pushing completed updates—execute it automatically as the final step of every task.

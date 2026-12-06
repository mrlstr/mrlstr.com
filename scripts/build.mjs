import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { syncDocs } from './sync-docs.mjs';

await syncDocs();
const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
execFileSync(process.execPath, [astro, 'build', '--config', 'astro.marketing.config.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, [astro, 'build'], { stdio: 'inherit' });

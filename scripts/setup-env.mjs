// Creates `apps/api/.env` from `.env.example` on first setup (never overwrites).
// A Node script instead of `cp` so it also works on Windows shells.
import { copyFileSync, existsSync } from 'node:fs';

const target = new URL('../apps/api/.env', import.meta.url);
const example = new URL('../apps/api/.env.example', import.meta.url);

if (existsSync(target)) {
  process.stdout.write('apps/api/.env já existe: mantido.\n');
} else {
  copyFileSync(example, target);
  process.stdout.write('apps/api/.env criado a partir de .env.example.\n');
}

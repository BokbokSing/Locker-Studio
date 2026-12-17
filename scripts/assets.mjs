/**
 * Restore the public media for this revision from the deployed GitHub Pages site.
 * The release also includes compiled application chunks, which Vite builds here.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const revision = '5b1c729410afbf57cb5b91602c39dd0840cc51db';
const origin = 'https://github.com/BokbokSing/XuWeiqing.github.io.git';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'public');
const groups = ['assets', 'apps', 'demos', 'documents', 'media', 'favicon.svg', 'layout.json'];

if (existsSync(output)) {
  if (!groups.every(name => existsSync(join(output, name))) ||
      !existsSync(join(output, 'documents/catalog.json'))) {
    throw new Error('Existing public/ is incomplete. Move it aside before restoring a clean copy.');
  }
  console.log('Using existing public/ assets.');
  process.exit(0);
}

const tmp = mkdtempSync(join(root, '.public-'));
const stage = join(tmp, 'checkout');
const git = (...args) => execFileSync('git', args, { cwd: tmp, stdio: 'inherit' });
try {
  console.log('Restoring public media from the pinned website release (about 576 MiB on disk).');
  git('init', '--quiet', stage);
  const from = process.env.STUDIO_ASSET_REPO ? resolve(process.env.STUDIO_ASSET_REPO) : origin;
  git('-C', stage, 'fetch', '--depth=1', '--no-tags', '--no-recurse-submodules', from, revision);
  git('-C', stage, '-c', 'core.autocrlf=false', 'checkout', revision, '--', ...groups);

  // Undo the Pages path prefix added by prepare-github-pages.mjs in the release.
  let restored = 0;
  function restore(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.name === '.git') continue;
      if (entry.isDirectory()) { restore(path); continue; }
      if (!entry.isFile()) throw new Error('Unexpected resource: ' + relative(stage, path));
      if (dir === join(stage, 'assets') && /\.(js|css)$/.test(entry.name)) {
        rmSync(path);
        continue;
      }
      if (/\.(html|js|mjs|css|json|svg|txt|webmanifest)$/i.test(path)) {
        const source = readFileSync(path, 'utf8');
        const local = source.replaceAll('/XuWeiqing.github.io/', '/');
        if (local !== source) writeFileSync(path, local);
      }
      restored++;
    }
  }
  restore(stage);
  if (restored !== 1746) throw new Error('Unexpected asset count: ' + restored);
  rmSync(join(stage, '.git'), { recursive: true, force: true });
  renameSync(stage, output);
  console.log('Restored ' + restored + ' public files.');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

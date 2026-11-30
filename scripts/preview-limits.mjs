// Cloudflare Pages (used only for draft previews) refuses files larger than 25 MiB.
// On Cloudflare (CF_PAGES=1) this removes such files from the build output and lists them;
// on any other build (GitHub Pages, local) it does nothing.
import fs from 'node:fs';
import path from 'node:path';

if (process.env.CF_PAGES !== '1') process.exit(0);
const LIMIT = 24 * 1024 * 1024;
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
for (const file of walk('dist')) {
  const size = fs.statSync(file).size;
  if (size > LIMIT) {
    fs.rmSync(file);
    console.log(`preview: removed ${file} (${(size / 1048576).toFixed(1)} MiB, over the Cloudflare limit)`);
  }
}

// Paints the pictures: node paint.mjs <out folder> [picture...]
// WHOLE=1 also writes the finished painting as a large PNG, for looking at only.
// Needs playwright-core (set PLAYWRIGHT to its index.mjs) and Google Chrome.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT);
const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2], names = process.argv.slice(3);
await mkdir(out, { recursive: true });
const b = await chromium.launch({ executablePath: join(here, 'chrome-native.sh'), args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const base = 'http://painter.test/';
await Promise.all((names.length ? names : ['hero', 'coffee', 'bend', 'bird']).map(async (name) => {
  const p = await b.newPage(); p.on('pageerror', (e) => console.error(name, e.message)); p.on('console', (m) => m.type() === 'error' && console.error(name, m.text()));
  await p.route(base + '**', async (r) => { const f = new URL(r.request().url()).pathname.slice(1); return f ? r.fulfill({ contentType: 'text/javascript', body: await readFile(join(here, f), 'utf8') }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }); });
  await p.goto(base); const t = Date.now();
  const files = await p.evaluate(async ([name, keepWhole]) => {
    const m = await import(`/${name}.js`), made = m[name](), url = (c, t = 'image/webp', q = 0.86) => c.toDataURL(t, q), paper = [0.933, 0.953, 0.953], files = {};
    if (made.gl) { const whole = made.show(0, paper), half = document.createElement('canvas'); half.width = whole.width / 1.5; half.height = whole.height / 1.5; half.getContext('2d').drawImage(whole, 0, 0, half.width, half.height); if (keepWhole) files[`${name}-whole.png`] = url(whole, 'image/png'); files[`${name}-plain.webp`] = url(half, 'image/webp', 0.8); files[`${name}-1.webp`] = url(made.show(1)); files[`${name}-2.webp`] = url(made.show(2)); files[`${name}-pencil.webp`] = url(made.show(3)); files[`${name}-map.png`] = url(made.map(480), 'image/png'); }
    else for (const [k, v] of Object.entries(made)) files[`${name}-${k}.webp`] = url(v.show(4, [0.97, 0.98, 0.975]), 'image/webp', 0.92);
    return files;
  }, [name, !!process.env.WHOLE]);
  for (const [f, d] of Object.entries(files)) await writeFile(join(out, f), Buffer.from(d.split(',')[1], 'base64'));
  console.log(name, `${Date.now() - t} ms`, Object.entries(files).map(([f, d]) => `${f} ${Math.round(d.length * 0.00075)} KB`).join(', '));
}));
await b.close();

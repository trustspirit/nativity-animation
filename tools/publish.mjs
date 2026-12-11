// Copies the files the film needs at runtime into a folder of the GitHub Pages site.
//   node tools/publish.mjs [target]     default: ../nativity-animation/he-shall-come
import { cp, rm, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const target = resolve(ROOT, process.argv[2] ?? '../nativity-animation/he-shall-come');
const FILES = ['index.html', 'gallery.html', 'cast.html', 'script.html', 'styles.css', 'fonts', 'src'];

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
for (const f of FILES) await cp(resolve(ROOT, f), resolve(target, f), { recursive: true });
console.log(`복사했습니다: ${target}`);

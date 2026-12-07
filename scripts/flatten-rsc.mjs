// Next 16 static export writes per-segment RSC files in nested folders
// (work/kg-rag/__next.work/$d$slug/__PAGE__.txt) while the client prefetches
// the flat, dot-joined name (work/kg-rag/__next.work.$d$slug.__PAGE__.txt).
// Copy each nested file to its flat name so prefetch and navigation don't 404.
// ponytail: workaround for a Next export layout mismatch; delete when Next writes flat names itself.
import { cpSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'out';
let n = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) flatten(p, dir, name);
    else walk(p);
  }
}

function flatten(dir, base, prefix) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) flatten(p, base, `${prefix}.${name}`);
    else {
      cpSync(p, join(base, `${prefix}.${name}`));
      n++;
    }
  }
}

walk(root);
console.log(`flatten-rsc: wrote ${n} flat segment file(s)`);

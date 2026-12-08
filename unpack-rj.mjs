import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const root = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await readFile(join(root, 'rj-assets.json'), 'utf8'));
const parts = await Promise.all(
  manifest.parts.map((part) => readFile(join(root, 'rj-archive', part))),
);
const packed = Buffer.concat(parts);
const hash = createHash('sha256').update(packed).digest('hex');
if (hash !== manifest.sha256) {
  throw new Error('The RJ Developments package is incomplete or corrupted.');
}

const payload = gunzipSync(packed);
const stage = await mkdtemp(join(root, '.rj-unpack-'));
const output = join(root, 'rj-deploy-dist');
try {
  let offset = 0;
  for (const { path, size } of manifest.files) {
    const destination = resolve(stage, path);
    if (!destination.startsWith(stage + sep) || !Number.isInteger(size) ||
        size < 0 || offset + size > payload.length) {
      throw new Error('Invalid file entry in the RJ Developments package.');
    }
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, payload.subarray(offset, offset + size));
    offset += size;
  }
  if (offset !== payload.length) {
    throw new Error('The RJ Developments package has an unexpected size.');
  }
  const homepage = await readFile(join(root, 'rj-updates', 'index.html'));
  await writeFile(join(stage, 'index.html'), homepage);
  await rm(output, { recursive: true, force: true });
  await rename(stage, output);
  console.log(`Prepared ${manifest.files.length} RJ Developments site files.`);
} finally {
  await rm(stage, { recursive: true, force: true });
}

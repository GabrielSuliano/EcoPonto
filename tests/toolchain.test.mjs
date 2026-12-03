import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const cliRequire = createRequire(require.resolve('firebase-tools/package.json'));
const tar = cliRequire('tar');

test('tar corrigido mantém criação e extração usadas pela ferramenta Firebase', async () => {
  const pasta = await mkdtemp(join(tmpdir(), 'ecoponto-tar-test-'));
  try {
    const destino = join(pasta, 'extraido');
    const arquivo = join(pasta, 'exemplo.tgz');
    await mkdir(destino);
    await writeFile(join(pasta, 'exemplo.txt'), 'fixture sintética');
    await tar.c({ cwd: pasta, file: arquivo, gzip: true }, ['exemplo.txt']);
    await tar.x({ cwd: destino, file: arquivo });
    assert.equal(await readFile(join(destino, 'exemplo.txt'), 'utf8'), 'fixture sintética');
  } finally {
    await rm(pasta, { recursive: true, force: true });
  }
});

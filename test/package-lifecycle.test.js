import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('Git dependency lifecycle builds the package before consumers import it', () => {
  assert.equal(packageJson.scripts.prepare, 'husky && npm run build');
  assert.equal(packageJson.scripts.prepack, 'npm run build');
});

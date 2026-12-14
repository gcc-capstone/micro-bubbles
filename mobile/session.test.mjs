import assert from 'node:assert/strict';
import test from 'node:test';

test('Neon uses the default client with both Expo URLs', async t => {
  const auth = 'https://example.test/db/auth';
  const data = 'https://example.test/db/rest/v1';
  process.env.EXPO_PUBLIC_NEON_AUTH_URL = auth;
  process.env.EXPO_PUBLIC_NEON_DATA_API_URL = data;
  t.mock.module('@neon/neon-js', { exports: { createClient: options => options } });
  const { neon } = await import('./src/lib/neon.ts');
  assert.deepEqual(neon, { auth: { url: auth }, dataApi: { url: data } });
});

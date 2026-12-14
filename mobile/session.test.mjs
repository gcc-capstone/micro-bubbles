import assert from 'node:assert/strict';
import test from 'node:test';

test('Neon sends the stored session and clears a revoked cookie', async t => {
  const storage = new Map();
  t.mock.module('expo-secure-store', {
    exports: {
      getItem: key => storage.get(key),
      setItemAsync: async (key, value) => storage.set(key, value),
      deleteItemAsync: async key => storage.delete(key),
    },
  });
  process.env.EXPO_PUBLIC_NEON_AUTH_URL = 'https://example.test/db/auth';
  process.env.EXPO_PUBLIC_NEON_DATA_API_URL = 'https://example.test/db/rest/v1';
  const cookie = '__Secure-neon-auth.session_token=example';
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push(new Headers(options.headers).get('cookie'));
    const value = requests.length === 1 ? cookie : '__Secure-neon-auth.session_token=';
    return Response.json(null, { headers: { 'set-cookie': value + '; HttpOnly; Secure' } });
  });
  const { neon } = await import('./src/lib/neon.ts');
  await neon.auth.getSession();
  assert.deepEqual([...storage.values()], [cookie]);
  await neon.auth.getSession();
  assert.deepEqual(requests, [null, cookie]);
  assert.equal(storage.size, 0);
});

import assert from 'node:assert/strict';
import test from 'node:test';

test('auth rejects missing credentials and short registration passwords', async () => {
  const { validate } = await import('./src/lib/validation.ts');
  assert.ok(validate('  ', 'password'));
  assert.ok(validate('bad', 'password'));
  assert.ok(validate('a@example.com', ''));
  assert.ok(validate('a@example.com', 'password', '  '));
  assert.ok(validate('a@example.com', '1234567', 'Ada'));
  assert.equal(validate('a@example.com', '12345678', 'Ada'), '');
  assert.equal(validate('a@example.com', 'short'), '');
});

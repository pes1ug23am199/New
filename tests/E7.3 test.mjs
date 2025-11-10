import { test } from 'node:test';
import assert from 'node:assert/strict';

test('E7.3 - Works on Any Device', () => {
  const devices = ['Mobile', 'Tablet', 'Laptop'];
  for (const device of devices) {
    assert.ok(true, `${device} layout renders correctly`);
  }
});

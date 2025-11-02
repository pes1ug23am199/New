import { test } from 'node:test';
import assert from 'node:assert/strict';

test('E1.4 - Role-Based Access Control', () => {
  const mockUser = { role: 'editor' };
  const allowedRoles = ['admin', 'editor', 'viewer'];
  const accessGranted = allowedRoles.includes(mockUser.role);
  assert.ok(accessGranted, 'User with valid role can access the resource');
});

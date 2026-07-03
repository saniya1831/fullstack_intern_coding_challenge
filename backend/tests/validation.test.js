const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} = require('../src/utils/validation');

describe('validation', () => {
  it('validates name length', () => {
    assert.equal(validateName('short'), 'Name must be at least 20 characters');
    assert.equal(validateName('a'.repeat(61)), 'Name must be at most 60 characters');
    assert.equal(validateName('a'.repeat(25)), null);
  });

  it('validates email format', () => {
    assert.equal(validateEmail('bad'), 'Invalid email format');
    assert.equal(validateEmail('user@example.com'), null);
  });

  it('validates password rules', () => {
    assert.equal(validatePassword('short'), 'Password must be at least 8 characters');
    assert.equal(validatePassword('alllowercase1!'), 'Password must contain at least one uppercase letter and one special character');
    assert.equal(validatePassword('ValidPass1!'), null);
  });

  it('validates address length', () => {
    assert.equal(validateAddress(''), 'Address is required');
    assert.equal(validateAddress('a'.repeat(401)), 'Address must be at most 400 characters');
    assert.equal(validateAddress('123 Main Street'), null);
  });
});

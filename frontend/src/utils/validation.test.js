import { describe, it, expect } from 'vitest';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} from './validation';

describe('frontend validation', () => {
  it('validates name length', () => {
    expect(validateName('short')).toBe('Name must be at least 20 characters');
    expect(validateName('a'.repeat(25))).toBeNull();
  });

  it('validates email format', () => {
    expect(validateEmail('bad')).toBe('Invalid email format');
    expect(validateEmail('user@example.com')).toBeNull();
  });

  it('validates password rules', () => {
    expect(validatePassword('ValidPass1!')).toBeNull();
    expect(validatePassword('weak')).toBe('Password must be at least 8 characters');
  });

  it('validates address length', () => {
    expect(validateAddress('123 Main Street')).toBeNull();
    expect(validateAddress('a'.repeat(401))).toBe('Address must be at most 400 characters');
  });
});

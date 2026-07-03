import { describe, it, expect } from 'vitest';
import { formatRole } from './formatRole';

describe('formatRole', () => {
  it('formats role enums for display', () => {
    expect(formatRole('NORMAL_USER')).toBe('Normal User');
    expect(formatRole('STORE_OWNER')).toBe('Store Owner');
    expect(formatRole('ADMIN')).toBe('Admin');
  });
});

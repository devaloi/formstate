import { describe, it, expect } from 'vitest';
import {
  required,
  minLength,
  maxLength,
  email,
  pattern,
  compose,
} from '../src/validators';

describe('validators', () => {
  describe('required', () => {
    const validate = required();

    it('returns error for empty string', () => {
      expect(validate('')).toBe('This field is required');
    });

    it('returns error for whitespace-only string', () => {
      expect(validate('   ')).toBe('This field is required');
    });

    it('returns error for null', () => {
      expect(validate(null)).toBe('This field is required');
    });

    it('returns error for undefined', () => {
      expect(validate(undefined)).toBe('This field is required');
    });

    it('returns undefined for non-empty string', () => {
      expect(validate('hello')).toBeUndefined();
    });

    it('returns undefined for number zero', () => {
      expect(validate(0)).toBeUndefined();
    });

    it('returns undefined for boolean false', () => {
      expect(validate(false)).toBeUndefined();
    });

    it('accepts custom message', () => {
      const custom = required('Please fill this in');
      expect(custom('')).toBe('Please fill this in');
    });
  });

  describe('minLength', () => {
    const validate = minLength(3);

    it('returns error for short strings', () => {
      expect(validate('ab')).toBe('Must be at least 3 characters');
    });

    it('returns undefined for strings at minimum length', () => {
      expect(validate('abc')).toBeUndefined();
    });

    it('returns undefined for strings above minimum length', () => {
      expect(validate('abcd')).toBeUndefined();
    });

    it('returns undefined for non-string values', () => {
      expect(validate(42)).toBeUndefined();
    });

    it('accepts custom message', () => {
      const custom = minLength(5, 'Too short!');
      expect(custom('ab')).toBe('Too short!');
    });
  });

  describe('maxLength', () => {
    const validate = maxLength(5);

    it('returns error for long strings', () => {
      expect(validate('abcdef')).toBe('Must be at most 5 characters');
    });

    it('returns undefined for strings at maximum length', () => {
      expect(validate('abcde')).toBeUndefined();
    });

    it('returns undefined for shorter strings', () => {
      expect(validate('abc')).toBeUndefined();
    });

    it('returns undefined for non-string values', () => {
      expect(validate(123456)).toBeUndefined();
    });

    it('accepts custom message', () => {
      const custom = maxLength(3, 'Too long!');
      expect(custom('abcd')).toBe('Too long!');
    });
  });

  describe('email', () => {
    const validate = email();

    it('returns undefined for valid email', () => {
      expect(validate('user@example.com')).toBeUndefined();
    });

    it('returns undefined for email with dots', () => {
      expect(validate('first.last@example.co.uk')).toBeUndefined();
    });

    it('returns undefined for email with plus', () => {
      expect(validate('user+tag@example.com')).toBeUndefined();
    });

    it('returns error for missing @', () => {
      expect(validate('userexample.com')).toBe('Invalid email address');
    });

    it('returns error for missing domain', () => {
      expect(validate('user@')).toBe('Invalid email address');
    });

    it('returns error for missing TLD', () => {
      expect(validate('user@example')).toBe('Invalid email address');
    });

    it('returns undefined for empty string (not a required check)', () => {
      expect(validate('')).toBeUndefined();
    });

    it('returns undefined for non-string values', () => {
      expect(validate(42)).toBeUndefined();
    });

    it('accepts custom message', () => {
      const custom = email('Bad email');
      expect(custom('invalid')).toBe('Bad email');
    });
  });

  describe('pattern', () => {
    const validate = pattern(/^\d+$/);

    it('returns undefined for matching string', () => {
      expect(validate('12345')).toBeUndefined();
    });

    it('returns error for non-matching string', () => {
      expect(validate('abc')).toBe('Invalid format');
    });

    it('returns undefined for empty string', () => {
      expect(validate('')).toBeUndefined();
    });

    it('returns undefined for non-string values', () => {
      expect(validate(123)).toBeUndefined();
    });

    it('accepts custom message', () => {
      const custom = pattern(/^[A-Z]+$/, 'Must be uppercase');
      expect(custom('abc')).toBe('Must be uppercase');
    });
  });

  describe('compose', () => {
    it('returns first error from multiple validators', () => {
      const validate = compose(
        required('Required'),
        minLength(3, 'Too short'),
      );
      expect(validate('')).toBe('Required');
    });

    it('returns second validator error if first passes', () => {
      const validate = compose(
        required('Required'),
        minLength(3, 'Too short'),
      );
      expect(validate('ab')).toBe('Too short');
    });

    it('returns undefined when all validators pass', () => {
      const validate = compose(
        required('Required'),
        minLength(3, 'Too short'),
      );
      expect(validate('abc')).toBeUndefined();
    });

    it('works with single validator', () => {
      const validate = compose(required('Required'));
      expect(validate('')).toBe('Required');
      expect(validate('ok')).toBeUndefined();
    });

    it('works with no validators', () => {
      const validate = compose();
      expect(validate('anything')).toBeUndefined();
    });

    it('composes email and required', () => {
      const validate = compose(
        required('Email required'),
        email('Bad email'),
      );
      expect(validate('')).toBe('Email required');
      expect(validate('not-an-email')).toBe('Bad email');
      expect(validate('user@example.com')).toBeUndefined();
    });
  });
});

import type { ValidatorFn } from './types';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Validates that a value is non-empty.
 * Treats empty strings, null, and undefined as invalid.
 */
export function required(
  message = 'This field is required',
): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (value === null || value === undefined || value === '') {
      return message;
    }
    if (typeof value === 'string' && value.trim() === '') {
      return message;
    }
    return undefined;
  };
}

/**
 * Validates that a string has at least `n` characters.
 */
export function minLength(
  n: number,
  message?: string,
): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string') return undefined;
    if (value.length < n) {
      return message ?? `Must be at least ${n} characters`;
    }
    return undefined;
  };
}

/**
 * Validates that a string has at most `n` characters.
 */
export function maxLength(
  n: number,
  message?: string,
): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string') return undefined;
    if (value.length > n) {
      return message ?? `Must be at most ${n} characters`;
    }
    return undefined;
  };
}

/**
 * Validates that a string is a valid email address.
 */
export function email(
  message = 'Invalid email address',
): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string' || value === '') return undefined;
    if (!EMAIL_REGEX.test(value)) {
      return message;
    }
    return undefined;
  };
}

/**
 * Validates that a string matches a given regex pattern.
 */
export function pattern(
  regex: RegExp,
  message = 'Invalid format',
): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string' || value === '') return undefined;
    if (!regex.test(value)) {
      return message;
    }
    return undefined;
  };
}

/**
 * Composes multiple validators into one. Runs them in order and returns
 * the first error encountered, or undefined if all pass.
 */
export function compose<T = unknown>(
  ...fns: ValidatorFn<T>[]
): ValidatorFn<T> {
  return (value: T) => {
    for (const fn of fns) {
      const error = fn(value);
      if (error) return error;
    }
    return undefined;
  };
}

export const validators = {
  required,
  minLength,
  maxLength,
  email,
  pattern,
  compose,
} as const;

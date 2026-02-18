import type { ValidatorFn } from './types';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/** Default error messages for built-in validators. */
const DEFAULT_MESSAGES = {
  required: 'This field is required',
  minLength: (n: number) => `Must be at least ${n} characters`,
  maxLength: (n: number) => `Must be at most ${n} characters`,
  email: 'Invalid email address',
  pattern: 'Invalid format',
} as const;

/**
 * Returns the string if the value is a non-empty string, otherwise undefined.
 * Shared guard used by string-based validators to skip non-string values.
 */
function asNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

/**
 * Validates that a value is non-empty.
 * Treats empty strings, null, undefined, and whitespace-only strings as invalid.
 */
export function required(
  message = DEFAULT_MESSAGES.required,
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
 * Skips validation for non-string values.
 */
export function minLength(n: number, message?: string): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string') return undefined;
    if (value.length < n) {
      return message ?? DEFAULT_MESSAGES.minLength(n);
    }
    return undefined;
  };
}

/**
 * Validates that a string has at most `n` characters.
 * Skips validation for non-string values.
 */
export function maxLength(n: number, message?: string): ValidatorFn<unknown> {
  return (value: unknown) => {
    if (typeof value !== 'string') return undefined;
    if (value.length > n) {
      return message ?? DEFAULT_MESSAGES.maxLength(n);
    }
    return undefined;
  };
}

/**
 * Validates that a string is a valid email address.
 * Skips validation for empty or non-string values (use `required` for presence checks).
 */
export function email(
  message = DEFAULT_MESSAGES.email,
): ValidatorFn<unknown> {
  return (value: unknown) => {
    const str = asNonEmptyString(value);
    if (str === undefined) return undefined;
    if (!EMAIL_REGEX.test(str)) {
      return message;
    }
    return undefined;
  };
}

/**
 * Validates that a string matches a given regex pattern.
 * Skips validation for empty or non-string values.
 */
export function pattern(
  regex: RegExp,
  message = DEFAULT_MESSAGES.pattern,
): ValidatorFn<unknown> {
  return (value: unknown) => {
    const str = asNonEmptyString(value);
    if (str === undefined) return undefined;
    if (!regex.test(str)) {
      return message;
    }
    return undefined;
  };
}

/**
 * Composes multiple validators into one. Runs them in order and returns
 * the first error encountered, or undefined if all pass.
 */
export function compose<T = unknown>(...fns: ValidatorFn<T>[]): ValidatorFn<T> {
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

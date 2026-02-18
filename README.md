# formstate

A tiny, type-safe React form library built on custom hooks — no dependencies, full TypeScript generics, with validation and field-level error tracking.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Bundle Size](https://img.shields.io/badge/gzip-~2.3KB-green)

## Features

- **Custom hooks from scratch** — not a wrapper around another library
- **TypeScript generics** — form types inferred from config, zero `any`
- **Zero dependencies** — just React as a peer dependency
- **Tiny bundle** — under 3KB gzipped
- **Validation built in** — composable validators with field-level error tracking
- **Dynamic arrays** — `useFieldArray` for repeatable field groups

## Install

```bash
npm install formstate
```

> **Peer dependency:** React 18+

## Quick Start

```tsx
import { useForm, useField, useFieldArray, validators } from 'formstate';

function SignupForm() {
  const form = useForm({
    initialValues: { email: '', password: '', tags: [''] },
    validate: {
      email: validators.compose(validators.required(), validators.email()),
      password: validators.minLength(8),
    },
    onSubmit: async (values) => {
      await api.signup(values);
    },
  });

  const email = useField(form, 'email');
  const password = useField(form, 'password');
  const tags = useFieldArray(form, 'tags');

  return (
    <form onSubmit={form.handleSubmit}>
      <input {...email.inputProps} />
      {email.error && <span>{email.error}</span>}

      <input {...password.inputProps} type="password" />
      {password.error && <span>{password.error}</span>}

      {tags.fields.map((field, i) => (
        <div key={field.key}>
          <input {...field.inputProps} />
          <button onClick={() => tags.remove(i)}>×</button>
        </div>
      ))}
      <button onClick={() => tags.append('')}>Add tag</button>

      <button type="submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? 'Submitting...' : 'Sign Up'}
      </button>
    </form>
  );
}
```

## API Reference

### `useForm<T>(config)`

Core form hook. Manages values, validation, errors, touched state, and submission.

#### Config

| Property | Type | Description |
|----------|------|-------------|
| `initialValues` | `T` | Starting form values (defines the type shape) |
| `validate` | `Partial<Record<keyof T, ValidatorFn>>` | Per-field validator functions |
| `onSubmit` | `(values: T) => Promise<void> \| void` | Called on valid submission |
| `validateOn` | `'submit' \| 'blur' \| 'change'` | When to run validation (default: `'submit'`) |

#### Returns

| Property | Type | Description |
|----------|------|-------------|
| `values` | `T` | Current form values |
| `errors` | `Partial<Record<keyof T, string>>` | Per-field error messages |
| `touched` | `Partial<Record<keyof T, boolean>>` | Per-field touched state |
| `isSubmitting` | `boolean` | True while `onSubmit` is executing |
| `isValid` | `boolean` | True if all validators pass |
| `isDirty` | `boolean` | True if any value differs from `initialValues` |
| `submitCount` | `number` | Number of submission attempts |
| `handleSubmit` | `(e?: FormEvent) => Promise<void>` | Submit handler (pass to `<form onSubmit>`) |
| `reset` | `() => void` | Reset to `initialValues` |
| `setFieldValue` | `(name, value) => void` | Update a single field |
| `setFieldError` | `(name, error) => void` | Manually set a field error |
| `setFieldTouched` | `(name, touched?) => void` | Mark a field as touched |
| `validateForm` | `() => Record<keyof T, string>` | Run all validators |
| `validateField` | `(name) => string \| undefined` | Run one field's validator |

### `useField(form, name)`

Binds to a single field on the form. Returns value, error, touched state, and `inputProps` to spread onto an `<input>`.

```tsx
const email = useField(form, 'email');
<input {...email.inputProps} />
{email.error && <span>{email.error}</span>}
```

#### Returns

| Property | Type | Description |
|----------|------|-------------|
| `value` | `T[K]` | Current field value |
| `error` | `string \| undefined` | Error message, if any |
| `touched` | `boolean` | Whether the field has been blurred |
| `inputProps` | `object` | `{ name, value, onChange, onBlur }` — spread onto `<input>` |

### `useFieldArray(form, name)`

Manages dynamic arrays (tags, line items, etc). Each entry gets a stable `key` for React reconciliation.

```tsx
const tags = useFieldArray(form, 'tags');
{tags.fields.map((field, i) => (
  <div key={field.key}>
    <input {...field.inputProps} />
    <button onClick={() => tags.remove(i)}>×</button>
  </div>
))}
<button onClick={() => tags.append('')}>Add tag</button>
```

#### Returns

| Property | Type | Description |
|----------|------|-------------|
| `fields` | `FieldArrayEntry[]` | Entries with `key`, `value`, and `inputProps` |
| `append` | `(value) => void` | Add entry to end |
| `remove` | `(index) => void` | Remove entry at index |
| `swap` | `(a, b) => void` | Swap two entries |
| `move` | `(from, to) => void` | Move entry to new position |

### Built-in Validators

All validators return `(value) => string | undefined`. They accept an optional custom error message.

| Validator | Description |
|-----------|-------------|
| `required(message?)` | Non-empty (rejects `''`, `null`, `undefined`, whitespace) |
| `minLength(n, message?)` | Minimum string length |
| `maxLength(n, message?)` | Maximum string length |
| `email(message?)` | Email format validation |
| `pattern(regex, message?)` | Regex match |
| `compose(...validators)` | Run multiple validators, return first error |

```tsx
import { validators } from 'formstate';

const validateEmail = validators.compose(
  validators.required('Email is required'),
  validators.email('Must be a valid email'),
);
```

## TypeScript

Full generics — form values are inferred from `initialValues`:

```tsx
// Type is inferred as { email: string; age: number }
const form = useForm({
  initialValues: { email: '', age: 0 },
  validate: {
    email: validators.email(), // ✓ TypeScript knows this is a string field
    // @ts-expect-error — 'missing' is not a key
    missing: validators.required(),
  },
  onSubmit: (values) => {
    values.email; // string
    values.age;   // number
  },
});

const email = useField(form, 'email'); // FieldState<string>
// @ts-expect-error — 'missing' is not a valid field
const bad = useField(form, 'missing');
```

## Architecture

```
src/
├── index.ts          # Public API exports
├── types.ts          # TypeScript types and generics
├── useForm.ts        # Core form hook (useReducer-based)
├── useField.ts       # Single field binding hook
├── useFieldArray.ts  # Dynamic array fields hook
└── validators.ts     # Built-in composable validators
```

Key design decisions:

- **`useReducer` over `useState`** — predictable complex state transitions for values, errors, touched, and submission state
- **Ref-based callbacks** — `onSubmit` and `validate` stored in refs to avoid stale closures without requiring them as dependencies
- **Memoized field state** — `useField` memoizes `inputProps` and return value to prevent unnecessary re-renders
- **Stable array keys** — `useFieldArray` generates unique keys on mount and preserves them across array mutations

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Type check
npm run typecheck

# Lint
npm run lint

# Build (ESM + CJS)
npm run build

# Run example
cd examples/basic-form && npm install && npx vite
```

## Tech Stack

| Component | Choice |
|-----------|--------|
| Runtime | React 18+ (peer dependency) |
| Language | TypeScript (strict mode) |
| Testing | Vitest + React Testing Library |
| Bundling | tsup (ESM + CJS) |
| Linting | ESLint + Prettier |

## License

[MIT](LICENSE)

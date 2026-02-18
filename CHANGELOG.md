# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-17

### Added

- `useForm` hook with `useReducer`-based state management
  - Values, errors, touched, isSubmitting, isDirty, submitCount tracking
  - `handleSubmit` with validation and async onSubmit support
  - `setFieldValue`, `setFieldError`, `setFieldTouched`, `reset`
  - `validateForm` and `validateField` for manual validation
  - `validateOn` option: `'submit'` (default), `'blur'`, or `'change'`
- `useField` hook for single field binding
  - `inputProps` spread for `<input>` elements
  - Checkbox support via `checked` prop
  - Stable callbacks via ref pattern for performance
- `useFieldArray` hook for dynamic array fields
  - `append`, `remove`, `swap`, `move` operations
  - Stable keys for React reconciliation
  - Instance-scoped key generation (SSR-safe)
- Built-in composable validators
  - `required`, `minLength`, `maxLength`, `email`, `pattern`
  - `compose` for chaining multiple validators (first-error-wins)
  - Custom error message support on all validators
- Full TypeScript generics — form types inferred from `initialValues`
- ESM and CJS dual package output via tsup
- Comprehensive test suite (96 tests) with Vitest + React Testing Library
- GitHub Actions CI pipeline

[1.0.0]: https://github.com/devaloi/formstate/releases/tag/v1.0.0

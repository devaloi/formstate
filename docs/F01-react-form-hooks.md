# F01: formstate — Lightweight React Form Hooks

**Catalog ID:** F01 | **Size:** S | **Language:** TypeScript / React
**Repo name:** `formstate`
**One-liner:** A tiny, type-safe React form library built on custom hooks — no dependencies, full TypeScript generics, with validation and field-level error tracking.

---

## Why This Stands Out

- **Custom hooks from scratch** — not a wrapper around another library
- **TypeScript generics** — form types inferred from schema, zero `any`
- **Zero dependencies** — just React as a peer dependency
- **Shows deep React knowledge**: custom hooks, refs, controlled components, memoization
- **npm-publishable** — proper package structure with ESM + CJS builds
- **Under 3KB gzipped** — lightweight by design

---

## Architecture

```
formstate/
├── src/
│   ├── index.ts              # Public API exports
│   ├── useForm.ts            # Core form hook
│   ├── useField.ts           # Individual field hook
│   ├── useFieldArray.ts      # Dynamic array fields hook
│   ├── validators.ts         # Built-in validation functions
│   └── types.ts              # TypeScript types and generics
├── tests/
│   ├── useForm.test.tsx
│   ├── useField.test.tsx
│   ├── useFieldArray.test.tsx
│   └── validators.test.ts
├── examples/
│   └── basic-form/           # Minimal working example (TSX)
├── tsconfig.json
├── tsconfig.build.json
├── vitest.config.ts
├── package.json
├── Makefile
├── .gitignore
├── LICENSE
└── README.md
```

---

## API Surface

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

---

## Core Hooks

### `useForm<T>(config)`
- `initialValues: T` — starting form values (defines the type)
- `validate: Record<keyof T, ValidatorFn>` — per-field validators
- `onSubmit: (values: T) => Promise<void> | void`
- Returns: `values`, `errors`, `touched`, `isSubmitting`, `isValid`, `isDirty`, `handleSubmit`, `reset`, `setFieldValue`, `setFieldError`

### `useField(form, name)`
- Binds to a single field on the form
- Returns: `value`, `error`, `touched`, `inputProps` (spread onto `<input>`)
- `inputProps` includes `name`, `value`, `onChange`, `onBlur`

### `useFieldArray(form, name)`
- Manages dynamic arrays (e.g., tags, line items)
- Returns: `fields` (with `key` + `inputProps`), `append`, `remove`, `swap`, `move`

### Built-in Validators
- `required(message?)` — non-empty
- `minLength(n, message?)` / `maxLength(n, message?)`
- `email(message?)` — email format
- `pattern(regex, message?)` — regex match
- `compose(...validators)` — combine multiple validators

---

## Phases

### Phase 1: Types & Core Hook

**1.1 — Project setup**
- `package.json` with proper fields: name, main, module, types, exports, peerDependencies
- TypeScript strict mode, ESM output
- Vitest for testing with React Testing Library
- Rollup or tsup for bundling (ESM + CJS)

**1.2 — Types**
- Generic `FormConfig<T>`, `FormState<T>`, `FieldState`, `ValidatorFn`
- Ensure field names are constrained to `keyof T`
- Error type: `Record<keyof T, string | undefined>`

**1.3 — useForm**
- State management with `useReducer` (not `useState` — more predictable for complex state)
- Track: values, errors, touched fields, isSubmitting, submitCount
- `handleSubmit`: prevent default, run validation, call onSubmit if valid
- `setFieldValue(name, value)`: update single field, clear its error
- `reset()`: restore to initialValues
- Validate on submit by default, optionally on blur or change

### Phase 2: Field Hooks & Validators

**2.1 — useField**
- Extract field state from form by name
- Return `inputProps` object for spread: `<input {...field.inputProps} />`
- Handle `onChange` (update value), `onBlur` (mark touched, validate)
- Memoize to prevent unnecessary re-renders

**2.2 — useFieldArray**
- Store array fields in form values
- `append(value)`, `remove(index)`, `swap(a, b)`, `move(from, to)`
- Each field gets a stable `key` for React reconciliation
- Works with form validation (validate each array item)

**2.3 — Validators**
- Pure functions: `(value) => string | undefined`
- `compose` runs validators in order, returns first error
- All validators accept optional custom message

### Phase 3: Tests

**3.1 — useForm tests**
- Initial state, setFieldValue, handleSubmit (valid + invalid), reset, isDirty
- Async onSubmit with isSubmitting tracking
- Validation runs on submit
- Table-driven validator tests

**3.2 — useField tests**
- inputProps spread works
- onChange updates value, onBlur marks touched
- Error displays after touched

**3.3 — useFieldArray tests**
- append, remove, swap, move
- Stable keys across operations
- Integration with form validation

**3.4 — Validator tests**
- Every built-in validator: valid + invalid inputs
- compose: multiple validators, first-error-wins

### Phase 4: Bundle & Examples

**4.1 — Build**
- ESM + CJS output via tsup or rollup
- Type declarations generated
- Verify package.json exports map is correct
- Check bundle size (target < 3KB gzipped)

**4.2 — Example**
- `examples/basic-form/` — minimal React app using the library
- Demonstrates useForm, useField, useFieldArray, validators
- Works with `npx vite` for quick preview

### Phase 5: Documentation & Polish

**5.1 — README.md**
- Install, quick start with code example
- API reference for each hook and validator
- TypeScript usage patterns
- Bundle size badge
- Development commands

**5.2 — Final checks**
- `npm run build` clean
- `npm test` all green
- `npm run lint` clean
- `npm run typecheck` clean
- No `any` types anywhere
- Package installs and imports correctly

---

## Tech Stack

| Component | Choice |
|-----------|--------|
| Runtime | React 18+ (peer dependency) |
| Language | TypeScript (strict mode) |
| Testing | Vitest + React Testing Library |
| Bundling | tsup |
| Linting | ESLint + Prettier |
| Type checking | TypeScript compiler |

---

## Commit Plan

1. `feat: scaffold project with TypeScript and Vitest`
2. `feat: add types and useForm core hook`
3. `feat: add useField with inputProps`
4. `feat: add useFieldArray for dynamic fields`
5. `feat: add built-in validators with compose`
6. `test: add comprehensive hook and validator tests`
7. `feat: add build pipeline and package exports`
8. `docs: add README with API reference and examples`
9. `chore: final lint, typecheck, and cleanup`

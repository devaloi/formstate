# Contributing to formstate

Thanks for your interest in contributing! This document covers the basics.

## Development Setup

```bash
git clone https://github.com/devaloi/formstate.git
cd formstate
npm install
```

## Development Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | TypeScript type checking |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run format` | Format with Prettier |
| `npm run build` | Build ESM + CJS |

## Making Changes

1. Fork the repo and create a branch from `main`.
2. Make your changes.
3. Add or update tests to cover your changes.
4. Run the full check suite:
   ```bash
   make all
   ```
   This runs lint, typecheck, test, and build.
5. Write a clear commit message using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat: add new validator`
   - `fix: correct email regex edge case`
   - `test: add useField blur test`
   - `docs: update API reference`
6. Open a pull request.

## Code Style

- TypeScript strict mode — no `any` types
- Use `useCallback` and `useMemo` for hook return values
- Run `npm run format` before committing
- All exports must have JSDoc comments

## Tests

- Write tests that describe **behavior**, not implementation
- Cover happy path and at least one error case
- Use `renderHook` from React Testing Library for hook tests
- Use `render` + `fireEvent` for integration tests

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

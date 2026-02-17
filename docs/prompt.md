# Agent Prompt — formstate

You are building a portfolio project. Your job is to produce clean, professional, senior-engineer-quality code that is ready to post publicly on GitHub.

---

## Docs to Read First

Before writing a single line of code, read all three docs in this folder:

1. `docs/F01-react-form-hooks.md` — The project spec. Architecture, phases, API design, commit plan.
2. `docs/github-portfolio.md` — Quality bar and Definition of Done. This sets the standard.
3. `docs/github-portfolio-checklist.md` — Pre-posting checklist. Every box must be checked before you're done.

---

## Rules

### Commit discipline
- One commit per logical unit of work. Follow the commit plan in the spec.
- Conventional commit messages: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`.
- No WIP commits. No "update" commits. No empty commits.
- Write real commit messages: `feat: add useField with inputProps` not `feat: add stuff`.

### Code quality
- Write the code a senior engineer with 25 years of experience would write.
- TypeScript strict mode. Zero `any` types. Full generics for type safety.
- Clean custom hooks: proper memoization, no unnecessary re-renders.
- Tests are real: Vitest + React Testing Library, test behavior not implementation, cover happy path AND error cases.
- Lint clean. `eslint` and `tsc --noEmit` must pass clean.

### What NOT to do
- Don't skip phases. Don't combine phases. Work through them in order.
- Don't leave TODO/FIXME/HACK comments in the code.
- Don't commit secrets, personal data, or hardcoded paths.
- Don't write fake tests that just assert `true`. Tests must test real behavior.
- Don't skip the refactoring phase — it's not optional polish, it's core quality.
- Don't commit `.DS_Store` or any generated files.
- Don't use Docker. No Dockerfile, no docker-compose. Just `npm run build` and `npm test`.

---

## GitHub Username

The GitHub username is **devaloi**. If referencing a GitHub repo URL, use `github.com/devaloi/formstate`. For the npm package name, use `formstate`. Do not guess or use any other username.

## Start

Read the three docs. Then begin Phase 1 from `docs/F01-react-form-hooks.md`.

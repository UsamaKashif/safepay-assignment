# tests/

Jest + React Testing Library (jsdom). Run with `npm test`.

- Config: `jest.config.js`, `jest.setup.ts`; `@/*` maps to the repo root.
- Cover API route handlers, `lib/` logic and key components/hooks, including error paths (404/400, rollback).
- Name files `*.test.ts(x)`. Playwright E2E, if added, goes in `tests/e2e`.
- Record commands and outcomes in the README addendum's Testing & Verification section.

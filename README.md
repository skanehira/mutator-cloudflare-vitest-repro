# mutator-cloudflare-vitest-repro

Minimal reproduction of a crash in `@mizchi/mutator` with `cloudflare:test` (Workers pool via `@cloudflare/vitest-plugin`) at concurrency 4.

## Environment

- @mizchi/mutator 0.5.12
- vitest 5.1.0
- @cloudflare/vitest-plugin 1.4.8
- Node.js 24.15.0 (also reproduced on Node.js 26.15.1)
- macOS arm64

## Reproduction

```sh
npm install   # also runs `npm run generate`
npm test      # passes (2 files, 5 tests)
npm run mutate
```

`npm run mutate` exits with code 7 and prints:

```
AssertionError [ERR_ASSERTION]: Message received from Worker before initialisation
    at _WebSocket.messageWrapper (.../@cloudflare/vitest-plugin/dist/pool/index.mjs:69883:6)
    ...
```

Compare with concurrency 2:

```sh
npm run mutate:j2
```

`-j 2` completes normally (12 mutants killed, exit 0).

## What the reproduction does

- `wrangler.jsonc` has no `nodejs_compat` flag and binds a D1 database (`DB`).
- Both test files import from `cloudflare:test` and `cloudflare:workers`, and use `env.DB`.
- `scripts/generate-modules.mjs` generates 5,000 tiny modules imported by the Worker entry (`src/worker.ts`). This makes Worker startup slow enough (about 4 seconds per Vitest session) to exceed mutator's per-mutant timeout, which is `5s + 1.5 * test duration`.
- With `-j 4`, four Vitest sessions start Workers at the same time. The run times out while Workers are still initialising; mutator closes the Vitest pool to restart it, and a late message from a Worker hits `assert(this.socket, "Message received from Worker before initialisation")` in `@cloudflare/vitest-plugin`'s pool.
- With `-j 2`, startup stays within the timeout and the run completes.

The generated modules are not committed; `npm install` (via `prepare`) or `npm run generate` creates `src/generated/`.

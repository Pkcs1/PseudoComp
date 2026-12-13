# AGENTS.md: Rules for AI agents working in this project

Read this file before changing any code. It applies to every AI agent (Claude Code, Codex, Gemini, Cursor, etc.).

## 1. Read the map first

Before writing code, read these files in order:

1. `docs/architecture/01-overview.md`: what the app is and who it is for
2. `docs/architecture/02-system-map.md`: the parts of the system and how they connect
3. `docs/architecture/03-code-structure.md`: which folder each kind of code goes in
4. `docs/architecture/04-data-model.md`: the data the app stores
5. `docs/architecture/glossary.md`: the names we use for things
6. `docs/architecture/decisions/`: past decisions and why they were made
7. `docs/SPEC.md` and `docs/DECISIONS.md`: formal Alpro 1 pseudocode language specification and semantic rules

If an architecture file is outdated after a structural change, update it in the same change.

## 2. Keep the code tidy

- **Follow the map.** New code goes where `03-code-structure.md` says. Do not invent new top-level folders without asking.
- **Respect the dependency rule.** Layers only import downward (see `03-code-structure.md`). Never import upward.
- **One job per module.** If a file does two unrelated things, split it.
- **Use the glossary names.** Name variables, files and functions with the terms in `glossary.md`. Add new terms there.
- **No hidden connections.** Every new external service, API, database or queue must appear on the system map.
- **Small steps.** Prefer small, working changes over large rewrites.

## 3. Keep the docs in sync

Update the docs in the same change as the code:

| You changed... | Update... |
|---|---|
| Added, removed or renamed a part of the system | `docs/architecture/02-system-map.md` (diagram + tables) |
| Added a new folder or layer | `docs/architecture/03-code-structure.md` |
| Added or changed stored data / in-memory models | `docs/architecture/04-data-model.md` |
| Introduced a new domain word | `docs/architecture/glossary.md` |
| Made a choice that is hard to undo (framework, engine strategy, hosting) | New file in `docs/architecture/decisions/` (copy `0000-adr-template.md`) |
| Changed pseudocode syntax, typing, or runtime semantics | `docs/SPEC.md` and `docs/DECISIONS.md` |

## 4. Explain architecture choices

The project owner is learning system design. When you make or suggest an architecture choice, explain **why** in one or two plain sentences, and name the trade-off.

## 5. Skills to use (only when they fit)

The shared skills library is described in `~/Documents/AI-Skills/skills.md`. For architecture work, these fit best. Use only the one that matches the task; never all at once.

| Task | Skill |
|---|---|
| Designing a module's interface, deciding where a boundary goes | `mattpocock-skills:codebase-design` |
| Naming things, writing the glossary, recording a decision (ADR) | `mattpocock-skills:domain-modeling` |
| Code feels messy, wants a cleanup plan | `mattpocock-skills:improve-codebase-architecture` |
| Turning a plan into a spec or tickets | `mattpocock-skills:to-spec`, `mattpocock-skills:to-tickets` |
| Reviewing an architecture plan before building | `gstack` → `plan-eng-review` |
| Drawing a polished diagram of the system | `diagram-design` |
| Understanding a large existing codebase | `graphify` |
| API or backend patterns reference | ecc: `api-design`, `backend-patterns`, `architecture-decision-records` |

## 6. Project-specific rules

- **Dual-engine parity (`compiler/` and `web/lib/engine/`):** Every language syntax, type-checking, operator precedence, or runtime change MUST conform to `docs/SPEC.md` and `docs/DECISIONS.md` and be implemented consistently in **both** the Python reference compiler (`compiler/`) and the TypeScript Web IDE engine (`web/lib/engine/`). Add or update regression fixtures in `examples/` and tests in `tests/python/` (and `tests/web/` when relevant).
- **Zero external Python dependencies:** The `compiler/` package must stay pure Python 3.10+ standard library (declared with `dependencies = []` in `pyproject.toml`). Keep root `pseudo.py` as a thin backward-compatible CLI shim delegating to `compiler.cli.main()`.
- **Runtime-agnostic TypeScript engine:** `web/lib/engine/` must NOT import React, Next.js (`next/*`), browser globals (`window`/`localStorage`), or Node-only built-ins (`node:fs`, `node:path`). It runs both client-side in the browser and server-side in Next.js API routes. Client components (`web/components/`) must import engine types from `@/lib/engine`, never from server-only `@/lib/runner`.
- **Never break `web/AGENTS.md`:** Keep the `<!-- BEGIN:nextjs-agent-rules --> ... <!-- END:nextjs-agent-rules -->` block in `web/AGENTS.md` intact (it is maintained by Next.js 16 `next dev`). Before changing Next.js App Router, config, or caching APIs, read the relevant guide inside `web/node_modules/next/dist/docs/`.
- **Shared `examples/` directory:** Curriculum `.pseudo`, `.in`, and `.out` fixtures live in root `examples/` and are shared by `tests/python/` and `web/app/api/examples/route.ts`.
- **Keep `tools/strukdat/` isolated:** `tools/strukdat/` (`SKILL.md`, `sim_strukdat.py`) is an archived standalone Telkom University Data Structures (`CDK2AAB4`) quiz helper. Do not import it from `compiler/` or `web/`.
- **Verification commands (run relevant checks before finishing a change):**
  - Python test suite: `python -m unittest discover -s tests/python -p "test_*.py" -v` (on Windows PowerShell, use `py` if `python` is not mapped)
  - Python CLI smoke check: `python pseudo.py examples/jarak.pseudo` and `python -m compiler examples/jarak.pseudo`
  - Python AST/Kamus inspector: `python -m compiler.interactive_runner --inspect examples/jarak.pseudo`
  - Web download helper unit test: `node --test tests/web/test_download_filename.mjs`
  - Web TypeScript typecheck (inside `web/`): `npx tsc --noEmit` (Windows PowerShell: `npx.cmd tsc --noEmit`)
  - Web ESLint check (inside `web/`): `npm run lint` (Windows PowerShell: `npm.cmd run lint`)
  - Web production build (inside `web/`): `npm run build` (Windows PowerShell: `npm.cmd run build`)
  - Web SSE session E2E test (against running `web/` server on `http://localhost:3000`): `node tests/web/e2e_web_session.mjs`

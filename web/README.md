# Pseudocode Compiler — Web IDE

Next.js 16 + React 19 + Tailwind CSS v4 browser IDE for the PseudoComp pseudocode language.

The editor runs a TypeScript compiler/interpreter engine in `lib/engine/` (lexer, parser, semantic checker, interpreter, execution trace, linter, and Go transpiler) directly in the browser, alongside Next.js App Router API routes under `app/api/`.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Documentation

- Project overview, CLI usage, and syntax guide: [../README.md](../README.md)
- Architecture documentation: [../docs/architecture/](../docs/architecture/)
- Language specification and design decisions: [../docs/SPEC.md](../docs/SPEC.md) and [../docs/DECISIONS.md](../docs/DECISIONS.md)

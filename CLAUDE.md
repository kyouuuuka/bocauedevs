# Bocaue Devs — Claude working instructions

Marketing/portfolio site. Vite + React 18 + TypeScript + Tailwind v4 + shadcn structure.
The page itself is the original static design ([src/site-content.html](src/site-content.html))
rendered through React, with the `GLSLHills` Three.js shader as the hero background.

## ALWAYS after editing code (non-negotiable)

After any change to files under `src/`, config, or `index.html`, run the full gate and do
not stop until it is green:

```bash
npm run check     # = npm run lint && npm run build  (ESLint, then tsc --noEmit + vite build)
```

If it fails:
1. Read the actual error (file:line) — do not guess.
2. Try auto-fixing lint first: `npm run lint:fix`.
3. Fix remaining lint + all TypeScript/build errors by editing the source.
4. Re-run `npm run check`. Repeat until it exits 0.
5. Never silence an error by disabling a rule, adding `any`, or `@ts-ignore` unless there is
   a real reason and you say why. Fix the cause.

Warnings are not failures, but reduce them when the fix is obvious.

## Commands

| Command            | What it does                                      |
| ------------------ | ------------------------------------------------- |
| `npm run dev`      | Dev server → http://localhost:5173                |
| `npm run lint`     | ESLint over `**/*.{ts,tsx}`                        |
| `npm run lint:fix` | ESLint with `--fix`                               |
| `npm run build`    | `tsc --noEmit` typecheck, then production `vite build` |
| `npm run check`    | lint + build — run this before calling work done  |
| `npm run preview`  | Serve the built `dist/`                           |

## Project layout

- `src/main.tsx` — React entry, mounts `#app`.
- `src/App.tsx` — composes `GLSLHills` (fixed hero background) + the ported site HTML.
  Holds the ported vanilla logic in one `useEffect`: scroll reveal, count-up metrics,
  nav background on scroll, scroll-prompt fade, contact-form submit toggle.
- `src/site-content.html` — the site markup, imported as a string via `?raw`. Edit the
  page here. The `.boc-rest` wrapper must stay opaque so the hills only show behind the hero.
- `src/components/ui/` — shadcn components folder. `glsl-hills.tsx` lives here. New shadcn
  primitives go here too (`npx shadcn@latest add <name>`).
- `src/lib/utils.ts` — `cn()` helper.
- `src/index.css` — Tailwind import, shadcn theme tokens, and the Bocaue palette/keyframes/
  hover classes (`.btn-line`, `.btn-fill`, `.nav-cta`, `.accent-underline`).
- `index.static.html` — the original standalone build, kept for reference. Not part of the app.

## Conventions

- Path alias `@/` → `src/` (e.g. `@/components/ui/glsl-hills`).
- Palette: bg `#100904`, text `#ffedd7`, accent `#dc5000`, dashed dividers `#40372e`,
  muted `#6c5f51`. Reuse these, do not introduce new brand colors without asking.
- Font: Plus Jakarta Sans (loaded in `index.html`).
- The site uses inline styles (faithful to the design). New shadcn components use Tailwind
  classes — both are fine; don't rewrite the existing inline-styled markup into Tailwind.
- Keep `GLSLHills` verbatim except typing/cleanup; it's a vendored component.

## Notes

- `three` makes the JS bundle ~640 kB — the "chunk > 500 kB" build warning is expected, not a failure.
- Google Fonts need network access; offline the page still works, just falls back to system-ui.

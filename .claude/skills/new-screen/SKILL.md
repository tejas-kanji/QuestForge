---
name: new-screen
description: Build a new screen or route in apps/web (feature folder, design tokens, TanStack Query and Zustand state, component test). Use for any F-lane UI task.
---

# New screen

Spec: `docs/specs/questforge-design-spec.md` (the screen's section and the §7 checklist), `questforge-structure.md` §3.1 and §2.

1. Read `docs/plans/<ID>.md` and the screen's section of the design spec. Check `apps/web/AGENTS.md` and the Next.js docs in `node_modules/next/dist/docs/` before writing routes.
2. Add the route in `apps/web/app/(auth|app)/<name>/page.tsx`. Keep `page.tsx` thin. Static export only: no Server Actions, proxy or `cookies()`. No `[id]` folders; use `?id=`.
3. Placement: start in the route's `_components/` and `_lib/`. Move code to `features/<domain>/` when a second route needs it, and to `components/ui/` or `lib/` when it has no domain knowledge. kebab-case files, no barrel `index.ts`.
4. Styling: design tokens and the Tailwind theme only, no raw colours or fonts. Every user-facing string is a key in `copy/en.ts`.
5. State: server data with TanStack Query (keys and queries in `features/<domain>/`), never copied into Zustand; page UI state in `use-<page>-store.ts` (Zustand); URL state with `nuqs`; forms with react-hook-form + zod. Types come from `lib/api/schema.d.ts` (run `just gen`). Business rules stay in Go.
6. Tests: a Vitest + Testing Library component test using MSW handlers (`test/msw/handlers.ts`) for the main states (loading, empty, error, success). Add a Playwright spec only if the plan calls for it.
7. Check the design spec §7 list (contrast, focus rings, 44 px targets, reduced motion).
8. `just check` must pass. Then run the `reviewer` agent and the `finish-task` skill.

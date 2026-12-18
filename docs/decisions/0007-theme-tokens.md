# 0007. Three-layer theme tokens (primitives, semantic, Tailwind)

- Status: accepted
- Source: `docs/specs/questforge-design-spec.md` §2, §6; plan `docs/plans/F02c.md`; `docs/specs/QuestForge UI kit.html` for state colours

## Context

The design spec defines one look (neon on night, cut corners) and requires that components never use raw colours (§2, §7). The spec's own sketch puts every value in one `styles/tokens.css` with `--qf-*` names. That works for one look but ties component code to colour names such as `pink` and `cyan`, so changing what a colour means (or adding a theme) touches components.

## Decision

Three layers in `apps/web/styles/`, imported in this order by `globals.css`:

1. `tokens/primitives.css`: raw palette and scales on `:root`, named by hue and step (`--yellow-400`, `--black-950`), in oklch with the spec hex in a comment.
2. `themes/neon.css`: semantic tokens (`--bg`, `--surface`, `--accent`, `--lane-timed`, ...) mapped to primitives under `:root, [data-theme="neon"]`.
3. `tailwind.css`: `@theme inline` maps semantic tokens to Tailwind (`bg-surface`, `text-accent`, `font-mono`). Primitives are never mapped, and Tailwind's default palette, radii and shadows are reset, so `bg-yellow-400` and `rounded-md` do not compile.

`components.css` holds shared `@utility` pieces (cut corners, grid background, focus rings). `scripts/check-tokens.ts` (run by `just check`) fails on raw colours, primitive vars, arbitrary colours, default palette classes and `rounded-*` outside `styles/`. `neon` is the only theme; the spec's look is its source.

## Consequences

- Components say what a colour is for (`text-urgent`, `bg-lane-main`), not what it looks like.
- Spacing uses Tailwind's default 4px scale (it matches every spec value). Custom tokens exist only where Tailwind has no match: type sizes, tracking, cut sizes, page width.
- A handful of UI-kit-only state colours (hover, pressed, notice surfaces, disabled input, focus halo) are tokens too; they were contrast-checked against the spec's thresholds.
- The spec's `--qf-*` names are replaced by the semantic names; the spec's value tables stay the source of the values.

## How to add a theme

Copy `themes/neon.css` to `themes/<name>.css`, change the selector to `[data-theme="<name>"]`, remap the values (primitives may be added), import it in `globals.css` after `neon.css`, and set `data-theme` on `<html>`. Tailwind and components do not change. Check the spec contrast pairs for the new values.

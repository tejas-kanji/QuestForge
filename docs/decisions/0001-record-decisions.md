# 0001. Record decisions as MADR in docs/decisions/

- Status: accepted
- Source: structure §3 (`docs/adr/`), roadmap B01 and H06; folder name `docs/decisions/` chosen by the project owner during scaffolding (2026-12-18)

## Context

Several coding agents and one developer work on this repo, and the roadmap (H06) expects a README that explains decisions. Choices made in one session need to be visible in the next.

## Decision

Record each significant decision as a short MADR file in `docs/decisions/`, numbered `NNNN-title.md`, indexed in `README.md`.

The structure spec (§3) names the folder `docs/adr/`. We use `docs/decisions/` instead, and the spec copy in `docs/specs/` was updated to match.

## Consequences

- Agents add an ADR in the `finish-task` step when they make a decision.
- Records are append-only; a changed decision gets a new record that supersedes the old one.
- Every record has a **Source** line: the spec section, task or person the decision comes from. Reasons that nobody stated are not invented; the record says the reason is not recorded. Choices not yet confirmed are marked `proposed`.

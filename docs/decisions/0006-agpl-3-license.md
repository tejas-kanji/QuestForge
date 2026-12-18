# 0006. License the project under AGPL-3.0

- Status: accepted
- Source: the repository's `LICENSE` file (GNU Affero General Public License v3), present since the initial commit

## Context

The project is licensed under AGPL-3.0. The specs do not discuss licensing, and the reason for the choice is not recorded.

## Decision

Keep AGPL-3.0 as the project license. Agents do not modify `LICENSE`.

## Consequences

- AGPL-3.0 section 13: anyone who runs a modified version as a network service must offer its source to that service's users.
- Dependencies must be license-compatible with AGPL-3.0. Adding a dependency already needs approval (AGENTS.md rule 8); mention its license when asking.

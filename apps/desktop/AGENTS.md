# apps/desktop: local rules

Tauri 2 tray app. Read `docs/specs/questforge-structure.md` §8 and the design spec §5.5 first. Root `AGENTS.md` still applies.

## Layout

- `src-tauri/` holds the Rust shell and config. It loads the static web build from `../web/out`.
- Build the web app with `NEXT_PUBLIC_TARGET=desktop` so it uses bearer auth and the desktop API URL.

## Rules

- **No code imports from `apps/web` or `apps/api`.** The only shared thing is the web build output and `contracts/openapi.yaml`.
- Auth: `Authorization: Bearer <token>`. The token lives in the OS keychain, never in localStorage or on disk in plain text.
- It is a tray app: close windows when unused, keep idle CPU near zero. Measure memory and record it in the README (D09).
- Reminders: fetch `GET /v1/reminders/upcoming` on start, about every 15 minutes, after wake and when the network returns. Then sleep until the next reminder. No tight polling.
- Cache upcoming reminders locally and fire them while running. If a quest was completed on web, drop the stale reminder at the next sync.
- Notifications: Windows toast with Execute, Defer, Skip. The mascot pop-up must not take keyboard focus.
- Never interrupt games or full-screen apps: hold pop-ups, at most a soft ping. Respect quiet hours and queue for later.
- Global hotkey is configurable (default `Ctrl+Shift+Q`), opens quick-add, and warns on conflict.
- The API stays backward compatible because desktop users update late; use the Tauri updater with `beta` and `stable` channels.
- Never log tokens or personal data.
- Tests: unit-test scheduling and sync logic (asleep at reminder time, two reminders at once, offline).

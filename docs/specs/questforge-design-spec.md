# QuestForge: Design Spec (B4 Cyberpunk)

The visual reference for every screen. Source design: **Quest log B4 · Mission board, cyberpunk** on the QuestForge screens design canvas. When this file and the canvas differ, this file wins (it includes fixes found during review).

Companion to `questforge-structure.md` (what to build) and `questforge-roadmap.md` (order of work).

---

## 1. Principles

1. **Neon on night.** Near-black background, a faint cyan grid, and a few saturated neon accents. Colour carries meaning; it is never decoration.
2. **One colour per lane.** Timed = pink, Quick wins = cyan, Main = yellow, Side = purple. The lane colour is reused for that lane's header edge and card action button.
3. **Yellow is the main action.** The one primary button per screen is solid yellow with black text.
4. **Cut corners, not rounded.** Panels, buttons and chips use clipped corners. No `border-radius` anywhere.
5. **Two voices of type.** Chakra Petch for headings, titles and buttons (often uppercase). Share Tech Mono for system details: IDs, times, XP, counts, status lines.
6. **Terminal flavour, readable core.** Labels can read like a system (`// QUESTFORGE.OS`, `SYS.MSG`), but quest titles and descriptions stay plain and readable.
7. **Calm motion.** No glitch effects or flicker in daily flows.

---

## 2. Design tokens

All values live in `apps/web/styles/` in three layers (primitives, the `neon` theme, Tailwind), see ADR 0007. Components use semantic tokens only, never raw hex values. The `--qf-*` names in the tables below are the spec's value names; in code they map to semantic names (`--qf-bg` is `--bg`, `--qf-surface-2` is `--surface-raised`, `--qf-line` is `--border`, `--qf-primary` is `--accent`, `--qf-on-primary` is `--accent-fg`, `--qf-pink` is `--urgent` or `--lane-timed`, `--qf-cyan` is `--info`, `--success` or `--lane-quick`, `--qf-purple` is `--lane-side`); see `apps/web/styles/themes/neon.css`.

### 2.1 Colour

| Token | Value | Use |
|---|---|---|
| `--qf-bg` | `#07070D` | page background |
| `--qf-grid` | `rgba(5,217,232,0.05)` | 40 px background grid lines |
| `--qf-surface` | `#10101C` | cards, panels |
| `--qf-surface-2` | `#12121F` | lane headers, chips, inputs |
| `--qf-line` | `#2A2A44` | borders, dividers |
| `--qf-track` | `#24243A` | empty meter segments, free capacity |
| `--qf-track-2` | `#1E1E34` | progress bar track |
| `--qf-text` | `#E8E8F2` | primary text |
| `--qf-text-2` | `#B4B4CE` | card meta text |
| `--qf-muted` | `#A3A3C2` | labels, mono details |
| `--qf-faint` | `#8A8AAE` | status line, footnotes |
| `--qf-primary` | `#FCEE0A` | primary button, XP, Main lane, active card border |
| `--qf-on-primary` | `#07070D` | text on yellow, pink or cyan fills |
| `--qf-pink` | `#FF4D85` | Timed lane, Next up, streak, neural load |
| `--qf-pink-surface` | `#140A18` | Next up banner background |
| `--qf-pink-line` | `#6A3350` | secondary button border inside the pink banner |
| `--qf-pink-text-2` | `#C9B6CF` | secondary text inside the pink banner |
| `--qf-cyan` | `#05D9E8` | Quick wins lane, progress, done capacity, physical load, links |
| `--qf-cyan-hover` | `#7FF4FB` | link hover |
| `--qf-cyan-dim` | `#10686F` | queued capacity segments (was `#0E5E66` on the canvas; raised to 3:1) |
| `--qf-purple` | `#B98CFF` | Side lane |
| `--qf-danger` | `#FF5C5C` | errors and destructive actions only |

**Semantic mapping**
| Meaning | Token |
|---|---|
| Success, done, progress | cyan |
| Warning, needs attention | primary (yellow) |
| Error, destructive | danger |
| Time-bound, urgent | pink |

**Checked contrast (WCAG)**
| Pair | Ratio |
|---|---|
| text on bg | 16.5 : 1 |
| text-2 on surface | 9.3 : 1 |
| muted on surface | 7.7 : 1 |
| faint on bg | 6.1 : 1 |
| primary on bg / on-primary on primary | 16.6 : 1 |
| on-primary on pink | 6.4 : 1 |
| pink on surface-2 | 5.9 : 1 |
| cyan on surface | 10.9 : 1 |
| purple on surface-2 | 7.3 : 1 |
| pink-text-2 on pink-surface | 10.2 : 1 |
| danger on surface | 6.2 : 1 |
| cyan-dim (graphic) on bg | 3.1 : 1 |

All text pairs pass AA (most pass AAA). Empty meter segments (`--qf-track`) are below 3:1 by design; meaning is always also given as text (`3/5`, `50M FREE`).

### 2.2 Typography

Fonts load with `next/font/google` so they're bundled at build time (works offline in Tauri).

| Role | Font | Size / weight | Case and spacing |
|---|---|---|---|
| Page title (h1) | Chakra Petch | 40 / 700, line-height 1 | uppercase, 0.04em |
| Section / lane title (h2) | Chakra Petch | 15 / 700 | uppercase, 0.10em |
| Card title (h3) | Chakra Petch | 17 / 600, line-height 1.25 | uppercase, 0.02em |
| Banner title | Chakra Petch | 20 / 600 | uppercase, 0.03em |
| Body | Chakra Petch | 15 / 400, line-height 1.5 | sentence case |
| Card meta | Chakra Petch | 13 / 400 | sentence case |
| Primary button | Chakra Petch | 15 / 700 | uppercase, 0.08em |
| Card action button | Chakra Petch | 13 / 700 | uppercase, 0.12em |
| System line, kicker | Share Tech Mono | 13 | uppercase, 0.12em |
| IDs, times, XP, counts | Share Tech Mono | 12 | uppercase |
| Meter labels | Share Tech Mono | 11 | uppercase |
| Tag (`NEXT_UP`) | Share Tech Mono | 12 / bold | uppercase, 0.14em |

Rules: uppercase only for short labels and titles (under ~8 words). Descriptions, notes and long text stay sentence case.

### 2.3 Shape (cut corners)

Clipped corners use `clip-path`. Size scales with the element:

| Token | Cut | Corners | Use |
|---|---|---|---|
| `--qf-cut-xs` | 10 px | top-right + bottom-left | chips, small buttons |
| `--qf-cut-sm` | 14 px | top-right + bottom-left | primary button |
| `--qf-cut-card` | 16 px | top-right only | quest cards |
| `--qf-cut-lg` | 22 px | top-right + bottom-left | banners, large panels, dialogs |

```css
/* two-corner cut */
clip-path: polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, var(--c) 100%, 0 calc(100% - var(--c)));
/* card: top-right only */
clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);
```

`clip-path` cuts off outlines and shadows outside the shape. See §6 for focus rings.

### 2.4 Spacing and layout

| Token | Value | Use |
|---|---|---|
| page padding | 26 px top/bottom, 30 px sides (16 px on narrow screens) | |
| page max width | 1440 px | |
| section gap | 20 px | between header, banner, capacity, lanes |
| lane gap | 16 px | |
| card padding | 14 px × 16 px | |
| card inner gap | 9 px | |
| minimum touch target | 44 px high | all buttons |

**Lanes grid:** `repeat(auto-fit, minmax(min(250px, 100%), 1fr))` gives 4 columns on desktop, 2 on mid widths and 1 on narrow windows. Tauri window minimum: 960 × 640.

### 2.5 Background

```css
background-color: var(--qf-bg);
background-image:
  linear-gradient(var(--qf-grid) 1px, transparent 1px),
  linear-gradient(90deg, var(--qf-grid) 1px, transparent 1px);
background-size: 40px 40px;
```

### 2.6 Motion

- Durations 120–180 ms, `ease-out`. Only colour, opacity and transform.
- Progress fills animate width once on change.
- No glitch, flicker or scanline animation in daily screens. Optional one-off effects (level up) must respect `prefers-reduced-motion`.

---

## 3. Wording (copy keys)

All user-facing text comes from `apps/web/copy/en.ts`. Components call `t("key")`. `aria-label`s use the plain wording so screen readers and tests don't depend on the style.

| Key | On screen | Plain (aria-label, tests) |
|---|---|---|
| `quest.create` | + Jack in a quest | Create quest |
| `run.start` | Execute | Start quest |
| `run.defer` | Defer | Move to later |
| `run.resume` | Resume | Resume quest |
| `run.pause` | Pause | Pause quest |
| `run.done` | Mark done | Complete quest |
| `run.log` | Log progress | Log progress |
| `run.retry` | Retry | Try again |
| `run.skip` | Skip | Skip today |
| `run.ping` | Set ping | Set reminder |
| `board.title` | Mission board | Today's board |
| `board.next_up` | NEXT_UP | Next up |
| `board.capacity` | CAPACITY | Today's capacity |
| `load.mental` | NEURAL | Mental load |
| `load.physical` | PHYSICAL | Physical load |
| `stat.level` | LVL | Level |
| `stat.streak` | STREAK | Streak |
| `sys.kicker` | // QUESTFORGE.OS · SYS {date} · {time} | — |
| `sys.status` | SYS.MSG: {cleared}/{total} QUESTS CLEARED · {overlaps} · NEXT REMINDER {time} | Status |

Lane names: TIMED (hint PINNED), QUICK WINS (hint < 15 MIN), MAIN QUESTS (hint PRIORITY), SIDE QUESTS (hint ANYTIME).

Each quest card shows exactly one action, chosen by run state:
| Run state | Action |
|---|---|
| open, timed, slot not reached | Set ping |
| open | Execute |
| in progress / paused | Resume |
| has amount target | Log progress |
| attempted, not done | Retry |
| slot passed, not marked | Mark done |

---

## 4. Components

Build these in `apps/web/components/ui/` (generic) or `features/*/components/` (domain).

### 4.1 Buttons
| Variant | Look |
|---|---|
| **Primary** | solid `primary`, `on-primary` text, cut-sm, 46 px high, 22 px side padding, uppercase 15/700 |
| **Accent** (inside pink banner) | solid `pink`, `on-primary` text, cut-xs, 44 px |
| **Secondary** | transparent, 1 px border (`line` or context colour), `text` colour, no cut, 44 px |
| **Lane action** | full-width, transparent, 1 px border and text in the lane colour, `> ` prefix, 44 px, uppercase 13/700, 0.12em |
| **Danger** | transparent, `danger` border and text; solid `danger` only inside a confirm dialog |

States: hover lightens the fill or border by one step; pressed `translateY(1px)`; disabled 40% opacity with `not-allowed` cursor.

### 4.2 Stat chip
`surface-2` fill, 1 px `line` border, cut-xs, 8 × 14 px padding, mono 14. Label in `text`, value in its colour: `LVL 07 · XP 640/1000` (yellow values), `STREAK 12D` (pink value).

### 4.3 Next up banner
`pink-surface` fill, 1 px `pink` border, cut-lg, 18 × 22 px padding. Left: `NEXT_UP` tag (solid pink, black mono text). Middle: quest title (banner title style) and a mono route line in `pink-text-2`: `5 MIN QUICK WIN > THEN FIX LOGIN BUG > DOCTOR VISIT 18:00`. Right: Defer (secondary, `pink-line` border) and Execute (accent).

### 4.4 Capacity bar
- Label `CAPACITY` (mono, muted).
- 16 segments in a grid, 3 px gap, 12 px high, `skewX(-20deg)`.
- Segment colour: done = `cyan`, queued = `cyan-dim`, free = `track`. Over the limit: extra segments in `primary` with the label `OVER BY 40M`.
- Text after the bar: `1H DONE` (cyan) · `2H10 QUEUED` · `50M FREE` (yellow).
- `role="img"` with a plain `aria-label`: "1 hour done, 2 hours 10 minutes planned, 50 minutes free of 4 hours".

### 4.5 Lane header
`surface-2` fill, 2 px top border in the lane colour, 6 × 10 px padding. Lane name (h2, lane colour), count in mono `[02]`, hint right-aligned in mono muted.

### 4.6 Quest card
- `surface` fill, 1 px `line` border (`primary` when it is the Next up quest), cut-card, 14 × 16 px padding, 9 px gap.
- Row 1 (mono 12, muted): `Q-033 · 5M` left, `+15XP` right in yellow.
- Title (h3).
- Meta line (13, `text-2`): the most useful status, e.g. "2 of 3 steps cleared", "1 attempt, no answer", "Due today".
- **Load meters:** two columns, `NEURAL 4/5` and `PHYSICAL 1/5` (mono 11). Below each, 5 segments, 5 px high, 2 px gap. Neural fill = `pink`, physical fill = `cyan`, empty = `track`. These stay segmented (they show a 1–5 rating, not a percentage).
- **Progress bar** (only when the run has steps or an amount target): 6 px `track-2` track, `cyan` fill, percentage in mono cyan after it.
- Lane action button at the bottom.
- The whole card opens the run panel; the action button does its action without opening it.

### 4.7 Progress bar (generic)
6 px track `track-2`, fill `cyan` (or the lane colour when inside a lane-coloured context), square ends.

### 4.8 Inputs
`surface-2` fill, 1 px `line` border, no cut, 44 px high, 15 px text. Focus: border `cyan` + focus ring (§6). Labels above in mono 12 muted uppercase. Errors: border `danger`, message below in `danger` 13.

### 4.9 Segmented control
For quest type and repeat. A row of buttons with 1 px `line` borders; selected = `primary` fill with `on-primary` text; others = `surface-2` with `text`.

### 4.10 Slider
Track `track-2`, filled part `cyan`, square 16 px thumb in `primary`. Shows the value in mono next to it.

### 4.11 Buffer meter
A 4-zone bar under the estimate slider: over-allocated (`purple`), comfortable (`cyan`), snug (`primary`), little buffer (`pink`). A marker shows the current ratio with a mono label, e.g. `62% · COMFORTABLE`.

### 4.12 System line and terminal log
- Status line: mono 12, `faint`, 0.08em, at the bottom of the page.
- Terminal log (event history, planner check): `surface` panel, mono 13, each line `HH:MM  TYPE  detail`. Types coloured: started/resumed cyan, paused muted, step_done cyan, completed yellow, missed/skipped pink, warnings yellow.

### 4.13 Dialogs and drawers
`surface` fill, 1 px `line` border, cut-lg, max width 560 px. Backdrop `rgba(7,7,13,0.8)`. Title in h2 style. Close with Esc; focus is trapped inside and returns to the trigger on close.

### 4.14 Toasts (in-app)
Bottom-right, `surface-2`, 2 px left border in the semantic colour, mono kicker + one line of text, auto-dismiss after 4 s (errors stay until dismissed).

---

## 5. Screens

### 5.1 Mission board (home) — B4 layout, plus the side rail and warning strip

```
┌ header ──────────────────────────────────────────────────────────────┐
│ // QUESTFORGE.OS · SYS 21.12 · 10:42      [LVL 07 · XP 640/1000]     │
│ MISSION BOARD                              [STREAK 12D] [+ JACK IN]  │
├──────────────────────────────────────────────────────────────────────┤
│ [NEXT_UP] PAY ELECTRICITY BILL                     [DEFER] [EXECUTE] │
│           5 MIN QUICK WIN > THEN FIX LOGIN BUG > …                   │
├──────────────────────────────────────────────────────────────────────┤
│ CAPACITY ▰▰▰▰▰▰▰▰▰▰▰▰▰▱▱▱  1H DONE · 2H10 QUEUED · 50M FREE         │
├────────────┬────────────┬────────────┬───────────────────────────────┤
│ TIMED      │ QUICK WINS │ MAIN       │ SIDE                          │
│ cards…     │ cards…     │ cards…     │ cards…                        │
├────────────┴────────────┴────────────┴───────────────────────────────┤
│ SYS.MSG: 3/8 QUESTS CLEARED · NO OVERLAPS DETECTED · NEXT REMINDER … │
└──────────────────────────────────────────────────────────────────────┘
```

- "MISSION" in `text`, "BOARD" in `primary`.
- Header bottom border 1 px `line`.
- A side icon rail (board, quests, calendar, progress, settings) sits on the left in the app layout: 64 px wide, `surface` fill, icons in muted, the active icon in `primary` with a 2 px left bar.
- Warnings appear as a yellow-bordered strip under the capacity bar: `! 2 FOCUS QUESTS OVERLAP AT 18:00 — [INTENDED] [FIX]`.
- Empty lane: dashed `line` border box with mono muted text `NO TIMED QUESTS TODAY`.
- Board date in the URL (`?date=2026-12-22`); arrows next to the kicker change day.

### 5.2 Create quest

Two columns on desktop (form left, live planner check right; stacked on narrow screens).

**Form (left)**
1. Kicker `// NEW QUEST` and h1 `JACK IN A QUEST`.
2. Title input (large, 20 px).
3. Type segmented control: One-time · Recurring · Continuous · Main quest.
4. Repeat (when recurring): Daily · Weekly · Monthly · Every N · Specific dates · N per week · After done. Weekday chips for weekly.
5. When: date, optional start time and slot length. Reminder: optional time, separate from the slot, with a "show on calendar" toggle.
6. Steps editor: list rows with drag handle, title input, "checkable" toggle, remove. `+ ADD STEP` as a secondary button.
7. Lane hint: shows which lane it will land in ("QUICK WIN · < 15 MIN").
8. **Advanced settings** (collapsed panel with `+ ADVANCED` header):
   - Neural and physical load: two 1–5 segmented pickers using the meter look (§4.6).
   - Estimated minutes slider + buffer meter (§4.11).
   - Flexibility (Fixed / Movable), attention (Focus / Background).
   - Due date, expiry, minimum and normal targets with unit.
   - Priority 1–5, role (Main / Side), XP reward.
9. Footer: Cancel (secondary) and `+ JACK IN` (primary).

**Planner check (right)** — terminal log panel titled `PLANNER.CHECK`, updated live (debounced):
```
> SLOT 18:00–18:45 ............ OK
> BLOCKED TIME ................ CLEAR
> FOCUS OVERLAP ............... DOCTOR VISIT 18:00  [INTENDED?]
> DAY LOAD .................... 4H10 / 4H00  OVER BY 10M
> BUFFER ...................... 62% COMFORTABLE
```
OK lines cyan, warnings yellow, blocking errors `danger`.

### 5.3 Run panel (quest detail)

A right-side drawer over the board (full page at `/quests/view?id=` on narrow screens).

- Header: lane tag, quest ID, title, close button.
- **Timer block:** large mono timer (`00:42:10`) in `text`, allocated time below (`OF 01:30`), thin progress bar; overrun turns the bar and timer `pink` with `+12M OVER`.
- Actions: Execute / Pause / Resume (primary), Mark done (secondary), Defer and Skip (secondary, smaller).
- **Steps checklist:** square checkboxes (`line` border, `cyan` fill with black tick when done), step title strikes through in `muted` when done. Shows `2/3 STEPS`.
- **Amount target** (if any): stepper `− 2 / 5 PROBLEMS +` with the minimum marked (`MIN 2 ✓`).
- Note input (single line, Enter to save).
- **Event log** (§4.12), newest at the bottom.
- When the allocated time ends: inline prompt `TIME'S UP — [DONE] [+15M] [PAUSE]` with knock-on effects listed in mono below.

### 5.4 Progress

- Kicker `// STATS` and h1 `PROGRESS`.
- Four stat tiles (cut-lg panels): Level + XP bar, Streak, Quests cleared this week, Focus hours this week. Big number in Chakra Petch 36/700 (colour per meaning), label in mono muted.
- **Heatmap** (year): 12 × 12 px squares with 3 px gap, 5 steps from `track` to `cyan` (`#24243A`, `#0B4A52`, `#10686F`, `#0AA4B0`, `#05D9E8`). Month labels in mono. Tooltip: `22 DEC · 4 CLEARED · 2H10`.
- **XP over time:** bars in `primary`, 2 px gap, square tops; axis labels in mono muted; no gridlines except a faint baseline.
- **Planned vs actual** table: quest, planned, actual, difference. Over plan in `pink`, under in `cyan`. Mono numbers, right-aligned.
- Reality check line (mono, yellow): `YOU PLAN 30M FOR DSA, IT TAKES 48M ON AVERAGE.`

### 5.5 Desktop (Tauri)

**Windows toast** (system style, can't be themed): title = quest name, body = `18:00 · 45M · Timed`, buttons Execute / Defer / Skip.

**Mascot pop-up** (custom always-on-top window, does not take focus), 360 × 140, bottom-right above the tray:
- `surface` fill, 1 px `pink` border, cut-lg, grid background.
- Mascot (64 px) on the left; mono kicker `// INCOMING`; one line of mascot copy in Chakra Petch 15 (tone from settings: gentle, funny, savage); quest title in yellow uppercase.
- Buttons: Execute (accent), Defer (secondary). Closes itself after 20 s and leaves the toast in the Action Center.

**Quick-add** (global hotkey): centred 560 px window, `surface`, cut-lg. One large input with placeholder `> NEW QUEST…`, mono hint line below: `ENTER TO SAVE · TAB FOR TIME · ESC TO CLOSE`. Parsed preview chips under the input (`TODAY`, `18:00`, `QUICK WIN`).

**Tray menu:** native menu, plain wording: Open QuestForge, Quick add, Pause reminders for 1 hour, Quit.

### 5.6 Login, sign up, pending approval

- Centred cut-lg panel, 420 px wide, on the grid background.
- Kicker `// QUESTFORGE.OS`, h1 `LOG IN` / `SIGN UP`.
- Username and password inputs, primary button full width.
- Pending approval: same panel, mono status `ACCESS PENDING · AN ADMIN MUST APPROVE THIS ACCOUNT` in yellow, and a log-out link.
- Errors inline under the form in `danger`; never reveal whether the username exists.

### 5.7 Settings

Single column, max 720 px, sections as `surface` panels with h2 headers: Profile and time zone, Daily limit and quick-win threshold, Blocked times (list with add row), Reminders and quiet hours, Desktop (hotkey capture field, mascot tone segmented control, mascot on/off), Sessions (list with device, last seen, `REVOKE` danger button).

### 5.8 Shared states

| State | Look |
|---|---|
| Loading | Skeleton blocks in `surface-2` with the same cut shapes; a 1.2 s opacity pulse (none with reduced motion) |
| Empty | Dashed `line` box, mono muted text, one primary action if useful |
| Error (segment) | `surface` panel with `danger` left border, mono `ERR.{code}`, message, `RETRY` secondary button |
| Offline (desktop) | Status line turns yellow: `SYS.MSG: OFFLINE · REMINDERS RUNNING FROM CACHE` |
| Level up | Toast with `primary` border: `LVL 08 UNLOCKED`; optional one-time animation |

---

## 6. Implementation notes

### 6.1 Token files (Tailwind v4)

> **Superseded layout.** The sketch below shows the original single-file idea. The implemented layout is `styles/globals.css` (imports only), `tokens/primitives.css`, `themes/neon.css`, `tailwind.css`, `components.css`; see ADR 0007. Values are unchanged (stored as oklch); extra state colours come from the UI kit.

```css
@import "tailwindcss";

:root {
  --qf-bg: #07070D;   --qf-grid: rgba(5,217,232,0.05);
  --qf-surface: #10101C; --qf-surface-2: #12121F;
  --qf-line: #2A2A44; --qf-track: #24243A; --qf-track-2: #1E1E34;
  --qf-text: #E8E8F2; --qf-text-2: #B4B4CE; --qf-muted: #A3A3C2; --qf-faint: #8A8AAE;
  --qf-primary: #FCEE0A; --qf-on-primary: #07070D;
  --qf-pink: #FF4D85; --qf-pink-surface: #140A18; --qf-pink-line: #6A3350; --qf-pink-text-2: #C9B6CF;
  --qf-cyan: #05D9E8; --qf-cyan-hover: #7FF4FB; --qf-cyan-dim: #10686F;
  --qf-purple: #B98CFF; --qf-danger: #FF5C5C;
}

@theme inline {
  --color-bg: var(--qf-bg);
  --color-surface: var(--qf-surface);
  --color-surface-2: var(--qf-surface-2);
  --color-line: var(--qf-line);
  --color-track: var(--qf-track);
  --color-text: var(--qf-text);
  --color-text-2: var(--qf-text-2);
  --color-muted: var(--qf-muted);
  --color-faint: var(--qf-faint);
  --color-primary: var(--qf-primary);
  --color-on-primary: var(--qf-on-primary);
  --color-pink: var(--qf-pink);
  --color-cyan: var(--qf-cyan);
  --color-cyan-dim: var(--qf-cyan-dim);
  --color-purple: var(--qf-purple);
  --color-danger: var(--qf-danger);
  --font-display: var(--font-chakra), system-ui, sans-serif;
  --font-mono: var(--font-sharetech), ui-monospace, monospace;
  --radius-*: initial;   /* no rounded corners anywhere */
}

@utility cut-xs   { clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); }
@utility cut-sm   { clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)); }
@utility cut-lg   { clip-path: polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px)); }
@utility cut-card { clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%); }
@utility bg-grid  {
  background-image: linear-gradient(var(--qf-grid) 1px, transparent 1px),
                    linear-gradient(90deg, var(--qf-grid) 1px, transparent 1px);
  background-size: 40px 40px;
}
```

Raw `--qf-*` variables sit in `:root` and Tailwind maps to them, so a future theme only adds `:root[data-theme="minimal"] { … }` with no component changes.

### 6.2 Fonts

```ts
// app/layout.tsx
import { Chakra_Petch, Share_Tech_Mono } from "next/font/google";
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-chakra" });
const mono = Share_Tech_Mono({ subsets: ["latin"], weight: "400", variable: "--font-sharetech" });
```

### 6.3 Focus rings on cut shapes

`clip-path` hides normal outlines. For clipped elements use an inset ring:

```css
.cut-focus:focus-visible { outline: 2px solid var(--qf-cyan); outline-offset: -4px; }
```

On solid yellow or cyan buttons, use a `--qf-on-primary` inset ring instead so it stays visible. Elements without a cut use `outline: 2px solid var(--qf-cyan); outline-offset: 2px`.

### 6.4 Lint guard

`apps/web/scripts/check-tokens.ts` (`bun run check:tokens`, part of `just check` and CI) fails on raw colours, primitive vars, arbitrary colours, default palette classes and `rounded-*` anywhere outside `apps/web/styles/`. Only `styles/` may contain colour values.

---

## 7. Review checklist (per screen)

- [ ] Only token colours; no raw hex in components.
- [ ] One primary (yellow) action per screen.
- [ ] Lane colours match: Timed pink, Quick wins cyan, Main yellow, Side purple.
- [ ] No rounded corners; cut sizes match §2.3.
- [ ] Uppercase only on short labels and titles.
- [ ] All strings from `copy/en.ts`; aria-labels plain.
- [ ] Every button at least 44 px high; keyboard reachable; visible focus ring (§6.3).
- [ ] Meters and capacity have a text value next to them and an `aria-label`.
- [ ] Works at 960 px wide (Tauri minimum) and on a phone width for web.
- [ ] `prefers-reduced-motion` removes pulses and animations.

---

## 8. Don'ts

- No gradients on surfaces, no glow or blur effects on text, no glitch animations.
- No new accent colours without adding a token and a contrast check.
- Don't use pink for errors (pink means time-bound); errors use `danger`.
- Don't put game wording in error messages or legal text; those stay plain.

# Household Ledger

*Chalk* is the product's name (the browser tab, from v9.3). The header's desk line and the
copied summary carry the user's own name, set once in **settings**; nothing is personal by
default, so the file can be handed to a colleague as it is.

A single-file call and uplift ledger for a sales desk. Log calls as they happen, track
household £/mo against a monthly target, keep callbacks, and report at month end.

`upliftledger.html` is the whole application. No build step, no server, no install.
Everything is stored in the browser's `localStorage` on the machine you open it on.

> **Also in this repository**, unrelated to the ledger and sharing no code with it:
> - `matchbox.html`, a single-file falling-sand box with a heat model under it.
>   **[MATCHBOX.md](MATCHBOX.md)** carries its design, measured figures and tests.
> - `docs/`, *Grandiose* — a Monopoly-shaped game set in Sam's novel, and the only
>   thing GitHub Pages publishes. **[docs/README.md](docs/README.md)** carries its detail.
> - `docs/column/`, *Grandiose — The Column* — a drafting autobattler in the same
>   novel. **Built, published and playable**, at `/Manopalynx-/column/`;
>   **[docs/column/README.md](docs/column/README.md)** carries its design, its
>   measured figures and its tests.
> - `docs/dusk/`, *A small world at dusk* — a 3D phone shooter on three.js, moved here
>   from a claude.ai artifact and published at `/Manopalynx-/dusk/`.
>   **[docs/dusk/README.md](docs/dusk/README.md)** carries its settled decisions, its
>   queue and its test.
> - `docs/parasite/`, *Parasite* (working title) — cells to space as a parasite, decided
>   with equal say rather than by Sam alone. **A design draft and one throwaway prototype**,
>   the pond, at `/Manopalynx-/parasite/`, deliberately left out of the shared offline cache;
>   `test/parasite.mjs` checks it. **[docs/parasite/README.md](docs/parasite/README.md)**
>   carries the draft, its rules and the prototype's question.
>
> `workingwithsam.md` is the operating document — how Sam works, the standing
> instructions, the defect catalogue — and it maps all of them. `HISTORY.md` carries the
> session sections it used to hold.

## Running it

Open `upliftledger.html` in a browser. That is the entire setup.

Chrome and Edge pool all `file://` pages into one storage origin, so you can move or
rename the file and your data follows it. (Verified in Chromium only — Firefox and
Safari may isolate differently, so check once before relying on it.)

If a red storage banner appears at the top of the page, or a notice at the foot, that
browser is refusing to store data and nothing you log will survive the tab closing.
Use a different browser, or host the file over http.

The six-month chart loads Chart.js from a CDN. Offline it says so and everything else
keeps working.

## Versions

The header shows the version next to the title (`v8.0` onward). The file reaches the desk
by email, not by GitHub Pages, so that label is the only way to confirm the copy open at
work is the latest. It lives once, in `LEDGER_VERSION` at the top of the script; bump it
by 0.1 with every change. `test/interaction.mjs` fails if the header and that line
disagree. Earlier versions, to v7.9, were numbered by hand and are not in the file.

## Backing up

Two exports, and they are not interchangeable:

- **Backup** writes JSON and restores completely. It is the save payload itself, so a
  round trip loses nothing — calls, callback times, attempt counts, note-done flags,
  targets, percentage targets, spotlight items, easy leads, planned shifts, the colours
  chosen (v9.1) and the user's name (v9.3) all survive. A backup from before those versions
  leaves the colours and the name as they are. Verified by `test/interaction.mjs`.
- **Export** writes CSV for reading and for pasting into a tracker. It drops everything
  except the calls themselves.

The break timer (v8.8) is kept apart from both, under its own key, and resets each
morning, so neither Backup nor Export carries it.

Only a Backup clears the backup nudge. The nudge appears after 7 calls since the last
one, or after anything has sat unbacked for 3 days.

## Developer notes

Target browser is **Microsoft Edge** on desktop. That is not incidental — several
behaviours below depend on it being Chromium-based, and on the window being wide enough
for the two-column layout (≥1100px).

Before changing anything, run the tests. This file has a history of defects that read
perfectly well in the source: a quantity silently ignored on save, a duplicate warning
firing on legitimate entries, an export that threw and produced no file, a quota failure
that looked exactly like a successful save. None of those were visible by inspection.
Measure first.

### Known issues

**Toggling a note from the calls list moves the list by ~200px.** The note lives in the
notes card far above, so adding or removing a card there shifts everything below it.
This is *not* a scroll-preservation problem — anchoring to `#listTitle`, anchoring to
`#notesCard`, and removing the scroll handling entirely all measure the same −200px, so
something after that line has the last word. The fix is to stop re-rendering the whole
page from a button in the calls list and update only the note card and the row that
changed. Marked in place in the source.

### What is and is not verified

Covered by the test suite: the data-safety path (backup restores losslessly, damaged
rows cannot crash the export or read as £0.00, failed writes are loud), and the
interaction paths that were moving content mid-tap.

**Covered since v8.3: one figure** — a day's Household and call count, shared by the today
strip and the calls list's day dividers, asserted against a three-day fixture worked by
hand. **Since v9.6, one small month** — seven lines, including S-S (a SIM deal done by
text: a sale and a conversion with no Household value, left out of Avg / call and the
Scam Guard base) — pins the headline, Household %, conversion, Avg / call, the SG rate
and its headroom line, and the summary's lines, to figures worked by hand. **Not covered:
the rest of the arithmetic.** Nothing verifies the "n more needed" wording at scale, the
Broadband and Easy-lead shortfalls, the pace projection, or the CSV totals row; and seven
lines on one day is a fixture, not a month of real entries. Those read as sound, but so did everything in the list above. A wrong figure there does
not crash, jump, or warn — it just quietly reports the wrong thing all month. This is
the most valuable place to spend the next effort: hand-calculate a month of expected
figures and assert the app produces them.

## Tests

```
npm i                          # installs the pinned Playwright — see package.json
node test/interaction.mjs
```

`test/` also holds the suites that are about the repository rather than the ledger.
`test/version.mjs` checks a document against the code it describes — the Column's head
section named a build nine versions old for as long as nobody read both files at once.
`test/offline.mjs` is the one that spans projects: everything published under `docs/`
shares one origin and one service worker, so it asserts that each app still opens with
no signal and that shipping one of them does not delete another's saved files. Run it
after touching `docs/sw.js`, and add a row to its `APPS` when a new app is published.

Playwright is pinned to an exact version on purpose: each release only looks for the
Chromium build it shipped with, so an unpinned install fails every browser suite at
launch with *"Executable doesn't exist"*. `npm i playwright` is the wrong command now.

Each scenario seeds `localStorage`, loads the real page, performs one interaction and
asserts three things together: nothing threw, the entry count held, and the content
under your finger did not move. Displacement is one assertion of three, not the point —
almost every defect this file has had was silent rather than visual.

The viewport is pinned to 1280×800 on purpose. The ledger switches to a two-column
desktop layout at 1100px, and that is not a cosmetic variant (see below), so the width
must be stated rather than inherited from whatever the test runner defaults to.

## Layout note: the `renderKeepingAnchor` call sites

`renderKeepingAnchor()` re-anchors the viewport to a known element after a render, so
content inserted above the fold cannot shift the page under you. **On the desktop
layout its two current call sites do nothing at all.** Do not delete them on that basis.

Measured with native scroll anchoring disabled, inserting a 58px banner into
`#alertRow`:

| layout | `#logCard` top | delta measured | what actually moved |
|---|---|---|---|
| desktop, ≥1100px | 16 → 16 | **0** | `#leftCol`, by 58px |
| narrow, <1100px | −490 → −432 | **58** | everything, by 58px |

Two independent reasons on desktop, either of which alone zeroes the delta:

1. `#logCard` is in grid column 2 while `#alertRow` is in column 1, so a banner growing
   row 1 pushes `#leftCol` down and never touches the log card.
2. `#logCard` is `position: sticky` and pinned, so it reports a constant viewport top
   regardless of what happens around it.

If the layout ever changes so that `#logCard` shares a column with `#alertRow`, or stops
being sticky, those call sites become load-bearing again.

## Scroll handling

There are several idioms in the file for holding scroll position across a render. They
are not equivalent, and one of them is actively harmful:

- `window.scrollTo(0, y)` with an offset captured before the render **defeats the
  browser's own scroll anchoring**, which would otherwise have handled the case
  correctly. This caused a 71px jump on the callback attempt buttons — half a callback
  card, enough that the next tap landed on the wrong customer.
- Doing nothing at all is correct in Chromium and Firefox, which implement scroll
  anchoring, and wrong in Safari, which does not.
- `renderKeepingAnchor()` is correct in every browser, because it measures a real
  element instead of trusting a number.

Prefer anchoring. If you are tempted to delete a scroll call as redundant, check it in a
browser without scroll anchoring first.

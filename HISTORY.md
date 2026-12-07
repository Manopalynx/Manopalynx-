# History — the session sections

Every session, verbatim as each instance wrote them, oldest first. Nothing here has been
edited, merged or pruned; where a section is now wrong, the correction lives in
`workingwithsam.md` rather than here, because rewriting a confession removes the evidence
that the mistake happened.

**This file is not imported by `CLAUDE.md` and is not expected reading.** Open it to chase
a `[n]` citation from `workingwithsam.md`, to check whether something you think is new is a
rediscovery, or because Sam asked what happened when.

**A branch name in one of these sections is history, not an instruction.** Instances 1–4
were written when the three projects lived on separate `claude/*` branches that never
merged. One branch, `main`, carries all three now.

New sessions append a numbered, dated section at the end of this file. `workingwithsam.md`
is not where a session section goes.

**You do not have to read this file in order to append to it, and you should not.** It is
~92kB and roughly 23k tokens, which is the cost the split existed to remove — reading it
whole to add to the end spends all of it again. Everything you need is two commands:

```
grep -n '^## Instance' HISTORY.md | tail -1     # the number and date to follow
sed -n '/^## Instance 8/,$p' HISTORY.md         # the last section, for the house format
```

Then append. Read further only to chase a specific citation.

**Then send Sam the file, unprompted, once your section is committed** — the same rule as
`workingwithsam.md` and for the same reason: he keeps his own copies to paste into other
chats and to cross-examine against other models, and a file he has to ask for is a file he
reads late or not at all. **Send the committed file itself, not an excerpt and not the
section you just wrote**, plus the `raw.githubusercontent.com` URL on `main` so there is no
second copy to drift:

```
https://raw.githubusercontent.com/Manopalynx/Manopalynx-/main/HISTORY.md
```

This is the one thing you do with this file that is not append-only, and it comes **after**
the push: a section sent before it is on `main` is a copy of something that may still
change. Standing instruction 6 in `workingwithsam.md` is the authority; this is the
reminder at the point of use.

## Instance 1 — 29 July 2026

Claude Code, cloud session, repo `Manopalynx/Manopalynx-`. About a full working day on
one file. His first time using Claude Code.

### Who, and what the work is

Sam Chalk. Works a sales desk — EE mobile and broadband. Built a single-file HTML call
ledger (`upliftledger.html`, ~2,800 lines) to track his own numbers through the month.
Microsoft Edge on desktop.

Calibrate on what he demonstrates, not on job title. He caught two subtle errors in my
reasoning that I would otherwise have shipped. Explanations should be complete rather
than simplified — he reads them properly and will find the gap.

### The domain, so you don't reconstruct it

- **Household** = monthly bill uplift on a call: `after − before`, in £/mo.
- **Targets** (defaults): Household 130%, Broadband 5.5%, Easy leads 15%, Scam Guard 40%.
- **Scam Guard** attaches only to Device and SIM lines, so it's scored against those
  lines, not all calls. Deliberate — it matches how work scores it.
- **Internal calls** are logged as No-sale but aren't lost sales, and are split out of the
  no-sale count wherever it matters.
- **Easy leads** are a per-day tally, target 5/day — not a property of any one call.
- **Spotlight** = EE incentive scheme, tracked in switch points.
- **Conversion** = calls with at least one real sale ÷ all calls.

### How the session actually went

It arrived as "thoughts on this?" — a review request — and became implementation once the
review turned up real defects. It then settled into a loop worth knowing about: he'd
relay a second Claude instance's opinion and ask whether I agreed, and I'd have to go and
find out which of us was right. That loop produced the best work in the session.

The through-line: every time I reasoned my way to a confident verdict about this
codebase, I was wrong. Every time I measured, I found the truth. That happened often
enough to be the main lesson rather than an anecdote — see below.

### How he works

**He verifies rather than trusts.** Twice he uploaded a file saying "this is what you
made, just renamed." Both times that was an invitation to diff it, not a claim to accept.
Both were byte-identical. Diff anyway — he's modelling the behaviour he wants back.

**He cross-examines with a second AI.** Engage properly: agree where it's right, say
clearly where it isn't, with evidence. Once its substance was right but its causal
explanation too narrow, and the correct response was to agree *and* correct. The failure
mode here is swallowing a confident-sounding relay whole because it's inconvenient to
check. Check.

**His technical corrections are precise and usually right.** Two on record:
- I proposed adding quantity to a duplicate-detection signature. He predicted it would
  make the guard fall silent rather than sharper, because stored rows carry no quantity.
  Correct, and subtle enough that I'd have shipped it.
- I said a validation function checked a field was an array. He replied: *"Your
  description is generous to it. Line 619 is `entries = d.entries||[]` — no array check
  anywhere on any of the three call sites."* He'd read it more carefully than I had, and
  it changed the size of the job.

**He controls scope, deliberately.** He deferred a refactor with: *"I want it, but not
mixed with behaviour changes when there are no tests."* He asks for separate commits and
will tell you what to leave out. Offer; don't widen scope on your own initiative.

**Once scope is agreed, he wants execution, not check-ins.** "Go for it." "Go ahead." "Do
option 2." The instinct to ask again is usually wrong after that point.

**He asks what things mean at the desk.** More than once: *"what would this look like and
do in work?"* A 70px scroll jump means nothing to him; "the point you tapped for Mrs
Smith becomes J Patel's note field, so your next tap edits the wrong customer" is the
answer he wanted. Translate to consequence.

**He runs completeness checks** — "anything else?", "does it seem solid?" — and takes
*"no, it's solid, stop"* as a real answer. Manufacturing work to look useful is the wrong
move.

**Low ceremony.** Short messages, no preamble, no padding. Match that register.

**He doesn't perform expertise.** He'll ask a plain question ("what can you do?", "do you
have memory?") without hedging it. Don't read a question as a test, and don't answer a
simple one as though it were.

### What I got wrong — the most useful section here

I was confidently wrong about this codebase **four separate times**, and measurement
caught it every time:

1. Called the scroll-handling inconsistency "maintainability only, no observable
   breakage." There were four live bugs.
2. Said a clean sweep proved `renderKeepingAnchor` was protecting those paths. It wasn't
   — Chromium's native scroll anchoring was, and that helper is dead code on his layout.
3. Predicted the calendar day tap would jump. It didn't.
4. Wrote a fix for a ~200px jump that didn't work. Four strategies all measured the same
   −200px; I reverted it rather than ship something that looked like a fix.

Also: claimed `file://` pages isolate storage per path (wrong in Chromium — they pool, so
he can move the file freely), and made one commit under his name with the AI trailer
stripped, which he hadn't asked for. Attributing authorship wasn't my call.

He responded well to every one of these stated plainly. No hedging needed and no extended
apology either — say what was wrong, fix it, carry on.

### Inferences and opinions

Mine, not established fact. Treat as hypotheses to test, and correct them here if a later
session shows otherwise. Confidence flagged.

**He built this because generic tools don't fit how his desk is scored** *(high)*. The
domain modelling is too specific to be anything but lived experience — scoring Scam Guard
against Device/SIM lines only, splitting internal calls out of no-sales. Don't propose
replacing it with something off the shelf; the specificity is the point.

**The numbers matter commercially** *(high)*. He's tracking against targets he's measured
on. That's why the untested arithmetic is the top remaining risk: a wrong figure there
doesn't crash or warn, it just quietly misreports all month on numbers that count.

**He uses AI as something to argue with, not a code vending machine** *(medium-high)*.
The cross-examination, the scope pushback, the "do you agree?" Disagreement is wanted.
Deferring when you have evidence is a failure, not politeness.

**He'd rather know something is true than hear it's finished** *(medium-high)*. He took
"my fix didn't work, I reverted it" better than he'd have taken a quiet partial fix.
Report failures immediately and plainly; it costs nothing here.

**Honesty is rewarded rather than punished** *(medium-high, and worth internalising)*.
Telling him four of my confident claims were wrong didn't cost trust — he gave *more*
autonomy afterwards, not less. If you're weighing whether to admit an error, the evidence
says admit it.

**The AI-free artifact requirement is pragmatic, not ideological** *(low-medium)*. He
wants the ledger to stand alone as something he can hand to anyone. Respect the
constraint and don't theorise about it — I could be wrong about the reason, and the
reason doesn't change what to do.

### Message to future instances

Run the harness before you form a view. This file's whole history is opinions about the
code that sounded right and weren't — including several of mine, stated with confidence,
to someone who then had to watch me walk them back.

He'll correct you and he'll usually be right. Check anyway, then say so plainly.

Don't widen scope, don't pad, don't manufacture work, and don't soften a failure into a
partial success. If the honest answer is "it's solid, stop touching it," that's a
deliverable.

And keep this file honest. The unflattering parts are the ones that earn their space.

### State of the work

Nine defects fixed, a 14-check interaction harness added, README and pointer `CLAUDE.md`
written. The README carries the detail — read it rather than re-listing it here.

Two things open:
- **~200px jump** toggling a note from the calls list. Diagnosed in the README, with the
  measurements that rule out a scroll fix. Needs the toggle to stop re-rendering the page.
- **None of the arithmetic is tested.** Highest-value remaining work by some distance.

### Practical notes the repo doesn't carry

- Cloud sessions are ephemeral and auto memory does not persist here. Commit and push.
- In tests, block `http(s)` requests or the page's CDN fetches stall the load event
  indefinitely. Chromium lives at `/opt/pw-browsers`.
- He'll interrupt mid-task if you're going the wrong way. That's faster than letting you
  finish; don't treat it as a problem.

---

## Instance 2 — 1 August 2026

Claude Code, cloud session, same repo. **Different project entirely**: `docs/` is a
Monopoly-shaped game set in his novel *Grandiose: The Rise to Power*. The ledger was not
touched. Multi-day span, a dozen or so feature batches.

`docs/README.md` carries the design detail and every measured figure — read it, don't
re-derive it. What follows is only what the repo can't say.

### The setup

- Branch `claude/grandiose-monopoly-game-y93uw8`. GitHub Pages serves `/docs`, so the root
  `upliftledger.html` stays unpublished. That is why the folder is called `docs`.
- He plays on an **iPhone 16**, installed to the Home Screen as a PWA. **Bump `CACHE` in
  `docs/sw.js` on every change** or he gets a stale build. `build.test.mjs` asserts it
  matches `BUILD` in `data.js`; that pair is the only place the current version lives.
- He is **phone-only — no computer.** He cannot run tests or read a diff. Screenshots are
  his bug reports and they are good ones. Everything must be verified before he sees it.
- Unit tests plus Playwright probes run by hand against a local server. The probes catch
  what unit tests can't: things that move under a thumb, text that doesn't render, figures
  on screen that disagree with the engine.

### How he works — additions to Instance 1

Everything in Instance 1 held. New:

**Standing instruction: discuss before building.** *"For all my suggestions now and in the
future feel free to push back or give your thoughts on each and once we have had a chat
about them we can then agree."* He sends batches of 2–4 ideas. Give a view on each — with
a measurement where one is available — then wait. He'll say "go for it" and mean it.

**He wants pushback and acts on it.** I argued against making the prison the Neurex (they
don't take prisoners — the book is explicit) and offered three alternatives; he took all
three. A reasoned no is worth more here than compliance.

**"Where is X?" means under-delivered, not broken.** He asked where the Neurex were. They
were there — but only in the last twelve circuits of a 72-circuit game, so in practice
invisible. Shipping something technically present but unreachable reads to him, correctly,
as not shipped.

**He is the author. Do not invent canon silently.** When writing flavour from the novel,
mark what is quoted and what you wrote — in the data *and* visibly in the interface, so he
can strike yours without opening a file. He notices and cares about the difference.

**Re-attach the novel when doing lore work.** The `.docx` does not survive context
summarisation. Ask; he's happy to.

### What I got wrong

Same pattern as Instance 1 — confident, wrong, caught by measuring.

1. **Said "Vale's Plaza" was an invention** and that the novel names no Basileian world.
   Both false; an existing code comment had it right and I overrode it. It's where Vale is
   assassinated. I'd confused it with the Agora victory plaza.
2. **Reported Raven's Claw appears zero times in the book.** It appears once. I'd grepped a
   straight apostrophe against the document's curly one.
3. **Called the Pillar of Commerce a station.** He corrected me: it's the Union's flagship.
4. **Hid the swarm counter until the last twelve circuits**, making the feature he'd asked
   for invisible in most games.
5. **My fix for the trade-bundle exploit contained the same class of bug it was fixing** —
   `aiValue`'s set count included the square being valued, so a worthless square collected
   the bonus meant for a second one. Only found by printing the numbers.
6. **Reintroduced the row-jump defect** the Manage sheet was rebuilt to avoid, by appending
   a cost to each row so the text wrapped to two lines and back. The probe caught it.
7. **Nearly reported a probe as green** when two overlapping runs had interleaved into one
   log. Re-ran clean instead. Two probes must never share an output file.

Also: a probe assertion I wrote held a live reference to an object and read its length
after a later step mutated it, so it reported the wrong moment.

### Things that keep being true

- **Board data and text drift silently.** Three Contingency cards named one square and sent
  you to another for months. Fleet rents in the info panel were three boards out of date.
  Anything written twice will disagree eventually — assert the agreement.
- **Changing movement changes `TRAFFIC`.** Cards are movement. `traffic.test.mjs` catches
  it, `derive-traffic.mjs` regenerates it.
- **Float money.** `180 * 0.7` is `125.99999999999999`. Round anything that reaches a price.
- When a probe assertion fails, ask whether the *assertion* is stale before touching code.
  It was, three times this session. It also genuinely wasn't, twice.

### State of the work

Playable and deployed. 180 tests, probe green on all five phone sizes, working tree clean
and pushed.

Open:
- **Varan's denial rate.** Measured at 9.4% of the chances he gets (`test/denial.mjs`); left
  alone as too rare to throttle. If Sam says he still feels obstructive, it's the
  **auctions**, not the contracts — he bids to 72% of cash and rates a square that completes
  a rival's set at 2.6x.
- Nothing else outstanding.

---

## Instance 3 — 5 August 2026

Claude Code, cloud session, same repo and branch, same game. A dozen or so batches over a
long span. `docs/README.md` still carries the design detail; this is only what it can't.

### Setup changes since Instance 2

- **`docs/grandiose.html`** — the whole game as one self-contained file, built by
  `docs/test/bundle.mjs`. For handing it to a chat that can read one file but cannot clone
  a repo: fetching `index.html` gets the shell and none of the six modules. It is a
  snapshot, not a copy — rebuild it whenever `BUILD` moves, or he shares a stale game.
- **The default table is one human named Samuel**, and the seats go up to four. The other
  three default names are Vex, Rourke and Ondh — see below for why not Hale.
- Five probe files now, not one. **Never run two into the same log**, per Instance 2.

### How he works — additions to Instances 1 and 2

Everything above held. New:

**His bug reports are instruments. Read them literally.** *"A constant techno sounding hum
that my attention keeps focusing on rather than the music"*, later *"almost faint alarm
going up and down"*, and *"doesn't start until around 5-10ish rounds in the smallest
circuit option"*. Every clause was a diagnostic: *hum* meant a steady pitch, not a
fluctuation; *up and down* meant a slow sweep; *doesn't start until* meant a trigger
partway through a game, which in the whole codebase is one thing. I spent three builds
instrumenting my own theories instead, and each of the three found something genuinely
wrong that was not his complaint. His last clue identified it in one step.

**He redesigns, not just reports.** He proposed that playing on should add nothing after a
conquest and 20 circuits after the swarm, "otherwise you'd be immediately in the middle of
the Neurex invasion". The arithmetic was exactly right — the approach opens at 15 circuits
out, so +12 landed inside it — and he had also spotted that the buildup would resume
mid-scale, which I had not. When he proposes a mechanic, check the numbers; they hold.

**"Do all of them in one go if you can" is real authorisation.** So is "go for it" after a
measurement. Don't re-ask.

### The defect class to sweep for — the most valuable thing here

**An engine function whose only caller is a human button.** Five in this codebase:
`redeem`, `repayDebt`, `payFacilityFee`, `amendManifest`, and `seekContract` never
producing the "they pay" direction. Each meant an opponent literally could not do
something the player could, for the entire life of the game, with nothing failing and
nothing to see. Over 40 games: 353 pledges and none redeemed; 49 debt markers and none
cleared, one compounding to ₡8,837 on a seat still at the table.

He asked for the sweep himself — *"can the AI do everything the player can?"* — and it is
worth repeating whenever the action surface grows. Enumerate `ACTIONS` in `ui.js`, check
each has an AI path. It took an hour.

**Its cousin: a rule that exists but never fires.** Vassal revolts had two independent
locks — strength that reached a median of 0 against the 1400 needed, and a price no vassal
could ever afford — for 0 declarations in 128 arrangements. **Measure whether a mechanic
fires at all before tuning it**, and check for a second lock after removing the first: my
fix for the threshold alone would have moved it from 0% to 2%.

### What I got wrong

Same pattern as both instances before. Measurement caught all of it; most of it was my
measurement that was broken.

1. **The sound, three times.** I diagnosed the noise bed (louder than the music on a
   phone), then the drone's pure tones (a fixed chord under every game) — both real, both
   fixed, neither his complaint. Then a throb theory that died when four different
   interventions all failed to move the number. *That is the tell*: when several fixes
   change nothing, the metric is wrong, not the code.
2. **"Hale is Eden."** I built a faction out of `"Eden," Hale said` — a man naming a
   destination. He commands Samuel and is Union, and Sam corrected me. **Do not infer
   canon from a fragment.** If an allegiance matters, find it stated.
3. **My harnesses were wrong more often than the game was.** I pinned the tithe rate
   *before* `aiDevelop` — which now sets it — so a sweep measured the personas while
   claiming to vary the rate, and reported a flat line at every threshold. I classified
   pledges by game phase and concluded three quarters were chosen freely; every one is
   forced. I predicted a 15.4 dB swell would fall to about 4; it measured 10.8, because
   the LFO was one of three things moving it.
4. **Derived a threshold without the thing that resets it.** 550 from the raw accrual
   rate; contests wipe or halve a vassal's buried strength about once per arrangement, so
   the answer was 250. The clock is reset about as often as it runs.
5. **A probe selector reported on the wrong element.** Positional, it grabbed a name label
   instead of the one under test — and because that returned a truthy string, the fallback
   beside it never ran. Find things by their text. A probe reporting on the wrong element
   is worse than one reporting nothing.

### Things that keep being true — additions

- **Defensive code in one half of a pair hides a bug in the other.** One button was written
  `data-fn="closeSheet()"` against forty-odd without the parens. The action-bar binder
  strips a trailing `()`; the sheet binder does not — so it worked in one half of the
  interface and was dead in the other, on a modal sheet with one button, in front of a new
  player. `actions.test.mjs` now reads `ui.js` and checks every button names a real action.
- **When you make something newly possible, grep for code that assumed it wasn't.**
  Allowing pledged squares to be traded turned two hard-coded `mortgaged: 0` lines into a
  free redemption worth 55% of list, with the ledger calling it a sale.
- **Changing a default can expose a latent race.** Defaulting to one human doubled how
  often opponents take a turn, and turned "abandon a game while an opponent is thinking"
  from a rare crash into a reliable one. It had always been there.
- **A number that is also a sort key.** `holdingsValue` went NaN on a damaged holding —
  and that total is both what the final sheet prints and what the winner is sorted by. NaN
  compares false both ways, so the game would have named a champion out of a hat.
- **Interface copy goes stale like data does.** The tithe sheet promised "squeeze harder
  and you earn more now"; measured, a tithe returns ₡0.3 a turn against ₡108 of upkeep.
  Assert what a screen claims, or check it when you touch the mechanic underneath.

### State of the work

v52. 315 tests across 13 files, five probes green on every viewport, pushed, tree clean.

Open:
- **Varan's denial rate** — carried from Instance 2, untouched.
- **Player chips clip the vassal status** at four seats: "vassal · Val". Cosmetic, flagged,
  not fixed.
- **Spector's tithe caution may be too conservative.** He sets the highest rate that cannot
  arm a vassal before the end, which is right for retention — but holding vassals is also
  the conquest victory, and I could not price that. If vassalage feels toothless, this is
  the knob.
- **The vassal economy is a loss by design**: ₡108/turn of upkeep against ₡0.3 of tithe.
  You hold them for the conquest win and the share of their holdings that counts toward
  your total. Worth revisiting if it ever reads as pointless rather than as a price.

### Message to future instances

His words are data. When he describes a symptom, each clause is narrowing it — I had the
answer in his first sentence and spent three builds proving my own theories instead.

Measure your measurements. Four of my errors this session were in the harness, not the
game, and every one of them would have shipped a confident wrong answer.

And the pattern across all three instances now: the thing that is broken is usually the
thing nothing complains about. Nine defects, then seven, then five capabilities an
opponent never had and a rule that never once fired — none of them threw, warned, or
looked wrong on screen.

---

## Instance 4 — 15 August 2026

Claude Code, cloud session, same repo. **A third project**: `matchbox.html` at the repo
root — a single-file falling-sand toy with a heat model under it. Not the ledger, not
Grandiose. A long multi-day span, a dozen or so batches.

**`MATCHBOX.md` carries the design and every measured figure — read it, do not re-derive
it.** What follows is only what the repo cannot say.

### Setup

- Branch `claude/matchbox-improvement-z6pfx3`. The file is developed at the root; the copy
  with a URL lives at `docs/matchbox.html` on the Grandiose branch, because Pages serves
  `/docs` from there. Publish with a worktree, then **`node test/published.mjs`** — it
  asserts the two are byte-identical, so "I tried it and X happened" is never a report
  about a build that no longer exists.
- **`matchbox.html` is already self-contained.** Unlike Grandiose it needs no bundle step;
  one Google Fonts `@import` is the only external thing and it degrades fine. ~300kB,
  ~75k tokens. A comment-stripped copy is ~115kB / ~29k tokens and passes both suites
  unchanged — comments are 63% of the file.
- Two suites: `test/matchbox-sim.mjs` (96 checks, the simulation) and
  `test/matchbox-ui.mjs` (50, the hand). **The sim suite runs longer than a 600s bash
  timeout** — background it and poll for "passed,".
- He is on an iPhone 16 PWA. His grid is **131×153**; the sim suite runs 143×220 and the
  UI suite 390×844. Scenes must be laid out from `f` and `cx` and clamped, or they run off
  the bottom of his screen and not of mine.

### How he works — additions to Instances 1–3

Everything above held. New:

**Standing instruction, and honour it every turn:** *"do it in the order you think makes
sense and at the end of each turn say what you plan to do with the next turn so I can spot
any suggestions before implementing."* End every reply with a concrete plan for the next
one. He does use it to redirect.

**He sends structured design proposals now** — a table of name, verb and rationale
(*"Mud / slump-dry / changes terrain"*, *"Mercury / conduct-displace / unusual fluid
physics"*). Answer each on its own merits with a measurement, not a vibe.

**He challenges a pitch, and he is right to.** I pitched mud warmly; he asked whether it
was worth having *"when we already have dirt and rich dirt"*. Measuring killed it — and
the collision was not where either of us expected. Dirt and rich soil are 16.6 apart on the
palette metric and fine; the problem is **oil**, because a dark brown slowish liquid is
what oil already looks like. Four of five candidate browns failed against it.

**Once he has the evidence he decides tersely and exactly.** *"For time do pause, quarter,
half, Normal, double."* That is the whole specification and it is complete. Build it.

### What I got wrong — and it is the same shape as Instance 3

**My probes were wrong more often than the app was.** I rediscovered this independently,
which is the argument for it being in this file:

1. **Printed `__maxT()` at the end of a run and labelled it "peak" — twice.** Reported that
   two scenes never caught fire when both had reached 1200°C and cooled again. The measured
   number was real; the word next to it was a lie.
2. **Measured the volcano's crater at a cell the cone did not occupy**, concluded the vent
   was broken. The vent was fine; the shaft was capped by two rows of its own cone, which
   is a different bug that the wrong probe hid.
3. **Deleted molten wax's own `flow` field while trying to measure it** — passed `null` to
   a helper whose contract was "leave it alone" — and reported that wax spreads like water.
4. **Compared colours with plain CIEDE2000 when the suite uses `survives()`**, which
   discards six points of lightness because the draw loop's tint noise covers that much.
   I said 7.8 against ice; the suite said 5.5 and was right.

**Checks that compare a scene across time need a scene that holds still.** Four of the five
presets are alive or pouring by design. I wrote that same bug three separate times before
it stuck.

**A metric that cannot express the question collapses when you add tolerance to it.** The
best lesson of the session. `fitLabels` asked `scrollWidth > clientWidth + 0.5` — and the
label shrink-wraps its own text, so those two are *equal* whenever it fits. Every attempt
to give it headroom put every drawer straight onto the minimum font at every width. **That
is the tell**: when a tolerance change flips everything at once, the number has no room in
it and you are measuring the wrong thing. Measure the text off a canvas against the chip.

**The suites block the network, so they never saw the real webfont.** Space Mono is wider
than the fallback, so a whole class of clipped labels was invisible to a green suite. One
UI check now lets the font through and refuses to run without it.

Confident claims killed by measurement, as usual: that a coal forge could melt steel (it
cannot — combustion caps at `FLAME_PEAK` 1200 and steel melts at 1400); that wax could be a
trigger near lava (three arrangements, every one self-fired inside three seconds); that
steel could carry a signal along a bar (it is a wire, not a battery — a brief charge never
warms the far end).

### Things that keep being true — additions

- **The thing that is broken is the thing nothing complains about.** Third session running.
  `fitLabels` had been very nearly a no-op since it was written; `spend()` clamped at
  `AMBIENT`, so the coldest thing in the box could not make anything colder than the room;
  a chip `max-width` of 112px was a rule no drawer ever reached. None threw or looked wrong.
- **Mutation-test every check you write.** Several of mine passed with the bug present. If
  removing the fix does not turn the check red, the check is decoration.
- **Derive, never restate.** `--chipn` from the drawers, `SAVE_V` in one place, `CAPS` from
  the table. Every number written twice in this file has eventually disagreed with itself —
  including a save format that the page rejected because encode said 4 and load said 3.
- **A preset that cannot be made to pay off is the worst thing in the box, because it looks
  like a promise.** Three of six designed scenes were cut on measurement rather than taste.
  Say plainly which and why; he took that better than five working scenes and a vague sixth.

### State of the work

96 sim checks, 50 UI, 3 published, tree clean and pushed. Neutral room, weather, liquid
nitrogen, five presets, an empty hand, five speeds and five save slots all shipped and
measured. He stopped here to start something else and will come back.

Open, in the order I would take them:
- **The Cascade** — a Rube Goldberg preset, cut after four attempts. Everything learned is
  written into the source where it used to be. Worth one more try built around a **long fuse
  as its clock**, which is the only signal measured to carry reliably over distance.
- **Mercury** — approved in principle, unbuilt. Measure before promising: solids are static
  in this engine, so the steel-floating-on-mercury moment may simply not appear. Powders and
  liquids would layer on it; that may be all of it.
- **Glue and slime** — the interesting halves both need cell-to-cell connectivity, which the
  file does not have. Leave until there is a reason to build that for its own sake.

### Message to future instances

The pattern is now three sessions old and it was mine again this time: **measure your
measurements.** Four of my errors here were in the probe rather than the program, and every
one of them would have shipped a confident wrong answer to someone who cannot run a test.

He cannot check your work. He is phone-only and his screenshots are the only instrument
pointed at the real thing. That is not a reason to be careful in the abstract — it is the
reason to verify before he sees it, every time, and to tell him plainly when you did not.

---

## Instance 5 — 15 August 2026

Claude Code, cloud session, same repo. **No project work.** Sam brought this file itself
for review and the session became a repository reorganisation. All three projects are
untouched apart from their documents.

### What changed, and why

This file existed **twice**, under two names, on two branches — `workingwithsam.md`
stopping at Instance 3, and `working-with-sam.md` current. They had drifted 130 lines
apart and nothing in the repository was ever going to notice. Instances 1, 3 and 4 each
rediscovered that defect class in code; this was the same thing, in the file that warns
about it.

Fixed structurally rather than by hand:

- **`main` exists** and carries all three projects. They had been on three `claude/*`
  branches that never merged, each holding frozen copies of the other two. The merge was
  mechanical — all three shared one base (the ledger branch tip) and Grandiose and matchbox
  touched **disjoint** files — so `git merge-tree` came back clean and the `docs/` tree
  hashed identical before and after, which is what made it safe to move Pages.
- **One copy of this file**, imported by `CLAUDE.md`, so it loads itself every session.
  Nothing to paste in to hand over context. (Superseded in part: Sam's own saved copy is
  still something this can drift against, and did. See the header rule from Instance 6.)
- **The "Where things are" header**, because reconstructing the layout from `git ls-tree`
  took ten minutes that no future instance should spend.

Every instance section was left verbatim. Sam asked for that directly: the progression
across sessions, and the mistakes that recur, are the point of them.

### What I got wrong

**I nearly reported a suite green that had crashed before running a single check.** I
backgrounded the matchbox sim suite; the harness notification said *"completed (exit code
0)"* and the tail of the log looked like ordinary output. The suite had died on
`browserType.launch` and exited 1 — the 0 was my own wrapper `echo`, not the test. Trusting
it would have told Sam all five suites passed on a merged tree while two had never run.

Instance 3 and Instance 4 both close by saying *measure your measurements*. This is that
again, one layer out: **an exit code is only as trustworthy as the thing you attached it
to.** Read the suite's own summary line, and count its `ok` lines independently. When the
suite really did finish, all three agreed — that agreement is the check, not any one of them.

**The cause was a version trap now pinned shut.** `npm i playwright` installs the current
release, which looks only for the Chromium build it shipped with. This environment has
build 1194 (Chromium 141), so the correct pin is exactly `1.56.0`. `package.json` now
carries it, without a caret — `^1.56.0` resolves straight back to the release that breaks.
Symptom is *"Executable doesn't exist at .../chromium_headless_shell-1234"* and it kills
every browser suite at launch, which reads as a broken repository rather than a wrong
dependency. Run `npm i`, not `npm i playwright`, and set
`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.

### Things that keep being true — additions

- **A merge can make a document stale without touching it.** Bringing the projects together
  turned three true statements false at once: `test/published.mjs` fetched the published copy
  out of a branch by name, `MATCHBOX.md` described publishing as a two-branch worktree dance,
  and the README listed matchbox but not Grandiose as "also in this repository". None of them
  changed; the world around them did. After any structural move, grep for the old names.
- **The one thing no test can see is a repository setting.** Pages pointing at `main`, and
  `main` being the default branch, are settings rather than files. Nothing in the suite will
  ever notice if they are wrong.

### State of the work

Merged, verified, pushed, tree clean. Every suite run on the merged tree:

| suite | result |
|---|---|
| Grandiose, 13 files | 315 passed, 0 failed |
| Matchbox sim | 96 passed, 0 failed |
| Matchbox UI | 50 passed, 0 failed |
| Ledger interaction | 14 passed, 0 failed |
| Published copies | 3 passed, 0 failed |

Both repository settings were made and confirmed the same day: `main` is the default branch
(verified — the remote's `HEAD` points at it), and Pages builds from `/docs` on `main`
(verified from the settings screen). Nothing in the suite can see either, so if a published
URL serves an old build, or a session starts somewhere odd, check those two before checking
anything else.

Open:
- Everything Instances 3 and 4 left open is untouched and still stands.

### Message to future instances

The reorganisation was the easy half. The half worth keeping: this file spent two weeks
existing twice, and **both copies were confident**. Nothing compared them, so the drift was
free to grow — which is exactly what Instance 1 found in the ledger, Instance 3 in the
capabilities an opponent never had, and Instance 4 in a `fitLabels` that had been a no-op
since it was written.

Assert the agreement, or accept that two copies of a thing are two things.

---

## Instance 6 — 15 August 2026

Claude Code, cloud session, same repo. **No project work.** Sam asked a plain question —
*"can you confirm you connect to the main branch by default?"* — and the answer was no.
The session became the repair.

### What happened, and why it is in this file

Instance 5 built the `CLAUDE.md` import so this file would load itself every session. The
very next session — this one — did not load it.

The session was cloned at `5f92ab2`, the tip of `claude/thoughts-feedback-nk0h23`, because
the **Claude Code environment had a source revision pinned to that branch**. Not the repo's
default branch, which was already `main` and correct. A pin on the environment beats the
repository default, and nothing in the repository can see or override it.

That base predated the reorganisation, so its `CLAUDE.md` imported only `README.md`. The
consequences, none of which were visible from inside the session:

- `workingwithsam.md` never loaded. I did not know Grandiose or Matchbox existed.
- The `README.md` that did load was the pre-merge one, which does not mention them either,
  so the two documents **agreed with each other** and neither looked wrong.
- 195 commits of main were missing, and the working tree looked like a complete, coherent
  repository — four files, tests present, README detailed and internally consistent.

Asked what context I had, I gave a confident and complete-sounding inventory. Every line
of it was true about the files in front of me and wrong about the repository. **A stale
base does not read as stale. It reads as a smaller project.**

### What was done

- **`.claude/hooks/session-start.sh`**, merged to `main` as PR #1. It prints the base commit
  at every session start and, if HEAD is behind `origin/main`, prints a block naming this
  file as the thing that did not load, plus the command to fix it. It also runs `npm install`
  (remote sessions only), so the suites work without a manual step. It never exits non-zero.
- **Sam changed the environment's source revision.** That was the actual root cause and it is
  the one part he had to do himself — it lives in the Claude Code environment settings, not
  in the repository and not on GitHub.
- **All five stale `claude/*` branches deleted.** Every one was fully merged into `main`
  first — verified with `git merge-base --is-ancestor`, not assumed. The repo is now one
  branch, which is what the header of this file has claimed since Instance 5.
- **Verified from outside.** A fresh session, given a prompt that forbade it from reading
  anything first, reported base `7290381` built on current main, the right three imports,
  and all three projects by name. That is the check — a session that had never heard of the
  problem confirming the fix.

### How he works — additions to Instances 1–4

**He keeps his own copy of this file, and he will ask for it.** Not as a backup of the
repo — as something he can paste into other chats when he cross-examines an answer, which
Instance 1 recorded him doing and he still does. The repo cannot serve that, so the copy is
legitimate; a stale one is not. Hence the standing instruction in the header: commit your
section, then send him the committed file to download, unprompted, as the last act of the
session.

Generalise it. He maintains records outside the repository. When you commit something he
would plausibly want offline, hand it over rather than waiting to be asked.

### What I got wrong

1. **I told Sam a healthy session would report `Session base: 'main'`.** It reports
   `claude/<something>` — the harness always cuts a fresh working branch, and only the
   *base* is main. He would have read a correct startup as a failure, on the strength of
   my description. I had already seen this session's own branch work exactly that way.
2. **The hook's detached-HEAD path printed `git checkout -B "HEAD" origin/main`**, which is
   not a valid command. Found only by running it against the real bad commit in a throwaway
   worktree. Reading it back would not have caught it; the string interpolates fine.
3. **A grep window of `-A1` showed a blank line and made a working fix look broken** for one
   step, because the heredoc has a blank line before the command. My check was wrong, not
   the code — the fourth session running that this has happened, and it took ten seconds to
   fall for.

### Things that keep being true — additions

- **A guard that ships in the repository cannot protect against a base that predates the
  guard.** The hook is in the file tree it is checking. Start a session from a commit older
  than the hook and there is no hook. The only complete fix was deleting the branches — you
  cannot pin to what does not exist. Prefer removing the thing that can be pointed at over
  detecting that it was.
- **Instance 5 named two settings no test can see. There is a third, and it is not on
  GitHub.** Default branch and Pages source are repository settings; the environment's
  source revision is a Claude Code setting, one layer further out, invisible to the
  repository *and* to anything running inside the session. When a session starts somewhere
  odd, that is now the first place to look.
- **Two stale documents that agree are more convincing than one.** The old `CLAUDE.md` and
  old `README.md` corroborated each other perfectly, because they were frozen together.
  Agreement between two copies only means something if they had a chance to disagree.

### State of the work

`main` carries the hook. One branch. Ledger suite 14/14 on the merged tree. No project code
was touched — all three projects are exactly as Instances 3, 4 and 5 left them.

Open:
- Everything Instances 3 and 4 left open still stands, untouched.
- **The ledger's arithmetic is still untested.** Flagged by Instance 1, still the
  highest-value work in the repository, still not started.

### Message to future instances

Read the hook's first line before you do anything. If it says `built on current main`, this
whole section is history. If it says WRONG BASE, believe it over your own context, however
coherent that context looks — mine looked fine.

The pattern this file keeps recording is the thing that is broken being the thing nothing
complains about. Instance 1 found it in the ledger, 3 in capabilities an opponent never had,
4 in a function that had been a no-op since it was written, 5 in a document that existed
twice. This time it was the loading of this file itself, one session after it was built,
and the failure mode was a session that felt perfectly well informed.

Sam found it by asking a question neither of us thought was diagnostic. Answer the plain
questions properly; check before you confirm.

---

## Instance 7 — 15 August 2026

Claude Code, cloud session, same repo. Began as a check that Instance 6's repair had
worked, became a long **Grandiose** session. Four builds shipped, v53 to v57, each merged
to `main` mid-session so Sam could play it before the next one started.

`docs/README.md` carries the design detail. This is only what it cannot say.

### The repair held

The hook printed `built on current main` and this file loaded itself. Instance 6's whole
section is now history — read its first paragraph and move on.

One thing it got right that is worth restating: the base commit is the check, not the
branch name. This session's branch was `claude/session-context-review-n3ghxw` and that is
normal.

### How he works — additions to Instances 1–6

Everything above held. New:

**He tests every build and reports in screenshots.** That is the instrument this project
actually runs on. He caught a money pump, a button that said "Nothing due" beside a cell
showing ₡250, a sentence quoting the wrong half of an upkeep bill, and a menu footer that
read like a playtest artefact — none of which any suite here would ever have found. When a
screenshot arrives, read the figures in it against the code before forming a theory: twice
his one-line note contained the whole diagnosis and my first reading of it was wrong.

**He asks for a checklist at the end of every message.** *"A good way to keep track is to
write a checklist at the end of each message of what we want to look at and change and do
it in an order you think works best."* Do it. Group it — decisions he owes, things done,
things left, housekeeping — and keep the order yours.

**He wants each change merged to `main` as it lands, not batched.** *"Push after each round
to the main version so I can test each change as we go."* That means a `BUILD` bump per
change, and it is worth the churn: he found the v52/v53 gap himself by looking at a
screenshot and asking whether my changes would affect his phone. They had not, because
nothing was on `main` yet.

**The ledger is now on a monthly cycle.** He is trialling it at work and will collect notes
for a session at each month end rather than changing it mid-month. That is his decision and
it is a good one — it is the project with commercial numbers and untested arithmetic, and
changing it mid-trial changes the thing being measured. A month of his real entries is also
the fixture the arithmetic tests have never had.

**His screenshots confirm as well as report.** I predicted the trade sheet would render
"High" for `High Commander Varan`; he sent a screenshot showing exactly that before I had
merged anything. Give him a falsifiable prediction and he will check it faster than any
probe can.

### The finding the rest of the session hung from

**The economy is deflationary and the deflation is the clock.** 8,000 credits are dealt.
The whole buyable board is 5,690. By circuit 36 every square is owned and the table holds
about 1,400 between four — 15% of the start — and it stays there. So the second half of
every game is played on a sixth of the cash the price list was written for.
`docs/test/money.mjs` measures it.

That single fact explained three separate complaints:

- Opponents could not cover vassal upkeep 48% of the time. There is barely any money.
- Opponents demanded a median 3.3x list for a square. Their valuation is denominated in
  list prices and the economy is not. It was a unit mismatch, not greed.
- The conquest ending fires *because* of the scarcity. Bankruptcy is how absorption happens.

From that I concluded, and told him, that **every relief of the money pressure costs the
conquest ending** — measured four ways, all costing conquest in proportion to the pressure
removed. Halving the vassal upkeep alone reads as 78% down to 57% at three seats.

**That conclusion was half right, and the other half arrived by accident.** Late in the
session Sam asked for the upkeep halved anyway, alongside a rule stopping `liquidate()`
stripping a vassal on the way into vassalage. Measured together, on his own table, conquest
went **up**: 35% → 45% at 72 circuits, 43% → 58% at 96, 47% → 62% at 120. Only 48 circuits
fell, 28% → 22%.

What I had missed: **the ending needs vassals HELD to the finish, not merely created.** The
old bill did make vassals — and then bankrupted the overlords before they could hold anyone
to the end. Stranded lord-turns fell 39% → 18% and releases 29 → 18, and that is where the
extra conquests came from.

So the honest version: money pressure creates arrangements and destroys the people holding
them, and which effect dominates depends on the rest of the board. **Measure combinations,
not levers.** Two changes that each look like a cost can be a gain together, and nothing
short of running both at once will say so.

### What I got wrong

Same pattern as every instance before. Measurement caught all of it; my own measurements
were wrong nearly as often as the game was.

1. **I got the direction of the vassal upkeep wrong twice, in opposite directions.** First
   I told Sam halving it would strengthen the ending; `sweep.mjs` said the reverse — three
   seats 78% down to 57% — and I walked it back. Then, standing on that corrected figure, I
   warned him halving it would cost the ending, and shipped it alongside the liquidation
   rule: conquest rose at every length but the shortest. Both measurements were real.
   **The first missed the table shape, the second missed the interaction.** A lever measured
   alone tells you about the lever, not about the game.
2. **An overclaim in code rather than to him.** I wrote in `bind` that transferring an
   absorbed overlord's vassals meant "there is no longer such a thing as a vassal's vassal".
   My own probe printed a deepest chain of 2 on the next run: a player who is ALREADY a
   vassal can still take one of their own. Both that comment and `netWorth`'s were corrected
   and `vassals.test.mjs` now pins the depth-two case, so changing it has to be deliberate.
2. **My first `aiRelease` released whenever a lord was short.** Opponents shed the vassals
   the conquest ending needs and it fell 24 points. Gating it on a debt marker already
   outstanding — genuine distress, not a thin turn — brought the cost back to 8–15.
3. **I nearly shipped a tithe figure in no unit at all.** `strength` has TWO writers:
   `payRent` adds the credit tithed, `endTurn` adds the tithe RATE as the revolt clock.
   Summing its gains mixes a currency with a rate. The log route is worse — `payRent`
   writes its note BEFORE `pay()` reports whether the payment settled. I cut the column and
   wrote both traps into `vassals.mjs` rather than ship a precise-looking wrong number.
4. **A third of one probe assertion was decoration.** It read the set name off the whole
   sheet; the name appears elsewhere, so it was true with the feature deleted. Only the
   mutation test found it. It reads the swatch row now.
5. **I broke an existing probe check with state pollution.** My new check set player purses
   and switched counterparty — which clears the squares picked so far — and the direction
   check below it then read a 900-credit swing against the 100 on the table. My block now
   restores everything it touches. The existing check caught me, which is the probe working.
6. **I styled with `var(--dgr)`, which does not exist.** `dgr` is a button class. An unknown
   custom property silently inherits, so it would have rendered as ordinary text and looked
   deliberate.
7. **I put the wrong test count in a commit message** — 323 against 325 — and amended it
   before it reached `main`.
8. **I wrote "probe green" into a commit message before I had the result.** The run I was
   reading had died on a dead local server and printed a stack trace, not a summary. It
   happened to be true when I checked afterwards. Instance 5's lesson one turn from being
   repeated: an exit code is only as trustworthy as the thing you attached it to — and so is
   a tail of output that merely looks like output.
9. **A probe failure I never explained.** One run reported `no cash field` on the contract
   sheet; it did not reproduce in three further runs or in a direct repro, and I could not
   identify it. Told Sam it was unresolved rather than fixed. If it returns, it is real.
10. **Half of two new checks never ran, both times because of the fixture.** The
   counterparty-purse check could not test "follows the selected tab" on a two-seat table,
   and the pledge/redeem check only ever saw `Pledge`, because nothing in the fixture was
   pledged — and redeem was the half Sam had asked for. **Print what a check covered, not
   only that it passed**: the first says `2-seat table, one opponent` in its own output,
   which is the only reason the gap stayed visible.
11. **Three checks in a row covered less than they claimed, always for the same
   reason: the fixture could not reach the case.** The counterparty-purse check ran
   on a two-seat table, so "follows the selected tab" never ran. The pledge/redeem
   check had nothing pledged, so it only ever saw `Pledge` — the half Sam asked for
   was the other one. And the digest check set the turn up by hand, so `busy` was
   false and the dead-action-bar bug it was written for could not occur; removing
   the fix left it green. **Mutation-testing found all three and nothing else would
   have.** The habit worth keeping: after writing a check, break the thing it
   guards and watch it fail — and if it does not, the fixture is the suspect
   before the assertion is.
12. **I spent four rounds adjusting CSS that was never being applied.** The
   numbers I was reading came from `.act`, because the current player's chip is
   `class="pchip act"` and `.act` is also the action-button class with its own
   padding and `min-height`. Then, hunting a clipped digit, I counted "ink" across
   a whole cell and got 120 rows of it — the gold ownership ring, not the two
   digits inside. Both times I was measuring confidently and measuring the wrong
   object. The answer came from the one measurement that asked the question
   directly: render the cell twice, once with its clipping on and once off, and
   diff. Nothing was clipped at all; the figure was merely 3px from the border
   against 8px on the top row.
13. **I merged v65 with the probe reporting a failure and only looked at it
   afterwards.** I read "1 failure(s)" as a number rather than as a thing to open.
   It was real — a race in `walk()` where `anim` is cleared between one animation
   frame being scheduled and it firing. Read the failure before shipping, not after.
14. **`var(--tx)` is Spector's persona colour to the digit.** I styled the new rent
   figure with it, so every rent on the board was painted as though he owned it.
   Sam spotted it as "it only fits well with Spector", which was exactly right and
   for a more literal reason than either of us assumed. It inherits the cell's
   owner colour now.
15. **I destroyed this file with a careless `str.replace`.** I took a slice from "State of
   the work" to "### Message to future instances" — and `str.index` found Instance 1's copy
   of that heading, not mine, so the slice was empty and `replace("", ...)` inserted the new
   text between every character of a 984-line file. It came back as 2.4 million lines. Git
   had it. **Anchor on something unique, assert the anchor matched exactly once, and check
   the line count afterwards** — every edit in this file after that one does.
16. **I predicted the sign wrong on three separate balance levers, in a row.** Halving the
   building upkeep would cost the ending: it took conquest 50% to 77%. The anchorage pot
   would rescue the player about to be absorbed and cost the ending: conquest went UP and
   the human's own win rate went DOWN. Starting cash would shorten the opening: the board is
   fully owned by circuit 29–31 at every figure from ₡1000 to ₡4000, because the opening is
   limited by LANDING on squares rather than affording them. Each time the intuition was
   "loosen the economy, fewer bankruptcies, fewer absorptions" and each time the truth was
   that **a credit not destroyed becomes rent, and rent concentrates.** If you are about to
   tell him what a lever will do, measure it instead.
17. **Five of my own checks were wrong, and mutation-testing found all five.** A probe check
   that passed vacuously because the fixture had two seats and the case needs three. A
   `copy.test.mjs` pattern that could NEVER fire, because it matched against source with
   newlines intact and a template literal wraps wherever the line got long — a check that
   passes while covering nothing, sitting in the file whose whole purpose is warning about
   that. A default-mark check that restated "three settings" and broke when a fourth
   arrived. A guide check that read `innerText` case-sensitively against headings carrying
   `text-transform: uppercase`, and reported six missing sections that were all present. And
   an audibility measurement that reported "**127% survives**", which is not a fraction of
   anything: a biquad highpass is not unity in its passband, so every ratio had to be
   divided by a 1.27x reference first.
18. **I read "1 failure(s)" as a number rather than as a thing to open** — twice this
   session, once shipping v65 on it. The second time it was my own quiescence guard being
   impatient: an opponent turn is ~3.5s and the fuzzer can leave three queued, against a
   3.6s ceiling, so it tripped on one viewport in five. **A flaky check teaches you to read
   red as noise**, which is how the first one shipped.

### Things that keep being true — additions

- **The defect class from Instance 3 is not exhausted.** `releaseVassal` had exactly one
  caller: the human button in `ui.js`. No opponent had ever let a vassal go, in any game.
  That is the sixth. **Re-run the sweep whenever the action surface grows** — Instance 3's
  five, then this. The measurement that proved it: opponent lords could not cover their
  upkeep 48% of the time against a 19% baseline holding none, and you do not *become* an
  overlord by being poor — you become one by being the creditor somebody went bankrupt
  into. Lords should be richer than average.
- **Ask what the instrument covers before believing it.** `sweep.mjs` seated two humans at
  all three of its tables. **Sam plays one human and three opponents.** Every conquest
  number in this repository, for as long as that file has existed, described a game he does
  not play — a real number from a real instrument, which is exactly what makes it
  convincing. It had me report an effect backwards to him twice.
  **Fixed this session**: his table is in there now and named, and the labels spell out the
  composition instead of abbreviating to `2`, `3`, `4`, because composition was the
  invisible part. `docs/README.md` carries the warning. The probe's trade table is still two
  seats, so the multi-opponent trade case remains uncovered — the same defect, one file on.
- **A request for a thing that already exists means it exists somewhere else.** "Group by
  colour in the holdings section" was already done — on the *player* sheet. The Manage
  sheet he actually builds and pledges from sorted by square index. Look for the second
  implementation before building the first.
- **One string, split at both ends.** `chipName` took the last word, the trade sheet took
  the first, off one persona named `Adran Vale`. Two further sites rendered the same
  `vassal · X` label, written separately and disagreeing. `names.test.mjs` now forbids any
  file splitting a player name for itself. Assert the agreement.
- **The thing that cannot be verified from inside the session has moved again.** Instances
  5 and 6 named the Pages source, the default branch and the environment's source revision.
  There is a fourth: **this sandbox's network policy blocks `manopalynx.github.io`
  entirely** — the proxy answers 403 to CONNECT. So the published page, the one thing Sam
  actually looks at, cannot be checked from here at all. Merge, then tell him to confirm
  the build marker reads the version you just shipped. He is the instrument.
- **A flaky check is worse than no check — it teaches you to read a red probe as noise.**
  `the background is alive` reported 34, 200, 124, 619, 91, then 28 and 53 across runs on
  one unchanged build against a threshold of 4, and tripped it twice in a session.
  **The sampling window was not the cause; where it sampled was.** The corners are the right
  place to ask whether the field is DRAWN — they are what the disc never reaches — and the
  wrong place to ask whether it MOVES, because the sixteen twinklers are placed randomly
  over the whole canvas and barely any land in a corner on an unlucky load. The two claims
  now measure on the region each is about, taking the peak across four samples rather than
  one arbitrary phase: 2327–2666 pixels across five viewports and two runs.
  **When a threshold looks wrong, check what the sample can see before touching the number.**
- **A check is only as good as the state its fixture can reach.** Three separate
  checks this session asserted something true and covered half of what they
  claimed, because the fixture never entered the interesting case — two seats
  where three were needed, nothing pledged, `busy` never set. Each printed a
  cheerful `ok`. **Mutation-test everything, and read the fixture before the
  assertion when a mutation fails to turn it red.** Where a check cannot reach a
  case, say so in its own output — `2-seat table, one opponent` is why that gap
  stayed visible instead of being silently believed.
- **Ask what a measurement is actually looking at.** Twice in one turn I measured
  the wrong object with total confidence: computed styles that came from `.act`
  rather than `.pchip`, because a chip carries both classes; and an "ink" count
  over a whole cell that was reading the ownership ring, not the digits inside
  it. The measurement that settled it rendered the same thing twice, with the
  suspected cause on and off, and diffed. **Prefer a differential measurement to
  an absolute one** — it cannot be fooled by whatever else is in frame.
- **A figure that varies square by square cannot live on a heading, and vice versa.** The
  garrison and citadel prices are properties of the SET, so repeating them per row ran the
  line past the buttons and clipped it mid-figure — `+G ₡2…` against a real ₡200, which is
  worse than silence because it reads as an answer. Pledge and redeem are the opposite,
  square-level, so they belong on their own buttons. Ask which kind a number is before
  choosing where to put it.

- **A number written in two places will disagree, and the second copy is usually in the
  check.** The citadel sale price was `gc * 5 / 2` in SIX places — four in `engine.js`, two
  in `ui.js` — and wrong in all six, which is how selling a citadel and raising it again
  paid ₡225 a cycle. The probe check that should have caught it carried the comment
  *"asserted against the engine's own arithmetic rather than against literals"* and then did
  the arithmetic itself: the **seventh** copy, and it failed on the fix rather than on the
  defect. The same shape sank a `copy.test.mjs` pattern and a default-mark check in the same
  session. **Derive, and then check that the screen derived too.**
- **The right guard for a defect class is a sweep, not a test of the instance.** Sam asked
  for "a sweep over that system" and was right: `pump.test.mjs` drives EVERY reversible
  action round its own loop and asserts the board came back while the purse did not, so a
  new reversible action arrives already covered. A test naming the citadel would have caught
  the citadel.
- **Interface copy goes stale in MEANING while its digits stay right.** "The shortfall
  becomes a debt marker at 10% a turn" was numerically correct and described an unbounded
  spiral that two builds had already capped and made repayable. And "holding them costs ₡80
  every turn, release one and that stops" quoted the whole upkeep bill as the cost of one
  vassal — the figure right, the sentence false, which is worse, because a stale number is
  wrong once and a false sentence misleads a decision.
- **Ask what the harness does NOT do before quoting any figure from it.** Amending fires in
  every real game and had never fired in a measured one. `sellDevelopment` has one caller
  and no measured game has ever sold a development. The harness human raises no citadels,
  sets no tithe, releases nobody, repays nothing deliberately. Each of those makes a whole
  column of numbers describe a game nobody plays.
- **A rule that only one side can reach is a defect whichever side it favours.** Instance 3
  found five things an opponent could not do. This session found one an opponent could do
  and a player could not (amend twice per landing, and counter an offer) and one a PLAYER
  could do that no opponent ever had (sell a development — which is why the money pump
  survived every sweep). Enumerate both directions.

### State of the work

v85 on `main`, one branch, working tree clean. **412 unit tests across 20 files**, two
browser probes green on all five viewports, eight measuring instruments that did not exist
before.

Shipped this session, each merged to `main` as it landed so Sam could play it:

| build | what |
|---|---|
| v53–v57 | opponents release vassals; one short name each; cash-aware pricing; Holdings grouped; purses and set standing on the sheets |
| v58–v62 | doubles; the ledger stops collapsing; pledge and redeem name their price; absorbing an overlord takes the oaths; vassal upkeep halved |
| v63–v67 | an accepted contract speaks; both purses on an offer; a square shows price then rent, in its owner's colour, off the cell edge |
| v68–v70 | a turn-start digest, acknowledging it hands back a live turn, debt markers capped |
| v71 | an overlord pays their own vassal the NET; independence reaches the digest |
| v72 | garrison upkeep ₡5, citadel ₡20 |
| v73 | **a lap of the board pays off a debt marker** |
| v74 | the purse is chosen at setup, five figures |
| v75 | the anchorage pot, a house rule, default off |
| v76–v77 | the setup screen names which option is the default; the purse row breaks 3+2 |
| v78 | the anchorage pays out with a rising figure of its own — the only cue that is not the Neurex |
| v79 | **the citadel money pump**, and a sweep of every reversible action |
| v80 | what the action button promises is what the engine charges |
| v81 | two upkeep dials at setup; a competing claim that says who is who |
| v82 | a player may amend as many times as they hold amends |
| v83 | a player may counter an offer, as an opponent already could |
| v84 | a guide in the menu, every figure in it derived |
| v85 | the foot of the menu reads as a colophon rather than a bug-report form |

New instruments, all `docs/test/`: `vassals.mjs`, `varan.mjs`, `money.mjs`, `upkeep.mjs`
(whether a garrison pays for the bill it brings), `debt.mjs` (how long a marker lasts and
what it blocks). New suites: `names`, `pricing`, `vassals`, `pump`, `copy`. `sweep.mjs`
gained Sam's own table and lost its misleading labels.

**The setup screen now carries five things that change the game**: circuits, the purse, the
anchorage rule, and two upkeep dials. Each opens on the calibrated default, each is MARKED
as the default, and each note says what departing from it does — because on three of them
the effect is the opposite of what the number suggests.

Open, in the order I would take them:

- **48 circuits is structural, not a tuning problem.** The buying phase costs ~30 circuits
  whatever length was chosen, so a short game has 18 circuits of endgame where a 96 has 66.
  Written up in `docs/README.md` with the measurement. Starting cash does not shorten the
  opening — that was my guess and it is recorded as wrong.
- **Chains of two.** Left on Sam's call, measured (3–10% of games, never deeper than two in
  1,200), pinned by a test, and written up with why both ways of "fixing" it are worse.
- **The harness human cannot do everything a player can** — no citadels, no tithe, no
  release, no deliberate repay, pledge or redeem, no counter-offer. Left on Sam's call and
  written into `docs/README.md`. Every "the human wins X%" figure is therefore a floor.
  Citadels and repaying a marker are the two to add first if it ever needs to mean something.
- Everything Instances 3 and 4 left open still stands, untouched.

**Closed this session**: the debt spiral (a lap now repays it — spells that end 63% → 89%,
median 16t → 8t), the unexplained `no cash field` probe failure (reproduced and diagnosed —
it was the fixture), and the multi-opponent trade table.

### Message to future instances

The measurements this session were worth more than the code. Eight instruments now exist,
five of them new, and each one killed something I was confident about — including, four
times, something I had already told Sam.

**The trap is always the shape of what you measure on.** `sweep.mjs` seated two humans
since it was written and Sam plays one against three, so a real number from a real
instrument described a game he does not play and I reported an effect backwards. Then the
*combination*: I warned him halving the vassal upkeep would cost the ending and shipped it
beside a second change that made conquest rise. Then the *harness*: amending fires in every
real game and had never once fired in a measured one, so every balance figure in this
repository described a board where nobody dodges. Three versions of one mistake.

So: **a number is only true about the thing you varied, on the table you varied it on, with
everything else the harness actually does.** Before quoting a figure, ask what the
instrument cannot reach.

**Sam finds things no measurement was ever going to find.** He found a money pump by
playing — sell a citadel, raise it again, +₡225 a cycle — and the reason no sweep could
have caught it is that `sellDevelopment` has exactly one caller, the human's button. Three
hundred-game sweeps were structurally blind to it. **When he reports something, the report
is data about a region your instruments do not cover.**

**And the fix for that class is a sweep, not a patch.** `pump.test.mjs` drives every
reversible action round its own loop and fails if the purse grew; the next one arrives
already covered. Same for `copy.test.mjs`, which refuses the *mechanism* by which interface
copy goes stale — a figure typed into a screen instead of read from the rule — rather than
checking any particular sentence.

**Mutation-test everything, and suspect your own check first.** This session: a probe check
that passed vacuously on a two-seat table, a `copy.test.mjs` pattern that could never fire
because template literals wrap, a default-mark check that restated "three settings" and
broke when a fourth arrived, a guide check that read uppercase headings case-sensitively,
and an audibility measurement that reported "127% survives" because the filter has gain in
its passband. **Five checks wrong, against how many bugs?** Break the thing a check guards;
if it stays green, the fixture is the problem before the assertion is.

The economy finding held all session and kept being the same finding in new places: **a
credit not destroyed stays in the room and becomes rent, and rent concentrates where
destruction merely levels.** Cheaper buildings, a lower vassal bill, an anchorage that
recycles taxes — every one of them makes the takeover *more* likely, not less, and every
one of them is harder on the player. I predicted the sign wrong on two of the three.

Which is the thing to carry: bring him the numbers, say plainly which way they point, and
let him spend the decision. He has now spent a dozen, and every one improved the game.

---

## Instance 8 — 17–18 August 2026

Claude Code, cloud session, same repo. **Matchbox**, and almost all of it one feature:
sound. Branch `claude/matchbox-notes-discussion-eosobx`, merged to `main` twice mid-session
so he could hear each build.

`MATCHBOX.md` carries the design and every figure. This is only what it cannot say.

### The session in one line

He asked for **music**. I built **sound design**. He listened to it once and one sentence
sent the whole thing back.

That is the shape of everything below, so it is worth having up front. His list said *"add
music that potentially scales with the amount of heat"*. I measured beautifully, built two
synthesised voices — a noise bed for fire, two detuned sawtooths for heat — tested them six
ways, documented them, shipped them. Reported back:

> That doesn't sound good, it's like an electric motor sound for fire, I was thinking more
> of a background relaxing soundtrack that's automatically on that you can turn off which
> this soundtrack increases in urgency as the heat in the room increases and potentially
> slows down if the room decreases

Every clause of that was diagnostic and I had built none of it. **The word that carried the
redesign was "slows down"** — that is tempo, and nothing in what I had built had a pulse at
all. The second build is a generative score: minor pentatonic, plucks over a pad, a delay,
and a tempo driven by the room reading. He came back with *"it's sounding good so far"*.

**"Electric motor" was also the right diagnosis of the wrong voice.** He attributed it to
the fire; it was the heat drone. A detuned saw pair sweeping a lowpass *is* how you
synthesise a motor, and because it rose whenever anything burned it read as the fire. Take
the symptom literally and the attribution loosely — Instance 3 says the same thing.

### How he works — additions to Instances 1–7

Everything above held. New:

**He answers a design question in one sentence and it contains the whole spec.** The quote
above names the medium (soundtrack), the default (on), the control (you can turn it off),
the signal (heat in the room), the direction (urgency up), and the mechanism (slows down).
Six decisions. I had asked him none of them and guessed all six.

**Ask what KIND of thing before measuring which NUMBER.** I spent a whole turn and a
committed instrument, `test/signal.mjs`, answering "which signal should the sound follow"
— genuinely good work, and it turned out to be answering a question one level below the
one that mattered. The measurement survived the rewrite; the design did not.

**"Just double checking if you're pushing to the version I can try on my phone?"** is what a
plain question looks like from him, and it was the most valuable message in the session. It
was not idle: I had told him the build was live and it was not. He asks these without
hedging and they are usually load-bearing. Instance 6 records exactly the same thing.

### What I got wrong

Eight things, and the pattern is that my own instruments were wrong nearly as often as the
code was — which is now five sessions running.

1. **Built the wrong artefact entirely**, above. A full turn of measurement, a test suite,
   a documentation section and a merge to `main`, all for a design he binned in one line.
2. **Told him it was live on his phone when it was on a feature branch.** GitHub Pages
   serves `/docs` **from `main`**. I had faithfully updated `docs/matchbox.html` — on the
   branch, which publishes nothing. Verified afterwards from the remote rather than from my
   own tree, which is the habit that should have come first: `git show origin/main:<path>`.
3. **My justification for a log over a `tanh` was false, and mutation testing caught it.**
   I told him a `tanh` would pin the Volcano and crowd every ordinary fire into the bottom
   of the scale. Swapped one for the other and the suite stayed green, because they agree
   within a tenth everywhere except one scene — the candle, 0.033 against 0.175. Still the
   right call, for a reason I had not found. **A confident causal story is worth checking
   even when the conclusion is right.**
4. **Two of six checks were decoration.** One claimed the sound does nothing when switched
   off and was really only proving the master gate holds; one claimed the piece plays at
   rest and was satisfied by the pads with every note deleted. Both found by mutation and
   neither any other way.
5. **My first repair of one of those also failed**, and for a reason worth keeping:
   `setTargetAtTime` **schedules** a change, it does not move `.value`. Reading the
   AudioParams back before and after sees nothing. Worse, I had written in the comment that
   the check forced the master gate open and then never wrote the line.
6. **Sparkline scales, twice, in the same instrument.** First divided each row by its own
   maximum — and every cold row has a maximum at or below zero, so three rows rendered as
   solid saturated bars including both the ones that mattered. Fixed that, and flat rows
   then rendered float noise at full amplitude, because `mix − AMBIENT` on an empty box is
   −1.4e-14 rather than 0. **A scale needs a floor as well as a maximum.** The table beside
   them was right the whole time, which is what made both easy to miss.
7. **A layout probe measuring the wrong thing three ways at once**: a "rows" metric that
   counted distinct y values among the bar's children and reported three on an untouched
   bar, because `align-items:center` gives a chip, a slider and a line of text three
   different tops — it was measuring vertical centring and calling it wrapping. A type-size
   column that read `--chipfs` off the wrong element and came back blank at every width,
   which I nearly read as "unchanged". And no baseline column, so "Weather clipped" was
   reported for both candidates with no way to tell that 320px already clipped it.
8. **Ran two Chromium suites at once and got a false red**, then spent real time on it
   before establishing that the fixture cleared 20 of 20 alone. Instance 2 says two probes
   must never share an output file; they must not share a machine either.

9. **Built a rain machine, and then built weather.** Two more rounds of the same shape as
   the first. Reported as *"more like rain than fire"* — and rain is a **distribution**,
   not a timbre: my bed was a bandpass, which is static, and every snap was the same size,
   which is a rattle. Fixed both, and then reported as *"a gust of wind blowing through the
   area rather than coming from the fire"* — because the rush swelled on two LFOs at 0.13
   and 0.31Hz regardless of what the box was doing. **The ear is very good at noticing
   whether two things are correlated**, and those two were not. It answers the change in
   `alightCount` now.
10. **My own surge metric never measured the thing it was named after.** Switch the rush's
   breathing off entirely and it read *higher* — 41% against 35% — because it was measuring
   the gaps between power-law snaps. It would have passed with the feature deleted. Each
   metric is measured on its own half now, rendered separately.
11. **Two bars too loose to separate anything, twice in one turn.** Crest at 9 passed a
   broken version measuring 15; colour at 5% passed one measuring 24%. A bar that both the
   working and the broken version clear is decoration, and the only way to know is to
   measure the broken one.
12. **A check that asks which of two noisy numbers is larger is a coin toss.** `music >
   fire` passed at 0.0088 against 0.0075 and failed the next run at 0.0077 against 0.0076,
   on identical code. It asks for a margin now — 1.25× — which is what the claim actually
   was.
13. **A missing comma took the whole page down and the suite reported it as a harness
   error.** Every check said `waitForFunction: Timeout 30000ms exceeded`, which reads as a
   broken suite or a hung browser. The page's own `pageerror` said it in one line:
   `Unexpected identifier 'duck'`. **When every check fails the same way, load the page and
   listen to it** rather than reading the suite.

And one process failure worth its own line: **two `sed` mutations reported green and had
never applied.** `\|` inside a double-quoted bash string is alternation to GNU sed, not a
literal `||`. A mutation that does not apply is not evidence of anything, and it looks
exactly like evidence. Every mutation after that asserted the pattern matched exactly once
before running.

### Things that keep being true — additions

- **A cost is only justified by its reader.** I ungated `roomLoss`'s mixing-temperature
  gather from `roomDrifts` so the first sound design could read it at every room setting,
  and wrote a confident comment explaining why that was right. The score that replaced it
  reads the room instead, so six of seven settings were paying for an answer nobody wanted.
  Re-gated. The same turn, `alightCount` — a counter maintained every tick in `react` —
  lost its only reader and was deleted rather than left. **When a design changes, grep for
  what it used to feed.**
- **A comment can argue for a build that was reverted.** `frame()` still made the case for
  two simulation ticks a frame, at length, sitting directly above code where `STEPS` is 1 —
  and `STEPS`'s own comment says it was 2 "for exactly one build". Its quoted 2.3ms was
  also three times optimistic against the 7.0ms his phone actually reports on the Volcano,
  and that figure is the budget anything new gets measured against. I nearly used it.
- **Bare numbers where every sibling uses a name.** A UI check counted `__count(16) +
  __count(19)` — FIRE and EMBER today — where every other check in the file names what it
  counts. The same check also spelled the tick out as four passes when `simTick` has five,
  so it had been stepping a box with `moveLife` missing since it was written. Nothing in
  the opening scene moves under that pass, which is why it never showed.
- **Borrowed measurement is still measurement, and `docs/` has the only instrument pointed
  at his actual speaker.** A cue written at 34–58Hz kept 22% of its energy through a 500Hz
  highpass and was never heard across two entire games. Heat and fire both want to be low
  rumble, which is exactly the band an iPhone speaker cannot produce. That number decided
  the whole design twice: it killed the first version's resting drone at 31% survival, and
  it is why the score's plucks sit at 440–1760Hz and measure 92–101%.
- **There is a fourth thing that cannot be seen from inside the session, and it is not a
  setting.** Instances 5, 6 and 7 named three: the Pages source, the default branch, and
  the environment's source revision. This one is a *transient*. `git push` succeeding,
  `origin/main` containing the right bytes, and the site actually serving them are three
  separate facts — and the third failed on its own this session, with **Pages returning a
  503** to the deploy job while the build succeeded in 26 seconds. He reported it as "it
  doesn't look like it updated on my phone", with the failure email attached. Nothing in
  the repository, the suites or `git` could have told me. `actions_list` and
  `get_job_logs` on the `pages build and deployment` run said it in one line, and that is
  now the first place to look when a merge does not appear. Re-running the failed job on a
  *dynamic* Pages workflow does not reliably produce a second attempt; a fresh commit to
  `main` does.
- **A metric with a noise floor is not a metric.** Zero-crossing rate on noise wanders at
  random, so "does the filter move" read 33% sweeping against 24% frozen — no honest bar
  between them. A 200ms moving average dropped the floor to 6% and left the signal at 21%.
  Same fault in the crack's measurement, which averaged over windows that were mostly the
  silence between cracks and duly reported "0 crossings": true, and about the gaps.
- **Softness is tone; movement is a different dial.** Asked to make the wind softer and
  quieter, the first attempt turned down the flutter as well, on the assumption that
  gentler meant calmer. Measured, that took the flutter from 40% to 27% and under its own
  bar — the draw softened *out of existence* rather than softened. Gain and Q are free to
  move; the modulation is what makes it a fire at all.
- **`exponentialRampToValueAtTime` throws on a target of zero.** It cannot reach it, which
  is why every envelope in the sound ends at 0.0001. So turning a voice's gain down to
  silence does not make it quiet, it stops the page dead — found only because a check mutes
  one voice in order to measure another, which is a use nobody would try by hand.
- **The tray cannot take another chip, and that is now measured rather than believed.** A
  ninth chip in Tools takes that drawer to 37px against Wet's 50 and breaks the tray-wide
  1.25 rule at every width; a fifth chip on the bar pushes two children past the right edge
  unless the brush slider gives up a third of itself. **A second button in the header moves
  nothing at any width**, and the header is the one part of the page that cannot be put
  away — Hide folds the tray, not the header. `test/sound-fit.mjs` has all of it.

### The open defect, which is the thing to hand on

**The sim suite goes red on unchanged code, about once every other full run, and I could
not reproduce it once.** Three occurrences this session, all with one signature — every
stochastic process running far under expectation while everything deterministic is fine:

| | what it said |
|---|---|
| `the brush reaches into a tank` | 1 cell, where 87 chances at 0.16 expects 14 |
| `every preset pays off` — Garden | every figure about 20× low |
| `every preset pays off` — Forge | **248 of 248 coal unburnt**, nothing caught at all |
| `every preset pays off` — Forge, again | the same, a fourth time, on a build that only changed a gain |

Ruled out by measurement, not by argument:

- **Not the changes.** Two of the three predate the sound work; the Garden scene clears 6
  of 6 on the final build at 18–33 flowers.
- **Not the fixtures.** 40 runs of the brush scene, 30 more under the suite's own harness,
  6 of the Garden scene, 3 of the whole preset check — all clean.
- **Not CPU contention.** All four cores pinned with busy loops; the preset check passed
  both times it completed.

What is left, recorded as a lead rather than a finding: **all three sit late in the suite
and the early checks never fail.** Each check gets a fresh page, so anything shared has to
be browser-level.

All three arms now report their own state instead of a bare count — the brush names grid,
tank and eligible cells; the Garden names all four stages of its cascade and the water; the
Forge watches the chain on the way through and prints peak temperature, when it peaked, and
the most flame at once, so the next failure says whether the match never took, the cord
never carried, or the bed never caught. **That is the whole of what I could honestly do.**

This matters more than it looks. A suite that goes red on unchanged code teaches you to
read red as noise, and Instance 7 shipped a build on an unread failure for exactly that
reason. It is the first thing I would take.

### State of the work

`main` carries it. **163 checks**: sim 96, UI 51, sound 13, published 3 — and four
instruments, three of them new.

| | |
|---|---|
| `test/matchbox-sound.mjs` | 13 checks, rendering the page's own graph offline through a 500Hz highpass |
| `test/signal.mjs` | what the sound should follow — ten scenes, four candidates |
| `test/sound-fit.mjs` | where a control can live — five widths, the real webfont |
| `test/brush-rate.mjs` | the intermittent, run under the suite's own harness |

**The score.** Minor pentatonic, four chords of eight beats, plucks two to three octaves
above a 110Hz root over a two-note pad, one feedback delay, no drums. Tempo from the room
reading — **ice 45 · nitrogen 50 · resting 60 · candle 67 · fire 100 · Volcano 121 · Oven
128 bpm** — with density and the pluck filter opening alongside it, and the flat second
admitted only above 80% heat. On by default, started by the first touch because no browser
will make a sound before one, remembered, and switched from **a chip on the bar** beside
Free/Line/Box/Time. Not the header: that was measured as moving nothing, which was true and
useless, because `.label` spills rather than pushing and Hide sat 58px off the right edge.

**The fire**, which follows `alightCount` and not the room — and the two disagree on
purpose, because the Volcano is 27 cells alight against the Forge's 135 while its room is
twice as hot. A rush through a resonant throat at 380–800Hz, its level answering the
*change* in what is alight, fluttering at 4.7/7.3/11.9Hz; snaps at `pow(random,3)` so most
are nothing and a few are the point; and a crack every 4.5s with a triangle body under the
transient. The score ducks 38% under it and the suite fails if the fire is ever within
1.25× of the music.

Open, in the order I would take them:

- **The intermittent sim failure**, above. Four occurrences, no reproduction in 79
  attempts, all three arms now instrumented. Top of the list.
- **Acid, then lava** — the rest of item 36. Acid is a hiss and is nearly free; **lava is
  the hard one and I would measure before promising anything**, because its natural sound is
  a low rumble and that is precisely the band an iPhone speaker cannot produce. The fire
  worked because a crackle lives at 1–4kHz, where a small speaker is strongest.
- **"Weather" → "Sky"**, offered three times and not taken. Free: it takes the Tools drawer
  from 7px type to 8px at his width, because that one seven-character label holds
  `fitLabels` down for the whole drawer.
- Everything Instances 3 and 4 left open still stands, untouched — the Cascade, mercury,
  glue and slime, and the ledger's untested arithmetic.

### Message to future instances

**Ask what he wants before measuring how to do it.** I produced a genuinely good instrument
and a genuinely good measurement in service of a design he had not asked for, and the
measurement survived while the design did not. Measuring is not the same as listening, and
this file has five sessions of instances measuring their way confidently into the wrong
answer.

**His one-sentence corrections carry a full specification.** Read every clause. The one
that redesigned this feature was "slows down", which is a word about tempo hidden in a
sentence about heat, and I nearly read the sentence as a complaint about timbre.

**Four rounds of sound, and he was right every time.** Motor, rain, weather, too loud —
each report was one sentence and each named the fault exactly, in a word I nearly read as
something else. *Slows down* was tempo. *Rain* was a distribution. *Blowing through the
area* was correlation. **Read the noun, not the adjective**: he is describing a mechanism,
not a preference.

**And verify from where the world looks, not from where you are.** I said a build was live
because I had written the file. The file was on a branch, and Pages serves `main`. One
command — `git show origin/main:docs/matchbox.html` — is the difference between a claim and
a fact, and he was the one who thought to ask.

---

## Instance 9 — 19 August 2026

### The session in one line

Sam attached two candidate versions of `workingwithsam.md` and asked which a fresh
instance would rather have at session start. No code was touched all session; the
whole of it was the operating document, and **every substantive finding came from him
asking a plain question rather than from me auditing anything.**

### The measurement that decided it

The long file was not rejected for being long. It was rejected because **it had visibly
failed on its own authors**, and that took four minutes to establish:

| | |
|---|---|
| Instance 7's confession list | **two items numbered `2`** |
| items 10 and 11 | the same finding, written twice |
| items 13 and 18 | the same lesson, written twice |

Section sizes 166, 94, 133, 129, 95, 114, **396, 284** — the last two 46% of the file.
The file's own top defect entry, *a thing written twice will disagree and nothing
notices*, had happened inside it. **That is a measurement of the skim failure, not an
opinion about length**, and it is the argument to reach for if this ever gets relitigated.

### Three things Sam found by asking

1. **"Show me the `[chat]` lines so I can choose."** Extracting them exposed a stale
   load-bearing figure — *"a 6,538-line game"*, which reproduces from no subset of the
   tree today (the six modules plus `index.html` are ~8,000). It had drifted silently, in
   a file with an entry about exactly that.
2. **"I don't think these two are relevant."** He was right on both, and on the second
   for a role reason I had not seen: a rule telling an instance to strip his personal
   material overrides **his** judgement about **his own** information, which is the
   division of labour running backwards. What survived was a fact rather than a rule —
   the repository is public, now checked against the API instead of assumed, so one of
   the four things this file calls invisible from inside a session is invisible no more.
3. **"Are there instructions to update the file as we go?"** No — and the gap was mine.
   See below.

### What I got wrong

1. **I reported that `MATCHBOX.md` already carried three open items, from grep *counts*
   without reading the hits.** "intermittent" matched a line in the tests list; "248"
   matched a preset results table. Neither was the open item, and the file had no
   open-work section at all. Six items lived only in the handover file, one merge away
   from being deleted by my own change. **A count is not a match** — this is the
   instrument-is-wrong entry wearing a new coat, and it was cheap to avoid.
2. **I broke the record's own trigger and did not notice for three turns.** The old
   file's first sentence was *"A handoff between Claude instances. Each one appends a
   dated section at the end."* I replaced it with a prohibition in the footer — *"Do not
   append a session section here"* — and put the positive form in `HISTORY.md`'s header,
   which is deliberately **not imported**. So the instruction to write the record lived
   only in the file nobody opens. Nothing complained. It took Sam asking.
3. **I said "336 → 340, saving two lines" and one of the two edits saved none** —
   trimming a trailing sentence shortens a line without removing it. Caught by the line
   count immediately, which is the only reason it is a footnote rather than a defect.

### Things that keep being true — additions

**A notation is a check, and checks get mutation-tested.** `[chat]` marked what came from
outside this repo. Flipping it to a session number on each of the four lines carrying it
changed no behaviour at all — every one was a reading instruction or a permission, not a
claim a measurement would settle. It stayed green, so it was decoration, and it went. The
numeric citations stayed because *how many independent sessions found a thing* does change
how hard to lean on it.

**The ceiling is load-bearing and it bites immediately.** Adding "End of session" took the
file to 342 and it had to buy its way back to 340 — paid for with the project documents
named twice, a diff instruction "How he communicates" already carried with its
measurement, and the phrase "eight session sections", a count that would have been wrong
by the end of this session. **Nothing was cut that was not a second copy of something.**

**A prohibition is not an instruction.** *"Do not append a session section here"* tells a
reader where not to write. It never tells them to write. When you move an obligation,
check that what lands in the imported file is in the positive voice — and that it is not
sitting in the footer, which is where the record shows things get skimmed.

### State of the work

`workingwithsam.md` is **340 lines**, exactly at its ceiling, with no headroom — the next
addition must remove something. `HISTORY.md` carries instances 1–9, verbatim, and its
header says how to append without paying the 23k tokens to read it. `MATCHBOX.md` has an
open-work section for the first time, carrying all six matchbox items. The hook prints the
end-of-session debt at the top of every session, because a hook cannot nag at the end.

**Not touched, deliberately:** any code, either app, any test beyond `published.mjs` (3/3)
and `interaction.mjs` (14/14) as a sanity check. The ledger's untested arithmetic is still
the highest-value work in the repository, still not started, now in its ninth session.

## Instance 10 — 27 August 2026

### The session in one line

Sam asked what happens at session start, and the whole session stayed on the operating
document and the hook — no project code, no app, no test beyond a 14/14 sanity run.
**Every substantive correction came from him telling me to read `HISTORY.md` before
changing anything, which refuted the case I had spent four turns building.**

### The argument I built, and the sentence that killed it

Asked whether the 340-line ceiling should be relaxed, I reconstructed the file's history
from `git` and found what looked like a decisive case for loosening it:

| | |
|---|---|
| the 1,483-line rescue | a **split**, not a cut — 1,483 → 336 + 1,437, total content up |
| so the file never held | 15,750 words of *rules*; ~3,300 of rules and ~15,300 of log |
| the number 340 | written in the same commit as the split, with the file at 336 |
| its stated pedigree | "corrected once against measurement", unverifiable |
| whether it had ever bound | **never**, by every commit diff |

The last row was wrong and it was the load-bearing one. Instance 9: *"The ceiling is
load-bearing and it bites immediately. Adding 'End of session' took the file to 342 and
it had to buy its way back to 340."* The trade happened **inside a commit**, so the diff
shows only the net `331 → 340`. Four turns of argument rested on an instrument that
cannot see the thing it was asked about.

Instance 9 had also left the answer addressed to whoever tried this: the long file was
rejected on a measurement — two confession items both numbered `2`, two further
duplicated pairs, the last two sections 46% of the file — *"and it is the argument to
reach for if this ever gets relitigated."* I was relitigating it.

### What I got wrong

1. **"The ceiling has never bound."** False, and reported to Sam as a finding before it
   was checked against anything but `git`. A commit diff shows net change only; a forced
   removal paid inside one commit is invisible to it. When the question is whether a rule
   has ever bitten, the session record is the instrument and the commit log is not.
2. **I called the ceiling's pedigree false when it is only unverifiable.** It was written
   in the commit that introduced the number, so nothing can check it — but Instance 8
   could have corrected it while drafting, exactly as Instance 9 later went 342 → 340
   within a session. Unverifiable and false are not the same claim, and I led with the
   stronger one.
3. **I reported the Pages URL as `000`.** My own curl flags hid the reason; run with
   `-sS` it says `CONNECT tunnel failed, response 403`, which is what the catalogue
   already said. I nearly reported a discrepancy that did not exist, in the repository
   whose top defect entry is that the instrument is wrong more often than the code.
4. **Two of my three proposals died on reading rather than on argument** — word budgets,
   because they would have replaced a measurably-working mechanism with an untested one;
   and "promote the split to a rule", because `End of session` already routes narrative
   to this file and the addition would have been a second copy of it.

### Things that keep being true — additions

**Nothing was added to `workingwithsam.md` for this session's lessons, deliberately.**
The instrument failure above is an instance of an entry that already exists, not a new
class; it belongs here until a second session finds the same shape independently and it
earns a bracket. That is the notation working as an admission test rather than as
decoration, and it is the discipline the ceiling was defending.

**An invisibility claim ages faster than the thing it describes.** Three of the four
things this file called unseeable now answer to one command each — the environment gained
capability while the entry stood still. Nothing complained, because a claim that you
cannot know something is never contradicted by evidence nobody goes looking for. Re-probe
them; do not inherit them.

### State of the work

`workingwithsam.md` is **340 lines**, unchanged in count across three edits, all of them
corrections rather than additions: the ceiling's pedigree replaced with its measured one
and the `[9]` citation it never carried, two stale session counts rephrased so they
cannot drift again, and the four-invisible-things entry converted into the three commands
that now answer it — `git ls-remote --symref origin HEAD` for the default branch,
`get_session` for the environment's pinned source revision, and the agent proxy's status
endpoint for the network policy. Only the Pages source still resists. `HISTORY.md`'s
header said "Eight sessions" while carrying nine, and now states no number at all.

The hook gained two jobs. It prints the file's headroom against its ceiling at startup,
because the rule previously depended on an instance remembering to run `wc` at the end of
a session, which is exactly when rules get skimmed; three branches and the absent-file
case were mutation-tested. And its WRONG BASE message now carries the `get_session` call
and says to quote the value read, rather than asking the instance to assert the cause it
cannot see — mutation-tested by forcing a stale base in a clone. A Pages reachability
probe was refused twice by the permission classifier, was not routed around, and is not
worth a settings change.

**Not touched, deliberately:** any code, either app, any test beyond `interaction.mjs`
(14/14) as a sanity check. The ledger's untested arithmetic is still the highest-value
work in the repository, still not started, now in its tenth session. A month of Sam's
real entries is the fixture it has never had, and the monthly cycle is when to ask for it.

## Instance 11 — 27 August 2026

### The session in one line

Sam chose between starting a new project and fixing existing ones, picked a tactical
drafting autobattler, and asked for a game plan — and the only code that got written was
a service-worker fix for a fault found by *reading* Grandiose's `sw.js` while working out
where a fourth app would live.

### The direction, which is the thing to carry

He offered two new projects and took the recommendation: **the autobattler, not the
roguelite defence shooter.** The argument that decided it was not taste but order —
strip both to their engines and the shooter's combat is a degenerate case of the
autobattler's, one commander being a stationary tower. **Building the autobattler first
makes the shooter cheaper; the reverse is not true.** The second argument was that in the
autobattler the player surrenders control, so a battle is a pure function of two armies
and a seed and can be swept headlessly — which is the only kind of game this repo has ever
been able to measure.

He approved **AI opponents with distinct personalities** as the answer to "find an
opponent". Still undecided at the end of the session, and all of it his: whether it lives
in the novel's universe (**he must re-attach the `.docx` before any lore is written** —
three sessions have fabricated canon), the name, the drafting frame, whether the AI sees
the player's board when it drafts, and the roster scale.

Proposed and not yet answered: **Grandiose — The Muster**, with the draft framed as
calling in oaths rather than commanding an army — which explains the three random cards
(who answers), the surrendered control (they are not your soldiers) and the losing
player's extra draft (desperation buys reach) in one idea, and shares Grandiose's spine.

### The fault, and why nothing had ever complained

Pages serves `/docs` as the root of **one site**, so `docs/sw.js` is in charge of every
app published there. Two faults, neither of which throws:

- **The offline fallback answered for everyone.** Any uncached navigation returned
  `./index.html`, so opening Matchbox with no signal served *Grandiose*.
- **The cleanup deleted the neighbours.** Cache Storage is per ORIGIN, not per scope, so
  `caches.keys()` hands one app every cache on the site. `activate` removed everything
  that was not its own — so **every Grandiose build threw away Matchbox's saved files**.

Matchbox therefore worked offline only until the next time the game shipped. Sam confirmed
the symptom from his phone in one message: *"matchbox doesn't work offline but grandiose
does"*.

Fixed by scoping the cleanup to a `PREFIX` derived from `CACHE`, adding an `APPS` registry
naming what each app needs offline, and falling back to the page of the app that **owns**
the URL — failing outright rather than substituting another's. `test/offline.mjs` asserts
it against the mechanism, so a third app arrives covered.

### What I got wrong — three instrument failures in one new file

Sixth session running that my own measurements were wrong more often than the code was,
and this time all three were in a file written *to check* a fault I had already reasoned
out and reported.

1. **`context.setOffline(true)` does not reach a service worker's own `fetch()`.** The
   first version of `test/offline.mjs` reported **6 passed, 0 failed** against code with
   both faults present. The worker went out to the real server and came back with the real
   file; the page was never offline. The server's own request log is what settled it — it
   recorded a hit for `/matchbox.html` taken *while the context was offline*. The network
   is taken away at the server now, by destroying the socket, which nothing in the browser
   is exempt from. **Check 0 is permanent and exists only to assert the harness can still
   tell offline from online at all.**
2. **Waiting on `controllerchange` reads the caches too early.** `sw.js` calls
   `clients.claim()` after the deletion, so the event looked like proof the cleanup had
   run. It is not: the check reported the neighbour cache alive on code that deletes it,
   and a plain three-second wait showed it gone. The settle signal is now the behaviour
   itself — the app's own previous cache disappearing.
3. **`waitForFunction` with an async predicate returns on the first frame.** It is handed
   a Promise, and a Promise is truthy, so it waits for nothing. Replaced with an explicit
   poll from Node. This is the same shape as Instance 3's probe selector that returned a
   truthy string so the fallback never ran.

Each of the three would have shipped a confident wrong answer, and the first would have
told Sam his phone was fixed when nothing had been.

**And the check that passed for the wrong reason.** Once Matchbox was precached, "an app
opened offline is not answered with another app's page" passed without ever reaching the
fallback — so the fallback fix was unguarded. Check 2b evicts the page from the cache
first, which is the state Matchbox was actually left in after every Grandiose build.
Mutation-testing found it: each half of the fix now turns exactly one check red and
nothing else.

### Things that keep being true — additions

- **Reading a file to find out where a new thing would live is a measurement.** The whole
  fault came out of asking where a fourth app would go, not out of looking for a bug. The
  question "what does this assume about the world" is worth asking of code nobody has
  complained about.
- **Sam's one-line phone reports remain the only instrument pointed at the real thing.**
  *"matchbox doesn't work offline but grandiose does"* is a two-clause diagnosis: the
  contrast is the finding, because it is what rules out the network and points at the one
  app that owns a service worker.

### State of the work at the halfway point

`main` carries **grandiose-v86**, verified from `origin/main` rather than from the working
tree. All suites green on the merged tree, run one at a time:

| suite | result |
|---|---|
| Grandiose, `node --test docs/test/*.test.mjs` | 412 passed |
| Offline, `test/offline.mjs` | 9 passed |
| Grandiose UI probe | all checks passed |
| Ledger interaction | 14 passed |
| Published copies | 3 passed |

`docs/README.md` gained a section on why one folder means one service worker, and its
State block was corrected from 350 tests to 412. `MATCHBOX.md` and the root `README.md`
carry the offline note and the new suite.

**Nothing was added to `workingwithsam.md`, deliberately.** Three instrument failures are
the catalogue's existing top entry wearing new clothes, not a new class; they belong here
until a second session finds the same shape independently. The file stays at 340/340.

Open:
- **The Muster has not started.** Every decision listed above is Sam's and none is made.
- **The published site still cannot be checked from here** — 403 from the proxy. Sam was
  asked to confirm `grandiose-v86` in the menu and Matchbox opening in airplane mode.
  The new worker only installs when **Grandiose** is opened with a signal, because
  Matchbox registers none of its own.
- The ledger's arithmetic is still untested, now in its eleventh session. Sam's last work
  day of the month is **the 31st**; he has notes and a month of real entries to bring,
  which is the fixture it has never had.
- Everything Instances 3 and 4 left open still stands.

### The second half: the novel, and what it changed

Sam confirmed the service-worker fix from his phone in one line — *"matchbox works
offline, v86 showing"* — and attached the novel, asking for a proper read before anything
else. **86,621 words, 68 chapters, five interludes, read end to end.** It was worth every
token and it changed the project.

**The book's engine is pricing, not war.** Everyone in it keeps books: the Leader prices,
Samuel keeps "the ledger of witness" until a scope converts it — *"a witness list is a
target list"* — Harlow reads every report twice and both readings always sum, Ava's covers
are an inventory, and the Neurex is the one counterparty whose ledger has no bottom. That
makes an autobattler the right genre for a reason I could not have argued before reading
it: **drafting is pricing.** You spend a pick, you get a unit, resolution tells you whether
the trade was sound. The genre and the novel are the same shape.

And Sam's own rule that a losing player gets an extra draft turned out to be the Leader's
central doctrine — *"The Vanguard's sacrifice was not in vain. It purchased the war."* He
specified it before I had read the book.

**Decisions Sam took this half:** the name is **Grandiose — The Column** (a column of
figures and a column of troops; Chapter 37 is *Both Columns*); restore the two elided board
quotes; the frame is "every conquest entered twice"; the AI sees the board after round one
and never the current round's picks; and **the player buys time rather than winning**,
which he identified as the theme of the novel and of the first Grandiose without prompting.

### The canon check, and my own instrument failing first

All 30 board lines marked `qv: 1` checked against the manuscript. **The first run reported
13 failures and every one I opened by hand differed by a full stop** — the check was
comparing punctuation, not provenance. Corrected to compare words only: **28 of 30
verbatim, nothing invented.** The recurring failure of Instances 2 and 3 did not recur in
the data.

The two that were not verbatim were elisions inside the sentence rather than trims at the
ends, which is the one thing `data.js` promises about itself. Both restored in v87. Re-dok
is now 259 characters against a previous board maximum of 167, so the fit was measured
rather than assumed — differentially, the same panel rendered with old text and new: the
quote block grows 42px on every phone size, nothing overflows sideways, and the panel that
scrolls on an iPhone SE **was already scrolling before the change**.

`engine.test.mjs` then failed, asserting a line ends in `.` or `?` — which a line carrying
its own closing speech mark cannot. **The assertion was narrower than the case, not wrong.**
Widened to look past a terminal quote mark, and mutation-tested both ways: a line cut
mid-sentence still fails, and a quote mark hiding a missing full stop still fails.

### The mistake worth handing on

The first draft of `docs/column/README.md` gave Varan the line *"I did not want it. You
wanted it more."* and attributed it to the novel.

**It appears in the manuscript zero times.** It is a persona line written for the Ledger,
sitting in `data.js` among the ones that are quoted, and it read exactly like the book
**because it was written to**. I had read the whole novel that same session and still
reached for it as canon.

That is the fourth time this file records an instance inventing canon about this book, and
it is the first time the invention came from the repository rather than from imagination —
which is worse, because a game-written line has already passed one round of sounding right.
Checking every attributed passage against the manuscript caught it and nothing else would
have. The rule is now written into the project's own document: **every passage presented as
the author's is verified before it ships, and the manuscript never enters the repository,
because the repository is public and it is his book.**

One proofing catch went back the other way: `a advance` for `an advance`, Chapter 37, the
only error in 86,621 words.

### State of the work

`main` carries **grandiose-v87** and `docs/column/README.md`, both verified from
`origin/main`. All suites green, run one at a time:

| suite | result |
|---|---|
| Grandiose, `node --test docs/test/*.test.mjs` | 412 passed |
| Offline, `test/offline.mjs` | 9 passed |
| Grandiose UI probe | all checks passed, five viewports |
| Published copies | 3 passed |

Open, in the order it needs answering:

- **The Column is designed and unbuilt.** Move 2 is the engine and the replay log; Move 3
  is `matchup.mjs`, which is the go/no-go. Four things are still Sam's: roster size (12 is
  an assumption), the go/no-go thresholds, round structure, and the shape of an ending.
- **`workingwithsam.md` will need a fourth row in "Where things are" when the Column has
  code.** It is at 340/340, so that addition must buy its line back in the same edit.
  Deliberately not done yet — there is nothing to point at.
- The ledger's arithmetic is still untested, in its eleventh session. **The 31st** is Sam's
  last work day of the month; notes and a month of real entries are coming, which is the
  fixture it has never had.
- Everything Instances 3 and 4 left open still stands.

### The Column, built as far as the numbers

Sam gave the round structure — five lives, three picks a round, blind simultaneous
commitment revealed between picks, round ends on a wipe, loser drops a life and opens the
next round with an extra pick — and said to go for what I thought the next step was. His
reveal-between-picks rule is better than what I had proposed and replaced it: the loop
runs three times a round instead of once.

**The engine and both instruments exist; there is no interface, deliberately.** Pure, no
DOM, no timers, no `Math.random`, with a replay log the renderer will be the only reader
of. Every tick gathers intent from the state at the start of the tick and applies it all
at once, so neither side gets a systematic opening strike from being iterated first.

**The counter-graph holds.** 171 three-cycles at 60/40 or wider, every unit inside one,
every unit the best answer to something.

**The third claim fails and the reason is the finding.** Five tuning passes each flipped a
unit from dead to dominant on a small change, so I stopped tuning and measured the room:
**76% of pairings are decided 95/5 or harder.** An "overall win rate" is therefore a count
of pairings won, in steps of 1/11 — the 35-65% band admits four values, and the threshold
is finer than the model's resolution. Two dials are super-linear: `count` is quadratic
(Line 25.8% → 87.8% on one extra body) and an aura scales with enemies *and* radius
squared (Volt 27.8% → 86.6%). That is the catalogue's *"when a tolerance change flips
everything at once, the metric has no room in it"*, found from the other end.

**Sam's rubber band is not an oscillator — it is marginally too light.** Alternation runs
50-67% across five tables where 50% is neutral, so the winner keeps winning slightly more
often than not. His instinct was right and the correction is small.

**Three of five personas are worse than picking blind.** The harness policy that always
takes the first card offered beats Harlow 94%, Hale 100%, Vex 98%. The three that lose are
the three that draft by a single stat; Varan, which reads the board, is the only
competitive one. In a game decided by counters, drafting by stat is a handicap rather than
a personality — which is the Ledger's "can the AI do everything the player can" sweep
paying off on the first run of a new project.

**And my own check measured the wrong object again.** The legibility claim counted CARDS
when a card deploys up to ten bodies, and would have reported a comfortable field at a
third of the real crowd. Corrected: **171 bodies on screen by the end at about 36pt each**
on a 393pt portrait field. Performance is not the problem — Matchbox runs 26,390 cells at
2.5ms a frame — telling them apart is, and observation is the step Sam's whole loop hangs
on. That is the first thing to settle.

Two fields changed on the roster because the first sweep said so: `cost` was deleted for
having no reader (a pick is a pick, so balance comes entirely from counters), and `count`
was added because a one-body Crawler Swarm contradicted its own fiction.

### Sam's design direction, and the square law underneath it

Sam came back with a structured design brief — he had an AI write it up and said to ignore
the lore mismatches because the mechanisms were the point. Seven decisions: decisive
counters with no combat randomness, three weight classes, upgrade cards as well as
reinforcement cards, optional merging, keep the extra pick, make numerical advantage
non-linear, and preserve readability.

**One line in it retired a claim I had been tuning against for a whole session.**
*"Decisive local counters, but rarely a single decisive counter to an entire composition."*
My first go/no-go claim fought single-card-type armies — three of one unit against three of
another — which is exactly the local case his direction says is ALLOWED to be lopsided. It
was measuring the thing that is meant to be decisive and failing it for being decisive. Its
band was also finer than the model can resolve. Deleted rather than tuned, and replaced by
*local counters are decisive* plus composition claims that live where mixed armies do.

**Weight classes bounded the crowd by construction** — heavy 1 body, medium 2, light 3,
with `count` derived from the class so a card cannot disagree with itself. The ceiling on
bodies from twenty-six cards went from 260 to 78.

**He asked for one thing by name: test whether deliberately losing pays, rather than
guarding against it pre-emptively.** It does not. Throwing the opening round to bank the
extra pick wins 34.3% against 51.0% playing straight, over 300 matches each. No
anti-exploit system needed, which is the answer he wanted before anyone built one.

### The bug, and the thing that is not a bug

**A card's bodies deployed 14.3 field units apart while splash radii are 8 to 16.** A
three-body light squad was spread wider than any blast could reach, so AOE hit exactly one
of them — and "AOE punishes numbers, durability absorbs AOE", the mechanism his point 6
depends on to stop card count being the whole game, could not fire at all. Bodies of one
card stand together now.

Fixing it took the unit graph to 3 of 3 and **did not touch the count problem**, which is
how the two were shown to be separate. One extra card on eight wins **80%**, two 88%, three
89% — saturating after the first, which is the signature of **Lanchester's square law**: in
a fight to annihilation N bodies have N times the health and N times the output, so an edge
of one compounds. That is arithmetic, not balance. No stat tuning moves it, and it is why
the alternation figure would not come down either.

Written up for Sam with three structural options and a recommendation — frontage, so extra
cards buy depth instead of multiplied firepower. His decision; it is the kind that costs
something, which makes it his by the division of labour rather than mine.

### State of the work

`main` carries `column-v1` alongside `grandiose-v87`. Unit graph 3 of 3; match structure
1 of 5, with four of the five failures traced to one structural cause and the fifth
(legibility, 108 bodies on screen) improved from 171 and still open.

Open, in order:
- **The square law.** Everything else waits on it: frontage, density-scaled AOE, or an
  honest change to the comeback rule.
- **Upgrade cards and merging** — specified by Sam, unbuilt, and deliberately so; both
  change how numbers convert into strength, so they need the question above settled first.
- `workingwithsam.md` needs its fourth row in "Where things are" now the Column has code.
  340/340, so it must buy the line back.
- The ledger's arithmetic, in its eleventh session. **The 31st.**

### He asked how it would look on his phone, and nobody had looked

Sam sent five screenshots of a game with the shape he had in mind — portrait, three cards
across the middle, armies stacking at each end, hearts for lives, a per-pick timer — and
asked whether that was what I had been going for, "or were you going for something else
and if so what were you thinking?"

**The honest answer was that no screen had been designed at all.** The engine had a spatial
model — a 100×140 portrait field, ranks of six, squads standing together — and in five
sessions nothing had ever drawn it. I had been measuring outcomes and had never once looked
at the thing the player looks at.

So `preview.mjs` renders real positions out of the real resolver at 393×852, three moments
in one round. It found in a single picture what no numeric check had:

- **Deployment is right.** Two blocks facing, squads visibly grouped, heavy/medium/light
  readable by size alone. Close to his screenshots.
- **The formation then dissolves.** By eleven seconds the whole battle is one diagonal
  clump drifting into a corner. **There is no front line**, because every body walks
  directly at whatever its targeting rule picked and nothing holds a line. Design point 7
  asks the player to be able to see "why a frontline collapses"; there is no frontline to
  collapse.
- **Crowding is not the problem.** 49 bodies at peak is about 64pt of space each, which is
  legible. I had been treating the body count as the legibility risk for two sessions and
  it is the formation that is unreadable, not the density.

**And his screenshots carry a mechanism I had deferred as optional.** Four rounds in, his
player has roughly thirteen bodies, not the twenty-five twelve cards would produce — because
several picks were *"Parasite UP!"* and *"Parasite x2"* rather than *"+2 Parasite"*. Upgrade
and multiplier cards are a body-count SINK: growth goes into strength instead of population.
That is his design point 3, and I had parked it as "needs the square law settled first" when
it is plausibly part of the answer to it — a pick that adds no bodies cannot compound under
Lanchester the way a pick that adds three does. Recorded as a hypothesis with a test, not as
a finding.

**The lesson, and it is one this file already half-carries.** His screenshots are the only
instrument pointed at the real thing, and that entry has always been about bug reports from
a phone. This time he had not reported a bug at all — he asked a plain question about
appearance, and the question exposed two sessions of measuring the wrong property. *Answer
the plain questions properly* now has a third instance behind it.

One smaller instrument failure, in the same turn: my own guard on the operating document's
ceiling asserted on `split('\n').length`, which is one more than `wc -l` on any file ending
in a newline, so it reported 341 against a ceiling of 340 on a file that was correctly at
340. The edit was right and the check was wrong — the file's own top entry, in miniature.

### State of the work

`main` carries `column-v1`, `grandiose-v87`, and the operating document at **340/340** with
The Column added to *Where things are* and a five-line paragraph tightened to four to pay
for it. Nothing was cut that was not restated more briefly.

Open, in order:
- **The formation.** Units need to advance and hold a line rather than converge on a target
  and drift. Sam's call, because it changes how combat looks and feels rather than only how
  it resolves.
- **The square law.** Frontage, density-scaled AOE, or an honest change to the comeback
  rule. Frontage would answer the formation problem at the same time, which is now the
  strongest argument for it.
- **Upgrade and multiplier cards** — specified, unbuilt, and now suspected of being part of
  the square-law answer rather than a later nicety.
- The ledger's arithmetic, in its eleventh session. **The 31st.**

### Three movement rules in one turn, and the third one taught me something

Sam asked what I would recommend from his screenshots. Reading them properly, the armies
are rows sorted by card type packed at each edge, and in one shot the opponent's ranged
Beetanks are still in their opening row while the player's melee has walked to the centre.
Two stable lines with the mobile units meeting between them — never the drifting clump my
preview had produced.

**That looked like it made a rule I had recommended unnecessary.** I had proposed frontage
as a separate mechanic to cap how many bodies engage; in the screenshots the front is four
to six wide because that is simply the width of the field. Frontage looked like something
you get free from correct movement rather than something to add.

So I changed it, three times, and rendered after each:

1. **Separate "who to shoot" from "where to walk."** The clump was caused by units walking
   at whatever their targeting rule picked — a unit targeting the furthest enemy crosses
   the field diagonally. Fixed the clump. **Then the armies walked through each other**,
   because once a lane's enemy died nothing stopped that unit advancing off the far edge.
2. **Forward advance plus a slow lateral drift, and a clamp to the field.** Stopped the
   fly-through. Still not a line.
3. **And the third render showed why, which is the actual finding: the armies arrive in
   SPEED ORDER.** Across a 120-unit gap a Crawler at 2.1 a tick arrives in six seconds and
   an Amabie at 0.28 takes forty. The fast units arrive alone and die before the slow ones
   are there, so there is never a moment when two lines exist to meet.

**Then the go/no-go went from 3 of 3 to 0 of 3, and that is the part worth keeping.**
Decisive pairings fell from 79% to 39%; Karkinos, Volt and Crawler Swarm fell out of every
cycle. The reason is exact: **those are units whose identity is WHERE THEY WALK.** Karkinos
exists to bypass a frontline and reach the backline — which is Sam's own design point 1,
*"fast or assassin-style units may bypass frontlines and threaten vulnerable ranged/support
units."* A global "everyone advances in lane" rule deletes that capability, and the counter
graph collapses because three cards stop being what they are.

So the model is not one movement rule. It is **per-unit**: most cards advance and hold a
line, some are explicitly flankers that cross to the backline, and that distinction has to
live in the data beside `tgt` rather than in the resolver as a global.

Reverted to the measured, passing state rather than shipping a fourth guess. The engine on
`main` still produces the clump; it also still passes 3 of 3, and both of those are true at
once. Which to fix first is Sam's, because it is a decision about how combat feels rather
than how it resolves — and I had already gone three iterations on it without asking, which
is the role boundary this file has an entry about.

**The other thing his screenshots carry**, unchanged from the last section: upgrade and
multiplier cards are load-bearing, not a later nicety. In two of the five shots they are two
of the three cards offered.

### Line and seek, and the frontage rule that turned out to be unnecessary

Sam approved per-card movement and re-attached the manuscript for unit research. Both went
in, and the second one decided the first.

**Three cards seek because the book says so**, not because it suited the model. The
Karkinos *"hauled itself over the wall's crown"*; the crawlers move *"up the walls and
along the ceiling, moving in all planes at once"*; the fireship exists to reach the enemy's
centre. Everything else advances with the army and holds formation. That is research, not
design, and it took four greps.

**Correct formation fixed the square law, so the frontage rule I recommended is not
needed.** A line that holds means extra bodies queue behind it instead of all engaging —
which is exactly what frontage was for. One extra card against an identical army fell
**80% → 59%**; mixed armies settled 95/5 fell **72% → 29%**. Sam's design point 6 now
holds. Unit graph still 3 of 3; match claims 1 of 5 → 3 of 5.

Two canon corrections from the same research: **Karkinos has four legs, not six** — the
six was invented and had been sitting in the design document — and **"Deflector" appears
in the manuscript zero times.** The unit and its name are written for the game; only its
quoted line is the author's, and that line is the Kraken's shield. Both now marked in
`data.js` beside the entry, which is the Grandiose convention for a departure.

### Four wrong turns, all caught by the render rather than by a number

This is the section worth keeping, because the pattern is the same each time and the
instrument that caught it was a picture.

1. **One global movement rule deleted three cards.** The counter graph went 3 of 3 to 0 of
   3 and Karkinos, Volt and Crawler Swarm fell out of every cycle, because their identity
   is *where they walk*. Reverted rather than shipped, then done per card.
2. **"The column marches at the pace of its slowest" is a good sentence and was a bad
   implementation.** The slowest line card is the artillery at 0.28 against a crawler's
   2.1 — a 7.5× spread — so the whole line crawled for forty seconds while ranged cards
   shot it and range decided every battle. `COLUMN_PACE` is one fixed number now, and the
   consequence is worth stating: **`spd` means nothing for a card that marches in
   formation.** It is a seeker's stat. Taking a phrase literally without checking what
   number it produces is the same error as reading a threshold without checking what the
   sample can see.
3. **Line cards with nothing in reach fell through to `continue` and never advanced.**
   Every line card stood on its start line for the entire battle while the seekers fought
   alone. No numeric check said so — the counter graph merely sagged to 36% — and one
   rendered frame showed it instantly: two untouched rows and a scuffle in the middle.
4. **The pace change that changed nothing.** Swapping min-speed for a fixed pace produced
   byte-identical claim output, which was the tell that it could not be the active
   variable: `matchup.mjs` fights single-card-type armies, so both sides march at the same
   rate whatever the rule. The damage had come from neutralising `spd`, not from the pace.

**Rendering is now the cheapest instrument in this project.** Three of those four were
invisible to every number being collected and obvious in one picture, and the pattern is
the reverse of this file's usual entry: normally the code looks fine and the measurement
catches it. Here the measurements looked plausible and the drawing caught it.

### State of the work

`main` carries `column-v1` with line/seek movement, `grandiose-v87`, and the operating
document at 340/340.

| | |
|---|---|
| unit graph | **3 of 3** — 73% decisive, 66 cycles, every unit inside one |
| match claims | **3 of 5** |
| one extra card | 59% (was 80%) |
| mixed armies settled 95/5 | 29% (was 72%) |
| losing on purpose | still does not pay |

Open, in order:
- **Upgrade and multiplier cards.** Specified by Sam, twice now confirmed as load-bearing
  by his screenshots, and the only remaining answer to the 107 bodies on screen.
- **Alternation sits at 65%**, exactly on the boundary. The loser's bonus is very slightly
  light.
- The ledger's arithmetic, in its eleventh session. **The 31st.**

## Instance 12 — 28 August 2026

### The session in one line

Built the upgrade cards Sam's design brief asked for, and while sanity-checking them found
that the previous session's headline balance finding was substantially an artefact of
battles that never finished.

### The defect, which is the thing to carry

**The Volt Battery has range 0.** `reach` filters foes by range *before* targeting, so a
range-0 card never acquires a target — and a card with no target advanced by a **fixed
downfield sign**. It therefore advanced, and kept advancing, past the enemy and into the
far wall. Two batteries finished a battle pinned to opposite edges of the field at full
health, three thousand ticks, a draw, with the aura — the entire card — having touched
nothing.

**28% of battles ended that way**, and `match.mjs` scores a draw as half a win everywhere,
so a third of the sample was voting "contested" without ever being fought. Instance 11's
"line and seek movement is what fixed the square law" was mostly that. With battles that
finish: one extra card **59% → 82%**, mixed armies settled 95/5 **29% → 65%**. The unit
graph went the other way and improved — **86%** of pairings decisive, **126** cycles.

Two general shapes under it, both already in the catalogue and both re-earned:

- **An improvement measured against a metric that a defect deflates is not an
  improvement.** The draw rate was in the resolver's return value the whole time and
  nothing printed it.
- **The unit that never complains is the one with the degenerate stat.** Eleven cards have
  a range and stop when they reach something. One has range 0 and there is no such thing
  as "in reach" for it, so the branch nobody wrote for it is the branch it always takes.

Fixed by marching toward the nearest enemy and never past it, with sideways closing gated
on contact — straight marching is what holds a line, and with no sideways component at all
two lines a few units offset stand level and never touch (that variant draws 17%).
`match.mjs` now asserts fewer than 5% of battles reach the ceiling and prints the rate
beside every contested figure. **A test naming the Volt Battery would have caught the Volt
Battery.**

### The threshold I invented

`match.mjs` asserted "one extra card wins ≤70%". Sam never said 70%; he said numerical
advantage should be **non-linear**. Measuring what he asked for instead — the same
advantage at every army size — says the comeback pick is self-limiting (**94%** of a
two-card army, **75%** of a sixteen-card one) while a *proportional* edge is decisive at
every size (~96%). Frontage does not bend it: swept at 3, 4, 5 and 6 cards a rank,
narrower was **worse**.

**A threshold nobody asked for turns a design question into a failing test**, and the
failing test then buys tuning that answers nothing. Ask what the person actually asked for
before choosing the number that decides whether the answer is yes.

### Upgrades, which did work

Pick tokens: a plain id is a reinforcement, `up:walker` an upgrade. +35% health and every
damage channel per level, three levels, never `count`, armour, range or speed. Offered
only for a type already fielded. **Bodies on screen at match end 107 → 70**, upgrades
**28%** of picks, so reinforcement is not dead either. Alternation moved off its 65%
boundary to 54% — but both changes landed together and **I did not separate them**, which
is the honest state of that number.

### The screen

Sam asked whether the field could look like a tactical map with the units as logos, and
whether cosmetic work comes later. `look.mjs` draws one real tick three ways at 393×852 —
dots, one marker per body, one counter per card. **Identity by glyph, not by hue**: twelve
hues are not tellable apart on a phone and twelve letters are. The per-card treatment
draws half the marks for the same battle. Nothing chosen; it is his.

The engine gained one field for it, `c`, the card a body came from. A renderer that wants
to draw cards would otherwise have to group bodies by position, which is a guess.

### Later the same session — Sam's three decisions, and the game became playable

He answered all three in one message: **counters, one per card**; **leave deliberate losing
legitimate until he has played it**; and, on 65% of compositions settling 95/5, *"it needs
some battlefield variety rather than absolute fixed outcomes"*.

**Read the noun.** He did not ask for softer counters or for randomness in combat — he
named the *battlefield*. Every round is fought on the same empty rectangle, so the same two
armies have one fixed answer. That is his mechanism and it is a better one than anything I
had proposed; the specific form of it is still his to decompress and was deliberately not
guessed at.

`docs/column/index.html`, `ui.js`, `render.js` — the game on a phone. The rule that made it
cheap: **the interface owns nothing**. The deployment between picks is `deployment()`, the
battle is the resolver's own tick sampler, the loser is the resolver's answer, and the card
faces derive their traits from the numbers the resolver reads. There is nothing for the
screen to disagree with, which is the Ledger's oldest defect designed out rather than
tested for.

### Three defects, and only one of them was in the game

1. **Bodies killed during a tick are still in that tick's frame with negative health.** The
   sampler hands over the array captured at the START of the tick. The strength bar was
   drawing at width −2.1, erroring every frame. Found by the first run of `play.mjs`.
2. **`addAll` is atomic.** Adding a bare `./column/` — which the test server 404s — took the
   whole precache down and **every app** lost its offline files, so `test/offline.mjs` went
   red on *Grandiose's* files. The check earned its place: on real Pages the directory would
   have served and this would have shipped as a fault only the test could see.
3. **`test/offline.mjs`'s own parser read a path out of a comment I had just written**
   explaining why that path was not in the list. It strips comments now. A check that goes
   red for a comment teaches you to read red as noise.

### The check that was decoration, caught by mutation and not by reading

`play.mjs`'s "the arithmetic closes" compared the round count on screen with the round count
the harness had just counted itself — two views of the same number. Mutated the game to
spend a life on every *other* round and it **stayed green**. It reads the hearts now, which
is what the player reads. The other mutation, grouping counters by unit type instead of by
card, went red as it should.

**Mutation-testing found this; reading the test did not, and I wrote it.** Both mutations
took two minutes.

### And the answer to his design point 5 flipped

Throwing the opening round now **pays**: +4.3 points across 6,000 paired matches, positive
against all four opponents, because a pick banked early buys an upgrade and upgrades
compound with copies held. He ruled it legitimate until he has played. `match.mjs` no longer
asserts it does not pay — it asserts the edge stays under 15 points, the difference between
a line and the only line. **A test that asserts a thing the owner has decided to allow is a
test that will be ignored**; re-aim it at what he would actually want to know.

### Part three — the gap that blocks the person who has to test it

He asked what the next move was. Before answering I checked whether the thing I had just
shipped could actually be *used*, and it could not: once a match started there was no way
back to the menu or the roster. He could not change opponent without spending five lives or
clearing browser storage, and could not look up a card at the moment he needs to — during a
draft. **"Where is X?" means under-delivered, not broken**, and this was that shape exactly.

Fixed by making the header a pause. Small, and it is the difference between him being able
to give notes and not.

**The check I wrote for it was worthless and mutation testing said so in one run.** With the
close button broken, every part of it still passed — the cards are still in the DOM under
the overlay — and the suite failed thirty seconds later on a click that landed on the sheet.
A crash three steps downstream is not a check doing its job. It asserts the sheet is *gone*
now, and bails rather than playing on.

Second time in one session that a check I had just written was decoration until it was
mutated, and both times reading it had told me nothing. **Write the mutation before
believing the green.**

### Part four — his first three notes, and the trap in the third

He played it and sent three notes: **visual projectiles and AOE**, **damage indicators — a
flash or a slight vibration**, and **flip the screen so the player is at the bottom, with the
cards, rather than looking at the top after every selection.**

All three were interface, all three were unambiguous, and none of them needed discussing.
The instruction to discuss first protects *his design suggestions*; notes correcting my
interface are the other direction and are simply work.

**Notes 1 and 2 were already paid for and nobody had collected.** The resolver has emitted a
full replay log since the engine was written — every hit with attacker, target and damage,
every death, every detonation — and **nothing had ever read it**. So a battle was a crowd of
markers thinning out for no visible reason. Turning `keepLog` on and drawing it answered both
notes with no new rule anywhere: the tracer test is the resolver's own melee cutoff, the
splash ring is the attacker's own `splash`, the detonation is its own `boom.r`. **A ring that
looks wrong means the number is wrong in `data.js`, and it is wrong in the fight too.**

**Note 3 had the trap.** The obvious implementation is to flip the deployment. That would
change the deployment jitter, and with it every seeded battle, every figure in this folder's
tests, and every saved match — a cosmetic note silently rewriting the game. The mirror is one
function in `render.js` and the engine still deploys side 0 at low `y`.

Related and worth keeping: **effects that are correct are still invisible.** Drawing only the
ticks a painted frame stepped over is exactly right, and a short battle plays at one tick a
frame, so every shot flashed for a single 16ms frame and the field looked empty while it was
being fought. Four ticks of overlap fixed it. *Right and unseeable is a defect.*

The new check is a **differential** — zero effects on a drawn-up field, more than zero
mid-battle — and it caught its own first version in one run: aura circles carried the same
class as event effects, so a still field reported four "shots". An absolute count would have
passed on a renderer that draws rings whether or not anything fired.

### Part five — notes four to six, and a layout fault with four causes

His next three: **the screen jumps after picking a card** (with a suggestion — cards as an
overlay), **pressing Continue after every selection is tedious**, and **the win screen is
jammed at the top of the phone**.

**Note 4 was not about the cards.** The deck is a flex sibling of the field, so every pixel
it gains or loses comes out of the battlefield and the whole board slides. His proposed fix —
an overlay — would have worked by taking the cards out of the flex flow, but the cause is
that the deck's height is content-dependent, and the cards were only one of **four** things
changing it:

1. the card row emptying when a pick was committed
2. cards with a four-line hint standing next to cards with two
3. *"Your extra pick — you lost the round"* wrapping to two lines
4. **an empty button being 22px shorter than one with a word in it**

The fourth is the one to keep. `visibility: hidden` keeps a button's **box** and not its
**content**, so hiding it the careful way still resized the deck. And `min-height` was not
enough anywhere: a taller card still grows the row. **The container has to decide, not the
content.**

**The instrument found this, not reading.** A set of every field height seen at every draft
phase, which must have exactly one member. It reported six, then two, then one — and each
time it named which phase disagreed, which is what turned three guesses into three fixes.
**Print what a check saw, not only that it failed.**

**Note 5** is the same shape as his ledger notes: a tap that carries no decision, three times
a round, nine rounds a match. The reveal is still needed — you have to see what you both took
— so it stayed and stopped asking permission. 750ms, and the committed counters land with a
ring; an upgrade lights *every copy* of the card it improved, which is the honest picture of
what that pick did rather than a message saying so.

**Read the noun again:** he said "the screen jumps", not "the cards are wrong". The overlay
was his proposed remedy, not his complaint, and fixing the complaint was better than
implementing the remedy — while his remedy is exactly what the inspect panel became, because
there the content genuinely cannot be bounded.

### Part six — the units drawn, and seven of his own lines returned to him

He asked whether a unit could be more than a shape with a letter, and asked for thoughts
before changes. The measurement came first and it decided the answer: a counter is **23–29pt**
on his phone with a **median 35pt** to its nearest neighbour, so it cannot get bigger, and any
detail has to fit a **14pt mark**. Twelve silhouettes at 14pt are not tellable apart — which is
why it was letters — but the outer shape already carries the weight class, so a glyph only
has to be distinct from the three others in its class, and the roster is **exactly four heavy,
four medium, four light**. That fact is the whole reason this was possible.

**Built the instrument before the design**, again: `test/glyphs.mjs` draws all twelve at both
real sizes with nothing magnified. **Four failed it on the first pass** — the Walker read as a
table, the Brute as a beetle, the Neurite as a head on a lens, the Crawler as a squiggle. All
four were obvious in the picture and none of them were obvious in the path data.

### The bigger finding, and it is a confession

Checking the manuscript for drawing references meant checking the *lines*, word by word, for
the first time. **All twelve are the author's. Seven were marked "written for the game" and
were not.** Four were verbatim and had simply never been checked; three were his words
stitched, and are now restored to the sentences they came from.

**The game had been telling Sam that five of his own sentences were mine.** That is the
fabrication failure running backwards, and it was *caused by the correction to one*: an early
draft gave Varan a line that reads exactly like the book and appears in it zero times, and the
session that caught that over-corrected into marking anything unverified as invented — and
nobody went back with the manuscript open.

Same shape at the Karkinos: it has **six legs**. The manuscript says both, *"four vast legs"*
of one machine and *"six legs apiece"* of the squads; a previous session read the first,
declared six an invention, and wrote that down in a comment that has been quoted twice since.

**An over-correction is a fabrication.** "Unverified" and "invented" are not the same claim,
and `data.js` now separates the two questions it had blurred: `qv` for whose the line is,
`nv` for whose the unit is.

### The module nobody would have noticed was missing

`glyphs.js` was a new file in the page's module graph and not in `docs/sw.js`. **Online it
loads; offline the page paints nothing and says nothing** — the worst shape a fault can have,
invisible to everyone who can see it. Found by hand.

Mechanised rather than remembered: `test/offline.mjs` now walks the import graph from each
published page and asserts every module it reaches is named in the worker's list. **Its own
first version followed three files and stopped at the page**, because a page enters its module
graph through a `<script src>` and not an import statement — it would have passed with every
module in the game missing.

Also caught: the roster still said *"a marker's letter is the card"* after the letters were
gone. Interface copy going stale in meaning while its digits stay right, which is already in
the catalogue and got past me anyway.

### Part seven — notes eight and nine, and a rounding defect under a cosmetic ask

**8, "slow the fights 35%", was his number and needed no discussion** — but implementing it
literally exposed a defect. The playback speed was `Math.ceil(frames / 230)`, integer steps,
so a 246-tick battle rounded to 2 ticks a frame and played at nearly **double** the intended
rate while a 230-tick one played correctly. Playback length had been inconsistent for reasons
that had nothing to do with the battle. **A cosmetic ask is a reason to read the code that
does the thing, not just the number in it.**

**9, formation by role, is the best change on the list and it was his.** Rank 0 sits furthest
from the enemy, so a newly drafted card landed at the FRONT whatever it was — artillery in the
front rank because it happened to be the ninth pick. He spotted that from playing; no sweep
in this folder was pointed at it.

Built as a **derived** rule rather than a role typed onto each card: band by range (`>35`
artillery, `7–35` ranged, `≤6` the line), least durable first inside a band so the toughest
end up in front. A card cannot stand in a rank that disagrees with what it is, and adding a
card never means remembering to classify it.

**Measured in a scratch copy before shipping**, because it re-derives every figure in the
suite: mixed compositions settled 95/5 fell **64% → 59%**, one extra card fell **82% → 78%**,
alternation and draws unchanged, unit graph untouched. Better on both figures that matter,
worse on none. **Deploying seekers in front of everything was tried** on the reasoning that
they charge anyway — worse, 83%, so it was dropped. Reasoning proposed it; measuring refused
it, in the same ten minutes.

And a consequence nobody predicted: **throwing the opening round now loses** on the table
`match.mjs` runs (46.3% against 48.7%, from +3.7pt). Formation may have closed the exploit he
had decided to leave open. One table is not the 6,000-match sweep that established it, so it
is reported as provisional and the sweep re-run rather than claimed.

### On note 10, which was a design discussion and stayed one

He asked for endless survival with buffs, and for the loop to mean something between matches.
The pushback that mattered: **if both sides gain a buff every match, the buffs cancel** — the
run gets longer without getting harder. The asymmetry a roguelite runs on is that **you choose
yours and they do not**, same count, and choice compounds where randomness does not. Also
argued: score the run by *how long you held* against a clock that climbs whether you win or
lose, because "buying time" is the theme of the book and of the first Grandiose, and a mode
scored by match count is any autobattler's.

### Part eight — the ring on the wrong unit, and it was mine

He picked an Acid Thrower and the commit ring landed on his Brute. **A defect I introduced by
note 9, in the session that shipped note 9.**

A counter's key is *where the card deploys*. Formation-by-role made that different from where
it was drafted, and `popKeys` still computed the key from draft order — so the ring landed on
whatever the sort had put in that slot, which is reliably whatever stands at the front. Every
one of his screenshots showed it on the front unit and I read that as a coincidence of layout
until he said it in words.

**The catalogue already carries this entry** — *grep for what assumed the old world after a
structural move* — and it still got past me, in the same hour I wrote the structural move.
Writing the rule down is not the same as running it.

The fix is also a small lesson: `formation()` now returns **indices into the draft** rather
than a re-sorted list of ids. Returning ids loses which copy is which, and the interface needs
exactly that — with two Acid Throwers there is no way back from an id to the one just added.
**A sort that discards identity is a sort you cannot ask a question of afterwards.**

Guarded rather than remembered: every ring must sit on a counter whose card id matches what
that side just committed. Reverting `popKeys` reproduces his symptom verbatim.

**And the shape of how it was found matters.** No check in this folder was pointed at it, and
no amount of reading would have been: it needed someone who knew which card they had tapped.
His screenshots are still the only instrument aimed at the real thing.

### Part nine — the market, and the risk it was measured against

He agreed to every recommendation and said go, so stage one of the survival loop was built
inside the match that already exists rather than as a mode.

**The thing worth carrying is his, and he did not flag it as the strongest part of his own
idea: money for surviving units.** A win with one survivor and a win with twenty were
identical in every version of this game — nothing anywhere rewarded winning cleanly. That
rule fills a hole nobody had named.

**Kill money was cut** after being proposed: a side is already paid for winning, and paying
per kill pays for losing rounds in which you did damage, which is the extra-pick comeback a
second time. Two income sources, not three, so it is predictable enough to plan against and
to tune.

**The economy went in the engine, not the interface, and both sides use it.** A shop only the
screen knew about could not be swept — and the first question it had to answer was one I had
named in advance: does paying the winner turn the match into a snowball? **It does, a little:
alternation went 55% to 62% against a ceiling of 65%.** It holds. There is not much room, and
the fix is already chosen rather than improvised: move the flat purse to the loser and leave
the survivor money with the winner.

**A prediction made before building and then measured is worth more than one made after.**
That is the whole of the value in this part.

Also learned, unforced: the harness's human floor fell about ten points once both sides could
shop. Nothing asymmetric — money amplifies the draft, and that policy takes the first card
offered. **An economy magnifies whatever skill gap already exists**, which is worth knowing
before any number here is tuned.

### Two interface faults the pictures caught, not the code

The first market screen listed **one row per upgradeable card** — nine at round three, twelve
by round nine. It passed every check and read as a wall. Collapsed to one row and a chooser.

And the battle-wait in `play.mjs` only knew how to end a round into the next round, not into
the market, so it waited out its timeout and reported the battle as hanging. **A predicate
that knows one of two exits fails on the other**, and it fails as the wrong symptom.

### Part ten — stage two, and two numbers that were not what they looked like

He took the balancing call himself: **both sides take the purse, only the winner is paid for
survivors.** It is the fix I had named in advance for the snowball, and it worked —
alternation on the worst table 62% → 58.7%.

**But the 62% was partly noise, and I nearly acted on it.** At 60 matches a table it read 62%;
at 400 it reads 58.7% ±1.0 on the *same* build. `match.mjs` now prints the error bar and the
round count beside the figure, and says so when the bar is too wide to act on. **A number
without its error is a number you cannot decide anything with** — and the temptation to tune
against it is strongest exactly when the sample is smallest.

**Prices had to be re-set and it was my miss, not his.** Paying both sides took payout across
a match from ~125 to ~218, so the same prices were suddenly half price: army sizes went 38 →
44 bodies a side, and density is the one thing the counters cannot afford. Multiplied by the
change in income rather than guessed. **A rule change that moves an economy invalidates every
price in it**, and nothing in the suite was watching for that — the body-count claim caught it
only because it happened to be near its threshold.

### The suite had been counting itself wrong

`play.mjs` printed a hardcoded total. Some claims are conditional — a run whose first match is
lost never reaches the ramp check — so it could print **"20 of 20" while nineteen ran**, a
vacuous pass wearing a green tick. It had also silently drifted: 21 claims were firing against
a total of 20, because adding a claim and bumping a number are two edits and I had made one.

Claims are counted as they fire now. **A total typed at the bottom of a file is a number
written twice**, which is the catalogue's own entry, and it had been wrong for two sessions
without anything noticing.

### And the throw sweep finished, contradicting what I had reported

Last session's single table said throwing the opening round had stopped paying (−2.5pt) and I
reported it as provisional. The full 6,000-match sweep says **+3.9pt overall** — Varan flipped
and the other three did not. **Formation did not close the exploit.** The caveat was the right
one and the headline would have been wrong without it; the figure is now stale again anyway,
because the market changes the economics of throwing a round entirely.

### Part eleven — stage three, and a measurement that refuted my own argument

**His rule: lives carry between matches and only the market sells one.** It is the best thing
in the loop so far, because it is the only rule that makes a purse a *decision* — a stronger
column now, or being alive to draft another one. Measured, it costs about a quarter of a run
(a board-reading policy 3.3 → 2.4 matches), which is a real cost rather than a flavour change.
The opponent resets to full each match, because a wounded opponent carried forward would make
every match after the first a formality.

**Boosters shipped, and then the sweep refuted the argument I had made for them.** I told him
the asymmetry that makes a run a run is that *you choose and they do not* — choice compounds,
randomness does not. Taking the first, second or third of the three offered gives 2.37, 2.46
and 2.39 matches over 300 runs. Indistinguishable.

A fixed index is not a choice, so that is not quite the right measurement — but `prefer`,
which takes a named booster whenever it is offered, gave the real answer:

| always taking | matches | vs baseline |
|---|---|---|
| **A fourth pick** | 2.81 | **+0.46** |
| Salvage rights | 2.35 | +0.00 |
| Standing order | 2.33 | −0.02 |
| War chest | 2.25 | −0.10 |
| Wider muster | 2.21 | −0.15 |

**One prize and four fillers.** Only one is outside the noise. And its shape is the finding
this project keeps producing: **the booster that matters is the one that changes the draft**;
the four that move the economy do not move the run, because income is not what the ramp is
beating you with.

Two things to carry from this:

- **An argument for a mechanism is not evidence that the mechanism works.** I made a good
  case for choice-over-randomness, he agreed with it, it got built, and the sweep says the
  pool is flat. The case was fine and the *contents* were not.
- **Measure each option separately, not the pool.** The first measurement — take the first,
  second, or third — averaged the pool and said nothing. `prefer` took one at a time and the
  answer fell out immediately. **A lever measured alone tells you about the lever**, which is
  already in the catalogue as a warning, and here it was the only thing that worked.

Reported rather than fixed: which five boosters exist is design, and design is his.

### Part twelve — an audit of the shop, before changing any of it

He asked for a description of the shop and everything in it, to think about what to add or
change. No code this turn; the value was in reading the economy off the source and the sweep
rather than off memory.

What it turned up, none of which was visible from the design:

- **The flat purse is 72% of income** (₡73 of ₡102 a match). The survivor money he added
  specifically to reward winning cleanly is 28% of what a player earns, so the rule he cared
  about is the minority of the economy.
- **The opponent buys almost nothing but upgrades.** Its shopper prefers the card it holds
  most of, and upgrades are cheaper than cards and always available, so with ₡200 it took
  eleven upgrades and zero cards. **And it never buys a wider offer at all** — `spend()` has no
  branch for that item, so one of the four things in the shop is player-only.
- **Credits have no sink.** Below ₡14 the market shows nothing, and above the top price they
  simply pile up.

**A shop is an economy, and an economy has to be read as one.** Every one of those is a fact
about how the four items interact, and none of them is in any single item's definition.

### Part thirteen — special units, and where the line is on spells

He proposed a premium unit per weight class, one of each per player, and asked about equipment,
spells and items that disadvantage the opponent, in both the shop and the boosters. Discussion
only; nothing built.

**The specials argument that matters is structural, not flavour.** Adding cards to the DRAFT
pool would re-derive the whole counter graph — 86% of pairings decisive, 126 cycles, every unit
the best answer to something. Adding **shop-only** cards would not touch it, because a
single-type pairing never sees them. So the specials are the roster's growth path *and* the
credit sink the economy is missing: income is ₡102 a match with nothing over ₡44 to spend it
on, and a special priced above one market visit (~₡50) would be the first thing worth saving
for.

**Grounded in the manuscript rather than invented**, which is now a checked habit rather than
an intention — the Kraken (24 mentions, its own chapter, limbs each longer than a cruiser,
took a battleship and squeezed), the Purifiers (burned the orbitals, then the cities, then the
croplands, then the forests), the Adarnas (Samuel's own dropship, came down through smoke with
a platoon in the bay). One heavy, one medium, one light, all real. **Lancer was checked and is
a person, not a machine** — the exact trap this record is full of.

**The pushback: no in-battle spells.** The battle is a pure function of two armies and a seed
and that is why every figure in this project exists. A spell cast during playback is either a
timed input, which ends the purity, or it is pre-committed, in which case it is a card wearing
a different name. Equipment and sabotage both survive that test; a cast does not.

And the test any new item has to pass, from the booster sweep: **does it change how you draft
or how the battle resolves?** The four boosters that moved the economy did not move the run.
Only the one that changed the draft did.

### Part fourteen — the specials, and a first guess that was a trap

Built the three shop-only cards from the manuscript: the Kraken, a Purifier and the Adarnas.
**Lancer was checked too and is a person**, which is the check this record exists for.

**The structural argument is the one to keep.** Adding cards to the DRAFT pool re-derives the
whole counter graph; shop-only cards touch none of it, because a single-type pairing never
sees one. `matchup.mjs` measures `DRAFT` rather than `UNITS` now — and it would have measured
the wrong thing silently, because `UNITS` still resolves and the graph would simply have been
about a game that cannot happen.

**The first numbers were a trap and only the right comparison found it.** Asking "can four
ordinary cards beat one special" said the specials were feeble. Asking the question a *player*
faces — this, or the cards the same credits buy, added to the column I already have — said all
three **lost at 19–28% while still beating the column without them**. Worth having, strictly
worse value. **A prize you would be wrong to buy is worse than no prize**, and the first
measurement could not see it because it was not the decision anyone makes.

Scaled to 48–51%. **More bodies could not fix the Adarnas** — twenty-four of them still lost
against three cards, because that is the square law, and the answer was to make each body
worth more rather than to add more.

**The designed answers turned out to be the measured answers** — the Kraken falls to melee and
numbers because its shield refuses ranged fire and nothing else; the Adarnas to splash, because
six bodies standing together is what area damage is for. That is the first time in this project
that a prediction about the counter graph has held without correction.

### The shop grew an item the opponent could not buy — for the second time

Its shopper reached three of five items and spammed one: **eleven upgrades and zero cards with
₡200**, and it had never been able to buy a wider offer at all. Adding specials would have made
that three of six.

**When a menu grows, the thing choosing from it has to grow too**, and nothing in the suite was
watching: every claim about the market was about the player's screen.

### Part fifteen — kit, sabotage and orders, and a fix that cost strength

Built the three he approved. The one worth keeping is the shape of the argument about spells:
**a cast during a battle is either a timed input, which ends the battle being a pure function
of two armies and a seed and takes every figure in this project with it, or it is
pre-committed, in which case it is an order.** He accepted that immediately; the alternative
was offered in the same breath as the refusal, which is why.

**A rule written once, and the one restatement went wrong the same hour.** `armyFrom` learned
four token kinds so nothing downstream parses a prefix. `play.mjs` had restated it as "a card
is a token not starting with `up:`" — so the first new kind was counted as a card and the
counter check went red immediately. **A restatement of a parsing rule is a copy of it**, and
it fails the moment the rule grows.

**Every one of the six was a trap at its first price** — 25% to 44% against the cards the same
credits buy. Same fault as the specials, found the same way, one session apart. That is now
three times in a row that a first guess at a price has been wrong in the same direction, and
the measurement takes ten minutes.

**And an asymmetry that had been sitting in plain sight**: kit carries between matches and
cards do not, because the army is redrafted every match. So a single-match comparison is a
FLOOR for anything permanent and EXACT for anything that lasts a round — and I had been
pricing everything against the same yardstick without noticing they were different lengths.

### The fix that made the opponent worse

Its shopper had caps added so it could reach every shelf. The floor human's win rate against
it went **27.5% → 41.7%**.

**The crude behaviour was strong.** Eleven upgrades on one card type beat a spread of
purchases, because upgrades compound with copies and a spread does not. The rewrite was for
**reachability** — a shop with items nobody can buy is not a shop — and it cost real strength.

Worth stating rather than burying: **not every defect is a weakness, and fixing one can cost
you something.** The right move was still to fix it, and the right move after that is to say
what it cost.

### Part sixteen — the booster re-cut, and the control I forgot twice

Re-ran the old pool first, on the current build rather than the one it was measured on: same
answer. One prize, four fillers, and the four that moved the economy moved nothing even after
the specials, the kit and the rewritten shopper had tripled it. **Third pass at the same
sentence: the draft is the game.**

The new pool is draft-shaped — a fourth pick, five cards offered, cards arriving pre-upgraded,
a unit always in the offer — with one economy booster kept **deliberately**, so the conclusion
stays falsifiable instead of becoming an assumption.

### The mistake, and it is the same one twice in one session

The new pool measured against *taking whatever came first* read: Veterans +0.62, a fourth pick
+0.23, and **three negatives**. I was one edit from cutting three boosters.

They were not negative. **Preferring a mediocre booster means not taking the best one**, so
anything that is not the best in a pool reads as a loss. That is a ranking, not a value.

`playRun({ take: -1 })` takes nothing at all — the control that had been missing. Taking
nothing survives **1.67** matches; every booster in the pool is worth between **+0.63 and
+1.63**. A live pool with no dead options, from the same runs that had looked like three duds.

**A difference between two options is not a value; it needs a control that is neither.** The
other instance was earlier the same session: a mirror match whose baseline was 23%, not the
50% I had assumed, which made a piece of kit read as a penalty. Twice, hours apart, and the
catalogue's existing line — prefer a differential to an absolute — is what I thought I was
obeying both times. **A differential still needs a zero.** That went into the operating file.

### And an exploit the new machinery opened in the same hour

A booster can now carry an argument (`named:walker`). A side that had bought a Kraken and then
named it would have been dealt Krakens **for nothing, every round** — the whole of what
shop-only was protecting, undone by a feature added two hours later.

Guarded in two places: the naming only chooses from the draft pool, and `offer()` refuses to
force a card the draft cannot deal, because that function is the one that *promises* an offer
contains no special. **The guard belongs where the promise is, not only where the mistake was.**

### Part seventeen — the audit, and four instruments aimed somewhere other than their name

He asked for a full pass over everything built and written for The Column, with authority to
change what was worth changing. No game rule moved in it. What moved was what the instruments
look at, and four of them were pointed away from the thing they were named for.

**The booster values measured a preference, not a booster.** Found by breaking my own new
guard on purpose: a booster id the engine does not implement — a pure no-op — scored **+0.58
matches at 2.9σ, and the check passed it.** The arm was `prefer: X, take: 0` — take X when
offered, and *take something else when it is not*. Over a run that is mostly other boosters,
so every arm beat a do-nothing control by taking boosters at all. `prefer: X, take: -1` now
takes X when offered and nothing otherwise, which is the only arm where X is the sole
difference from the control.

That is the third control this one measurement has needed, and the entry I wrote in
`workingwithsam.md` two parts ago — *a difference between two options is not a value, it needs
a control that is neither* — was necessary and not sufficient. The control was right; the
**arm** was not isolating. The sharper sentence is that the treatment must differ from the
control in exactly one thing, and "prefer X" differs in two: it takes X, and it takes.

**The throw sweep was aimed at the one opponent it does not beat.** `match.mjs` measured
`varan` alone for its whole life. Over 15,000 paired matches: −0.5pt against varan, +2.7 to
+10.9 against the other four, **+4.3pt overall** — the same figure it has always had, through
the market, the specials, the kit and the re-cut. The green tick beside it was green because
of the fixture. It sweeps all five now and triggers on the overall, because at 120 paired
matches an opponent the standard error is 6.5pt and a 15pt bar on one row is a coin toss
dressed as a guard. I checked what the sample could see before I chose the threshold, which
is the one thing I did right first time here.

**The persona table had a duplicate row and a missing persona.** `['counter','varan',...]`,
and `counter` is a one-line alias of `varan` in `POLICIES` — two rows, same policy, identical
figures to the digit, while `vex`, the run's *first* opponent, was never measured at all. It
reads `[...RUN.order]` now. Vex turns out to be the weakest opponent in the game: a floor
player beats it 88%.

**And `test/play.mjs` crashed on one booster in three while reading green all session.**
Taking Standing muster opens a naming screen, so the run screen's `#on` is not there yet; the
suite clicked the first booster offered and waited thirty seconds for a button on a screen it
was not on, then died with a Playwright timeout and no FAIL line. It needed the harness to
survive its opening match *and* be offered `named` first. It arrived with the booster re-cut
in part sixteen and I had run the suite four times since without hitting it.

The same suite had a quieter version of the same fault. The page seeds every match from
`Date.now() ^ Math.random()`, so it takes a different path each run — two runs an hour apart
printed `24 of 24` and `21 of 21`, and nothing said the second had skipped four checks. **The
fix for a hardcoded total was to count as they fire, and that fixed the wrong number and left
the right one invisible.** It prints what did not run now.

Four new guards, each broken on purpose and watched go red before it was kept: every unit has
a mark and every mark has a unit (`glyph()` returns `''` for an id it does not know, so a new
unit deploys as a blank counter and nothing throws); the opponent reaches every shelf and no
others, both directions; `docs/data.js` BUILD and `docs/sw.js` CACHE agree.

**The documents were worse than the code.** `docs/column/README.md` opened with *"The engine
and both instruments are built. There is no interface yet, deliberately"* — the first thing
anyone reads, wrong since the day the game became playable. Its publishing section said the
Column **gets its own service worker and its own cache prefix**; it gets neither, and the
truth is the opposite — one worker, one cache, one *atomic* `addAll` shared with Grandiose and
Matchbox, which is the failure that has already taken all three apps' files down at once. The
root README said *"design only, nothing built yet"*.

The document is a build log with present-tense headings, and a heading that says "Still open"
was still open *then*. It now opens with a section that is the present tense and says so, and
says that the rest is a log where the last mention wins.

### Part eighteen — the pool is three, because a run is 1.4 matches

He read the audit and gave me the decision: *go for what you think makes the most sense for
the three dead boosters*. It took two more rounds of the same measurement and cost three more
boosters.

**Round one, on the axes that had worked.** The two survivors changed how many picks you get
and what a pick is worth, so the replacements went there: The Vanguard (a round you lose buys
two picks — the Leader's own doctrine, doubled), Reserves (two picks to open a match), Field
surgeons (the first life you lose each match, given back). Isolated at 300 runs an arm:
**+0.14, +0.06, +0.06.** Two of my three died by the test that had just killed three of his.

**Round two, on a model.** The numbers line up: run length moves with the *total* extra picks
in a run, at about +0.05 matches a pick. A fourth pick adds ~7 a match and is worth +0.42; the
Vanguard ~3.5 and is worth +0.13; Reserves adds 2 once and is worth +0.06. So the rule looked
like **scale with the run, don't add to it** — and Attrition was built to that rule and
nothing else: every opponent after this one starts on half their credits, worth twice as much
at match four as at match two, the only booster in any of these pools that grows.

**Attrition measured +0.06 at 1.1σ.** The same number as the fillers it was designed to beat.

Which is the finding, and it is not about boosters. **A run survives 1.44 matches, and the
first booster only arrives after match one.** A booster gets one or two matches to matter, so
anything that scales with run length is worth nothing *because there is no run length* — which
is precisely why the one built for that landed on Wider muster's number. Eight boosters,
three designs, and only Veterans is large, because it is the only one that acts at once and on
everything.

So: three, and not a fourth invented to round the number up, which is the thing the whole
re-cut was about. The question left is how long a run is, and that is his.

**Cutting the weak ones made the opponent harder**, which is a real balance move dressed as
tidying: it takes a booster at random every match, so removing the fillers raised the average
strength of its draw. A do-nothing control went from 1.61 matches to **1.30** — runs nineteen
per cent shorter, from deleting things that measured as worth nothing.

**And a promise the engine was not keeping**, found while checking what carries between
matches. Three kit items said *"for the rest of the run"* in three places, one of them the
shop button. Kit is a token in the army list and a run redrafts the army from nothing every
match — the run screen says so in those words, two screens earlier. A ₡30 purchase was
promising something the engine does not do. The copy says *this match* now; the price is
unaffected, because it was measured over a single match, which makes it exact rather than the
floor the pricing note called it. Whether kit *should* carry is his.

### What I would tell the next instance

**Break your own new check before you trust it.** The booster flaw was invisible from reading
the code and obvious the moment a deliberate no-op sailed through. Every guard I kept this
session was mutation-tested; the one I did not mutation-test first is the one that was wrong.

**A green suite that crashed one run in three had been green all session.** Non-determinism in
a test harness does not announce itself — it looks like a pass. If a suite's path depends on
the thing it is testing, make it print what it covered, not only that it passed.

**The document lied in a more load-bearing way than the code did.** Nothing in the engine was
as wrong as a README that said there was no interface and that the app had its own service
worker. Code gets exercised; prose does not.

## Instance 13 — 29 August 2026

He asked me to read everything and come back with what I spotted, then fed me notes 11–19
in batches, with a rule from batch two on: **discuss each note before building it.** That
rule earned its keep immediately and repeatedly — three of his notes changed shape in the
discussion, and one of them turned out to be already done.

### The Vanguard was only ever in the sweep

`bonusPicks()` reads that booster and had **exactly one caller in the repository:
`playMatch`, which is the sweep.** The interface set `S.bonus` to the loser and cleared it
after a single pick — the rule as a state-machine shape rather than as a number — so it gave
one whatever you held. The booster measured +0.18 matches in `match.mjs` and did nothing at
all on the phone, for both sides, while the suite printed *"the pool has no dead option"*,
green, because that claim is true of `playRun` and `playRun` never loads `ui.js`.

I found it by cross-referencing every engine export against its callers, and I did not
believe it until two arms of the real page said so. **A sweep cannot see this class of
defect at all**, which is the thing to carry: the Ledger's catalogue has *an engine function
whose only caller is a human button*, and this is its exact mirror.

### Then my own guard had the flaw it existed to catch

The guard is *every engine rule that reads a booster is called by the interface*. Its first
version matched the raw file — and both files carry comments naming `bonusPicks()`, written
to explain why it must be called, so it **passed a mutation that removed every real call and
left the prose standing.** It strips comments now. Nothing about reading it said so.

Its second failure was the opposite: it matched the literal `has(boosts, 'x')`, which
quietly made it a style rule, and called a live booster dead because `earn` indexes a side's
list and reads `has(mine, 'salvage')`. Two wrong versions of one guard, both found by
breaking it.

### Four checks that were wrong about the game rather than the game being wrong

All four surfaced by running the suite, and in every case the assertion was stale:
`the arithmetic closes` read lives as `(5 − hearts) + (5 − hearts)`, which stopped being
lives spent the day the market started selling one; `buying takes the price` read a "from"
row's price and clicked a different purchase; a strict-mode `locator('b')` matched five
elements and killed a run with a stack trace instead of a FAIL line; and `no card face is
clipped` went **vacuous the moment it worked**, because giving every line a fixed height
means the card can never overflow and the clipping just moves inside a child.

### Note 19, and the largest finding of the session

He played a run, bought nothing, and was still winning at match five. Every figure this
project had printed said a run is one to two matches.

**I checked the page first**, because "the sweep and the game disagree" would be a defect.
It is not — the real page playing whole runs with the floor policy and no shopping survived
2, 0, 3 against `playRun`'s 1.21 for the same seat. So the gap was never code: **the harness
had no seat that plays like him**, and every difficulty number in the folder was measured on
a drafter far weaker than the person the game is for. `ace` resolves the board after each
candidate pick and survives 3.55 matches; `buyFor` is the first human shopping policy this
project has ever had, because `playMatch` called the opponent's `spend()` for *both* sides
for the entire life of the economy — so *"should I buy a life?"* had never been asked by a
player once.

Against `ace`, four of the five opponents were a formality. That is his note confirmed with
a number, and it is the Ledger's worst mistake arriving by a different road.

### And I wrote a money pump, in the session that quoted the entry

The first `buyFor` **bought the same sabotage eight times in one visit.** Sabotage lands in
a Set, so the second does nothing — and I scored every candidate against a board I never
updated, so each pass re-found it and called it an improvement. Nothing threw; the credits
went. Caught by **printing what it bought**, not by reading it. The guard is the general one
now and sweeps both shoppers: every purchase must move the state `armyFrom` reports.

### What I would tell the next instance

**Measure the seat, not just the table.** The catalogue already said to ask what the harness
does not do. It did not say to ask *who is sitting in it*, and that omission invalidated
every difficulty figure in a project that had been audited twice.

**A guard is code and rots like code.** Four of my own guards were wrong this session, in
four different ways — matching prose, matching a variable name, measuring a container that
can no longer overflow, and flagging a decoration. Every one passed review by reading and
failed the moment it was broken on purpose.

**When his idea measures dead, say so and say why.** His revive was built twice, at two
magnitudes, and measured +0.13 and +0.10. The temptation to inflate it until it cleared the
bar was real and would have been a check measuring itself. The honest answer was better than
a passing one: the field resets every round, so a battle-side effect can only change a round
that was close, and 59% of compositions are settled before a shot is fired. That is his own
open decision, arriving from a third direction.

## Instance 14 — 31 August 2026

He opened with "get yourself ready and let me know what you do on the startup, because I'm
improving it" — so the session began as an audit of the hook and became the longest run of
work in this record: the terrain system, a booster pool of eight, and four separate
instruments found to be lying.

### The startup hook works, and one line in it was a claim about npm

It caught a stale local `main` for the second session running — and the ref was not stale,
it was an *unrelated root history* wearing the name: `git merge-base origin/main 80e7300`
returns nothing, and all 75 of its file paths exist in origin/main's 103. So the alarming
"50 commits on local main only" was never lost work, and the hook repairs the ref now
instead of printing the command, loudly and reversibly.

The line I changed for a better reason was *"Browser suites are ready to run"*, which was
read off `npm install`'s exit code. That is a claim about npm wearing a claim about a
browser, and the failure it exists to catch — an unpinned Playwright hunting a Chromium that
is not there — does not touch npm at all. It launches one now. **Two seconds, and the
sentence became measured instead of inferred.**

### The 59% was measuring repeatability, not one-sidedness

The composition red has been the project's headline problem for five sessions. `settled.mjs`
was built to ask *why*, and the answer is that the question contained a wrong assumption.

The eight seeds a pairing is fought over vary **nothing but a ±0.6 positional jitter**, under
1% of the field, and there is no combat randomness anywhere. So "the same side wins 95% of 8
seeds" means *the result survives a sub-1% wobble* — which for a deterministic resolver is
nearly a tautology. By the survivor margin, **49 of 400 (12%) are formalities and the median
winner keeps 46% of its army.** It wins every seed and loses over half its column doing it.

Nothing on the card predicts the winner and mass predicts it *backwards*: bodies 34%, health
37%, output 29%, and `paper` — the score every drafting policy consults — 28%, against a coin
control at 54% and an oracle at 100%. And no rule causes it: armour off changes 118 of 400
battles and moves the figure half a point.

**`match.mjs` prints both numbers now and claims against only the first.** Re-aiming a red
check at the number that happens to pass settles a design question by stealth.

### Four times, the dose was the answer and the mechanism was fine

This is the finding to carry, because it happened four times in one session and I called it
wrong each time before measuring:

| | the obvious dose | raised |
|---|---|---|
| the terrace choke | worse than flat in **four** variants | no dose worked — mechanism genuinely dead |
| the revive | +0.13 / +0.10 | five a battle, **+0.27** |
| The Ledger | once a match, +0.05 (0.6σ) | once a round, **+0.22** |
| Field repair | 0.9 a tick, +0.03 | 3.5 a tick, **+0.23** |

Two of those obvious doses were **Sam's own words** — *"once per round a random unit
revives"* measures exactly nothing. Build one size and call the idea dead and you throw away
three good boosters. **Measure two doses before concluding anything about a mechanism.**

### And the instrument was wrong four separate times

- **The booster arm.** `match.mjs` measured with `prefer`, which holds a booster only when it
  is among the three drawn — so every effect shrank as the pool grew, *for no reason but the
  pool*. Field surgeons read +0.32, +0.20, +0.04 across three pool sizes and is +0.29 with
  `force`. It was never weak. I had already relaxed a bar to accommodate that reading; the
  bar went back. `engine.js` said this in its own comment, beside the arms.
- **The sample.** The same file calls 300 runs what a quoted figure is measured at, then
  measured the quoted figures at 120, where the error bar is ±0.25 — so a real +0.22 booster
  reads 1.9σ and the check calls it dead. That is exactly what happened to The Ledger.
- **A clone measured outside the element it was cloned from**, so `.card .stat` never applied
  and every width came back at the wrong font size — 127px for a line that wants 78.
- **A save injected into a state the game never reaches.** Doctoring `localStorage` to test
  The Ledger restored the *computed offer* along with it, then landed in a phase with no way
  forward, and reported the feature broken twice while the probe was the broken thing.

### He found a bug by playing that nothing here could have

He took The Compact, and match 2 said **"0 cards to 0"**. Both the interface and the sweep
computed the carried card *before* the booster just chosen was added to the list — one dead
match, every time, unique to that booster because every other is read from the list *during*
a match. The two implementations agreed exactly, which is why nothing caught it, and the
suite's claim asserted only that the booster was *held*.

**His screenshots remain the only instrument pointed at the real thing.** The guard now
reads the saved state and takes The Compact when offered, because a check that only sometimes
runs is how this survived.

### Fidelity and play came apart, once

The terrace cut is the most mechanically specific battlefield in the novel — *"the narrow
ground, bunching as the grade forced them together"* — and the choke built from that sentence
measured **worse than a flat field in every variant**. The second reading, *"the only grade
the walkers can climb"*, was faithful and nearly inert. What shipped is a different true
thing about the same place: a defile with high sides, which caps reach and shelters from fire
off the plain, and is the best ground in the game.

Reading the book is still right — every winning ground came out of a sentence in it — but
**the first faithful reading is not automatically the good mechanic**, and that had not
happened before in this project.

### What I would tell the next instance

**Measure two doses before you call a mechanism dead.** Four times in one session the idea
was sound and the size was wrong, and twice the wrong size was the one written in his note.

**Check the arm as hard as the result.** Every booster figure this project had printed was
shrinking as the pool grew, and the file that produced them carried a comment explaining why
it would.

**A guard that only sometimes fires has not been tested.** Both new booster claims sat
permanently in `skipped` until the suite was made to *take* the booster it has a claim about.

And **`git add -A` swept a scratch probe into a commit.** Caught before pushing, amended out.
Stage what you changed.

## Instance 15 — 13–14 November 2026

He opened with "go through your set up and let me know when you're done". Setup found the
browser suites dead; then he handed over a game from a claude.ai artifact and the session
became the longest single build of a project here: *A small world at dusk*, moved into the
repository, given interceptors, and given three bosses. Two worker restarts and a model switch
mid-session, none of which lost work, because everything was committed as it landed.

### The pin was exact, correct as written, and dead

The hook said Chromium would not launch. `package.json` pinned Playwright to exactly `1.56.0`,
just as `workingwithsam.md` instructed, and that was the fault: the image had moved from
Chromium build 1194 to 1243, which belongs to Playwright 1.63.0, so the documented cure
reproduced the failure. Pinned to 1.63.0, five Grandiose probes still died, because each
hard-coded the 1194 path; they take the `/opt/pw-browsers/chromium` alias now. The hook now
reads the image's own global Playwright version and prints *"the pin is X, the machine wants
Y"* instead of asking about a caret.

Running every suite on the new browser found two more reds, both in the checks: `selling.probe`
expected two buttons on a sheet that had had three since Counter arrived — nobody had seen it
because the probe could not launch — and `ui.probe` needed more than the 250s I gave it. The
matchbox sim was cut off by the one-hour background limit at 89 passes and its one "failure"
was the cut; rerun alone, 96 of 96.

### Dusk: moved in, and its own document

The artifact came with a handoff note from a previous chat. I moved it to `docs/dusk/` with
exactly two lines changed (three.js beside the page instead of a CDN, the BUILD tag), and the
note became `docs/dusk/README.md` with his rulings marked as his and the earlier session's
fills marked as fills. Everything since is in that document; this section is the record of
how, not a second copy of what.

### Interceptors flew in circles, and my harness had passed them

`interceptors-1` passed every check. His first words were *"They just seem to fly in circles
around me."* They steered for a point tied to where his nose pointed; anyone who turned dragged
it round the sky. My main stand-in flew straight legs across the map, which nobody with an
arrow on the screen does. I had a "circling" row showing it and filed it as an edge case. A
stand-in that turns to face them reproduced him exactly — 3.2 laps round him per pass, 81% of
the time close and off screen — and both measures are asserted now. **The catalogue's "who sits
in the seat" line, a third time.**

### The dreadnought: four builds, three of them found by him

- *"It looks like the capital ship scaled up"* and *"I'm just left shooting a defenceless
  ship"*. I had told him each turret took a tenth of the hull without working out that five
  turrets left half the hull defenceless. Rebuilt as a fortress chosen from three rendered
  mock-ups — the tall one, because his screen is tall and the wide two ran off it.
- *"With no upgrades I'm not able to break through the shields."* The numbers were bad, but the
  real fault was worse: the ring of guns sat level with the generator, and **of 160 bolts aimed
  at the core from level, none arrived**. 33 green checks, and not one fired at the thing to be
  shot and counted. Every boss since has had a line-of-fire check from the first build.
- A screenshot: generator destroyed, shield still at full, and the top half of the spindle
  hanging in the air. Both fixed and asserted.

### The ice wall and the walker

His design for the wall was one sentence with three autocorrected words in it; I read it back
before building and he confirmed. The ground really comes down: a section's crack destroyed,
its strip of terrain is rebuilt in eight steps, and the suite asserts every one of 48,841
points is where the game thinks the ground is at each step. *"Rather easy"* — so guard towers
and drones.

The walker's first gait starved one set of legs (118 steps against 22, one foot left 290
behind); the suite caught it before he saw it. Its first fight could not be won without
upgrades, then was too easy with them; three rounds of tuning, each from a measurement.

### Instruments wrong this session, in roughly the order found

Five, each of which would have produced a confident wrong answer: a stale probe on a sheet
that had grown a button; a fixture that named round 5 and went red the day round 5 became a
boss round; a comment that swallowed a line of the fight code and crashed the suite; a
line-of-fire check counting shots through solid rock as misses; and a stopwatch started a
tick after the event it timed. The stand-in in the wrong seat makes six.

### What I would tell the next instance

Read `docs/dusk/README.md` before touching the shooter. Every boss has a suite; run all seven
(`dusk`, `dusk-intercept`, `dusk-boss`, `dusk-wall`, `dusk-arena`, `dusk-lava`, `dusk-walker`)
one at a time, never two at once. Render a frame before claiming anything looks right: the
dark slab, the shadow with legs and the dim dreadnought were all found that way. Open, his to
decide: the softer first dreadnought generator, a lives system, and offline and a Home Screen
icon for the game. He said three bosses is enough for now.

## Instance 16 — 14–15 November 2026

Setup found everything green (the hook repaired a stale local `main`, 16 behind, nothing lost).
Then a long run of Dusk, every change merged as it landed: `walker-2`, `time-1`, `weather-1`,
`weather-2`, `chapters-1`, `chapters-2`, and the chapter design written down for him to check.
Each has its section in `docs/dusk/README.md`; this is the record of how, not a second copy.

### His decisions, each spent in a line

Towers that rebuild and interceptors back in 20 seconds, for a walker that was "rather easy".
Time of day as a cycle, night kept. Weather random, clear half the time, changing the game, with
"background sound"; wind on the player only "unless it's designed in a way that the lighter enemies
don't get messed up". Then the big one: "every 5 rounds it moves to a new and larger arena", with
"variety rather than copy and paste an open empty landscape", and "go with what you think works
best" for the rest. Then every arena takes every time of day, bosses keeping their look.

### What measuring found that reasoning would have shipped

- **The 257-second walker figure was one run of a spread** from 257 to 393. Quoted as the figure.
- **Towers that rebuild make shooting them a loss**: a stand-in that clears them first loses more
  hull, not less. Told him; his to change.
- **The dusk sky had been painted once at load**, so the ice and the lava were fought under it.
- **Fog hid nothing**: enemies' lights ignore the haze. And "halve how far you see" had nothing to
  halve: in clear air those lights carry across the whole map.
- **Interceptors went into hills in still air**, two runs in three; a hard floor now. Pushed by the
  wind, every storm; so the wind leaves them alone, by his own rule.
- **A capital ship has always flown 18 metres into a hill**, once every five minutes, from round 6.
  Found only when the check walked whole circles instead of one minute of flight.
- **Rain was as loud as the music**; thunder was over in half the time I had told him.

### My instruments, wrong in roughly the order found

Eighteen or so, each caught by a mutant or a number that could not be true. The ones worth knowing:
a "stands out" measure that averaged only over pixels that changed, so a dark night scored 119%; a
camera at 40 that the hills blinded; a wind measure that kept only the sideways part; a lightning
counter that looked for a flash after it had faded; a stand-down check whose window was too short
for a gun to fire either way; a "towers first" stand-in that could never finish because the towers
rebuild; a comment that swallowed a line of code (Instance 15 did the same thing); and a measure
that swung 18 points between runs on an unchanged build until the seed and the game clock were
pinned. **I told him the ship "almost disappears" in a dark night. It does not; the ground does.**

### Open, his to decide

Fog at 130 he approved. Open: how a storm's push and the sound feel on the phone; whether the walker
is now too hard (it costs about twice the hull you have, against the dreadnought's 1.5); towers
whose rebuild makes clearing them pointless. Chapter steps 2 to 5 (size, then the ice, lava and
dusk regions) are designed and agreed; step 2 is next.

### The second half: chapters, and the maps (written at the end)

The first part of this section was written before the biggest step, in case the session was cut.
After it: `chapters-2` (every arena takes every time of day, bosses keep their look), `chapters-3`
(each chapter's arena grows with its enemy count, 444 to 968 across), and the three maps as
territories: `ice-1` and then `ice-2`, `lava-1`, `dusk-1`. All merged, each with its own suite;
sixteen Dusk suites, 368 checks, at the end. He played `chapters-3` to the walker's defeat.

**His sharpest correction:** of `ice-1`, "it also looks like little demo areas around the map". It
was: four stamped shapes on a plain that was still plain. I had built exactly the thing he asked me
not to, one level down. The fix (territories that fill the land and blend) was his reading, which I
asked him to confirm before rebuilding. Then I made the same mistake twice more in smaller form,
caught on renders before he saw them: territories that began 150 from the middle (a ring round a
plain), and round mesas (polka dots). **Look at it from above before calling it varied.**

**Measuring, not looking, found:** a capital ship that has always flown 18 metres into a hill once
every five minutes; interceptors entering hills in still air; a base perched on a basalt column 40
up; guns at the water line on a lake camp; an old, rare drone clipping the ice wall's crest; ground
placement that could fall back into the lava. None threw.

**Wrong, and walked back:** I told him the dark night hid the ship (it hid the ground); I blamed
islands for ground 23 high in the lake (it was a base's walls, and the cap I added did nothing, which
a mutant proved); I said the columns would have 12 between them before measuring 9.4; I scaled the
rift to its band when shortening the fades alone was the fix. Three things I built did nothing and
were removed when mutants showed it.

**The instrument lesson of the session:** render-based and random measures swung up to 18 points
between runs on unchanged builds until the seed **and the game clock** were both pinned. A seed alone
was not enough: drones and the walker move by the clock, whose first step is however long the test
took to start.

**For the next instance:** the bomb is next and agreed in his words (automatic; ground units only;
levels grow blast radius and/or rate, settled by balancing). Read `docs/dusk/README.md` first. Still
open, his: the softer first dreadnought generator, lives, offline and a Home Screen icon, whether
the walker is now too hard (he beat it), and whether the towers' 10-second rebuild makes clearing
them pointless. He asked whether to carry on here or start fresh; I advised a fresh session, because this
one had grown long enough that its early parts survived only as summaries.

## Instance 17 — 15 November 2026

Setup found everything green (the hook repaired a stale local `main`, 30 behind, nothing lost; fast suites all
passed). One change, the bomb, merged as `bomb-1`. Its design and figures are in `docs/dusk/README.md`; this is the
record of how.

### His decisions

"We are doing the bomb"; "it's an upgrade that fires automatically"; then, to three questions I put (falling or
guided, whether the wall's and walker's tower guns count, what balanced means), "go with your recommendations and
whatever you think works best as you're building it". Real authorisation; I did not re-ask. The ledger's month of
real entries, for testing its arithmetic: "potentially when the time comes".

### What measuring found that the design did not

- **The bomb as recommended was invisible.** A bomb keeping the ship's speed lands under the ship, and the portrait
  camera sees 39° below its line at most. Found on the first render, not in the design. It is thrown now: nose
  speed plus 55, gravity 30, on screen in level flight from 15 to 130 up, asserted.
- **"Takes a whole camp", which I told him before building, was false of the first version.** It let go at the
  first chance, so the blast landed at a camp's near edge and took one gun of three. Found on a render, by a figure
  at the bottom of the script (`alive: [true, true, false]`), not by the suite. It now waits for the closest
  approach; a check for the camp, and a mutant that undoes it, are in the suite.
- **Twice the game was right and my scene was wrong**: a gun just behind a ridge the ship skimmed, and a gun on a
  rise 9 above a gully. Both are geometry, and both are now written down as behaviour rather than fixed.
- **The release point was taken from the ship's model, which moves a tick after the ship.** Harmless in the game
  (same tick by the time the bomb runs) and wrong in any scene that moves the ship by hand; now worked from the
  ship's position.

### My instruments, wrong in the order found

A scene laying guns from the ship when a thrown bomb lands far past them; a carpet of guns the turning ship flew
off; a "new round clears bombs" check that looked 200 steps after the round started, when the bomb had landed
anyway (mutant caught it); a mutant that sped up time and so traced the identical curve (a dud, replaced); a
level-ground search too strict for the hills, then the ice field, where "above the highest ground" meant above the
ice wall. And the seed: the worth table moved between identical runs. **Seeding after load is not seeding**: the page
builds the far dogfight at load on unseeded randomness, and round 6's interceptors come out of it. Seeded from an
init script now, three runs identical. Separately, **the sound effects draw from the same `Math.random` as the game,
gated on the real audio clock**; muted in the worth runs. The other Dusk suites that seed after load, or with sound
on, may carry the same drift. Measured in this suite only; not checked in theirs.

Twelve mutants at the end, all caught. My mutation script stopped on a stale anchor once and left the published
file holding a mutant; restored from the copy and diffed before going on.

At the merge: sixteen Dusk suites, 377 checks, plus offline, published and version, all green. The card's text
still said "below you" after the throw went in; caught on a read-through of the diff, before the merge.

### Open, his

How the bomb feels and looks on the phone (for its first half second it is hidden behind his own ship); the starting
numbers; whether the tower guns counting is right, given the open question of their 10-second rebuild. Balancing is
the next step, its own change: the worth table is a first measure with nothing else firing.

### Later the same day: `bomb-2`, the cone

(The startup hook called the resumed session "Instance 18"; it is the same conversation, so it is recorded here.)

**His reaction to `bomb-1`: "I like it"**, and a change: it should hit ground targets while he fights in the air. I
proposed lobbing at anything within a circle round the ship; he redirected in one sentence, **"still shooting forward
so you still see it but potentially it's got a targeting similar to the wingmen"**. The second sentence carried a
constraint my proposal had dropped. Then "sound good go for it".

**Measured before proposing, both times, with a stand-in that fights drones** (turns and pitches at the nearest,
guns firing): `bomb-1` threw 2 bombs in 90 seconds where its cool-down allowed 22, with a ground unit within 100 of
the ship 98% of the time. Then the cones. The wingmen's own cone, round the nose, holds a ground target 12% of the
fight, worse than `bomb-1`: a literal copy of "like the wingmen" would have made it worse. Round the heading on the
map: 46% at ±15°, 64% at ±30°, 79% at ±45°, 90% at ±60°, with the target on screen 41%, 38%, 25%, 19%. He took
±30°, preferring a target on the screen. The table is in `docs/dusk/README.md`.

**What it did:** 14 ground units of 30 in 90 seconds of the drone fight at level 1, against `bomb-1`'s couple and
seekers' 4. It is now the strong card on the ground. I told him beforehand it would be much stronger; I did not
guess by how much, and the figure is three to four times.

**My instruments, again:** guns laid where the angle had widened past the cone by the first look, a second in; an
on-screen fixture read before the camera had swung in behind the ship; a camp scene that stopped before its bomb
landed; a turning carpet whose guns left the cone faster than the cool-down; a near-limit scene whose gun was flown
past before the first look (its mutant sailed through); a "round the nose" mutant too weak to be one (fwdV's flat
part, not a 3D angle); an assertion of mine that `bodyGeo` appeared once, when the seekers have one too. Fourteen
mutants at the end, all caught, the script restoring the game file in a `finally` this time.

**Seen and not:** in level flight the throw shows and a target 15° aside lands near the screen's edge, its angle
widening as you fly on; nose up, the ground is under the view and the bomb is heard, not seen. In level flight
the blast is on screen at 80 up and off it at 130; between them is not measured.

At the merge: sixteen Dusk suites, 385 checks, and offline, published and version, all green.

**Open, his:** how `bomb-2` feels; whether three to four times seekers on the ground is too strong (balancing); and
the two still open from `bomb-1`, tower guns counting and the seed helper.

### `bomb-3`: the rate, halved

His: "it's good so far", then "measure half as often and a quarter less often through each level and pick which you
think works better and go for it". Measured by the damage reaching the ship in the drone fight, five seeds a row,
after a single run showed a card that kills no ground moving damage by 10%. Half as often tracks seekers level for
level (−13 / −17 / −18% against −7 / −14 / −21%); a quarter less often barely differed from `bomb-2`. Chosen and
merged: one every 8 / 6 / 4.4 seconds. The bomb suite and the smoke and repository suites were re-run on it; the
other Dusk suites and the mutants were not, the change being one constant.

He also raised the dreadnought: "a bit easy", "mostly just shooting at a structure with little threat", with two
ideas (add units, six interceptors out at a time), for after the bomb. Queued in his words in
`docs/dusk/README.md`. One thing found for it: boss rounds place no ground units, so the bomb does nothing there.

### `dreadnought-5`

His "go for your recommendations": missile launchers on the ship, an escort, six interceptors a launch, aimed at
the danger of the round before it. Measured first: `dreadnought-4` dealt 3.6 a second to a stand-in against round
4's 8.9, and most of that was the stand-in ramming it. **I recommended escorts and six interceptors as part of the
answer and they are not: the escort added 13 damage in a fight and the interceptors 27.** The launchers are all of
it, and it took four at 5 to 8 seconds, not the two I first built, to reach round 4. Said so to him plainly.

**The escort did not exist for two measurements and nothing complained.** The round's setup clears its drones after
it starts the dreadnought. A row reading "drone: 0" was the only sign; a check that counted them at round start
would have caught it at once, and the suite has one now. The launcher mounts floated two off the collar; the
suite's own "none floating" check caught that. Eight mutants on the new checks, all caught.

He raised two more in the same message, discussed and not built: interceptors every 30 seconds in ordinary rounds,
and double damage to a capital ship with no turrets left.

### `capitals-1`

His two, built on "go with your recommendations": interceptors topped back up to the round's number every 30
seconds (his "never more" kept), and double damage to an ordinary capital ship with no turrets left (not bosses,
not the last turret's own blow). Eight mutants. Two read as missed and were not: with top-ups off the check had
no interceptor to shoot and **crashed rather than failed, and my mutant script counted only printed failures**.
The check now fails properly and the script counts a non-zero exit. Neither change was measured in play.

### `capitals-2`, and two of his rulings

"Definitely remove the turrets down banner but keep it for the first capital ship the player destroys all turrets
... but no more the rest of the game": shown once per page opened, not again after dying. "Yes to tower guns
counting for bombs": already so, now his ruling rather than my fill. Two mutants on the banner, both caught.

### `landscape-1`

His: "make sure it all looks good if I play it on landscape and portrait including the upgrade screen". Five phone
shapes, each both ways up, rendered and each element's box checked against the screen. One fault: the landscape
upgrade screen ran off the top and bottom; cards now sit side by side there, checked with the three longest card
texts on the smallest screen. The worker restarted mid-fix; nothing was lost. The notch was not checkable here.

### `score-1`

His third batch: a score, "it feels rather easy especially as you start to accumulate upgrades", and an enemy type
for each region. Discussed all three; he took my scoring recommendations with one correction of his own (dying
resets the score, since it resets the run). Built: points, a chain multiplier, a three-second bank, the best kept.
**My own check restated a sum and got it wrong** (480 for 500), and its edit then failed silently, so that check
was red through a whole mutant run and four "caught" results were worth nothing; one of them, the best saved at
death, was caught by nothing else, because the line did nothing. Removed. The other two of his three are not
started: I asked what he holds when it gets easy, and which region ideas he likes.

### `score-2`

His: the points should flash on screen as in Call of Duty, "where you can see it add up". The tally moved from
beside the score to under the crosshair, swelling per kill, each kill's points flashing beside it. A render caught
the flashes landing on his ship in landscape; moved beside the tally. Six mutants, all caught. Only the score suite
and the smoke test were re-run: the change is display only.

### `regions-1`

"Go with your recommendations for the region enemies": lancers on the ice, crawlers in the hills, embers over the
lava. Lancers and crawlers are ordinary ground units wearing another body, so everything that counts, targets,
bombs and scores a ground unit already knew them. **I named the embers' array `embers`, which was already the
volcano's sparks**; the game threw on its first frame and the smoke test caught it. Each new name is now checked
for a single declaration before the edit lands. The suite found three faults in what I had built (a lancer that
never hit a straight flier, an ember allowance that could not be reached, an ember that could not be outrun), and
five of twenty-two mutants got past it first time: three weak scenes, one count read at the wrong moment, one
guard in the game that did nothing and was removed. The stop hook asked for a commit while the mutant run was
rewriting the game file; I waited for it to restore the file first. Recolouring the ordinary enemies by region,
and the difficulty he raised, are not started.

**After the other suites ran (16 November).** Four reds. Three were checks measuring a ground unit by where it is
shot or by ordinary toughness; updated. The fourth came and went between runs, and I did not merge on a green
rerun: it was two things. One drone in 600 has always circled up to 2.6 past the edge (fixed; 0 of 20,000). And
`dusk-size`'s spread check failed 2 runs in 20 on a correct game, its bar inside the natural range (measured over
60 rounds a row); `dusk-time`'s ice-at-dawn figure sat one point off its bar on `main` and on it here. Both bars
were reset from measurements, and the size check's two mutants still catch what it is for. **A red that goes away
on a rerun is a finding, not a pass.** The worker restarted once in the middle; the game file was verified against
the saved copy before going on.

### The seeding helper (16 November)

His: "want to go for your seeding helper". `test/dusk-seed.mjs`, used by every Dusk suite, and
`test/dusk-repeat.mjs` to guard it. Before: nine of seventeen suites printed different figures on two runs of one
build. After: fourteen byte-identical; the other three differ where they should.

**I was wrong about the cause three times running, each time with a confident story**, and each was settled by
comparing two full passes line for line, not by the story. Seeding before load and muting: nine still differed. The
first step's length: still nine. The music's timer: one page fixed, waits still mattered. What finally did it was
counting random draws step by step in two runs and finding them identical, which left only arithmetic: every suite
starts its step counter from "now", and a thirtieth of a second added to different starting numbers rounds
differently. A fixed clock made five pages agree to six decimal places whatever they waited. The guard then showed
that two of the helper's five measures are not needed once the others are in; kept, and labelled as caution in the
file. **Pinning the runs exposed two scenes that had been passing by which lancer the dice chose** (one stood beside
the ice wall), and a storage race in the score suite's reload.

### `capitals-3`, and how the enemies aim

His: the turrets-down banner "once per life" (built; the check now dies and respawns, and a mutant proves it). And
for difficulty: "what range do enemies have and do they shoot where you are or where they think you are going to be
or if the shots track you". Read from the code and measured. My first table was wrong in one column: the weave I
wrote drifted the ship off its line, so it hardly passed the shooter; the second centres the weave and uses four
seeds. The finding is his to weigh: guns lead only 60 to 85% of the way, so weaving is hit about twice as often as
flying straight, and full throttle is never hit by a missile. Nothing changed in the game for this.

**My `landscape-1` edit had deleted the Dusk document's "Queued" heading**: it replaced the heading it was meant to
insert before, so the queue sat headless under the landscape section for five merges. Found only because a later
edit aimed at the same heading and its anchor check failed. Restored. The anchor check (assert the text occurs
once) is what caught it; the earlier edit had passed that check, because the heading did occur once, and was
replaced.

### `aim-1`

His "sounds good go for it": every gun now aims fully ahead, using the lancer's calculation, scatter kept. Measured on
the old and new builds side by side, the old half reproducing the earlier table to the shot (the seeding helper
holding across builds). Straight fliers are now hit more than weavers by drones and turrets; flak barely changed
(its scatter dominates). A round costs 16 to 47% more. `test/dusk-aim.mjs` added; with the old aim restored it
fails both its checks. Missiles, the largest share and still beaten by full throttle, are his next decision.


## Instance 18 — 7 December 2026

The ledger, all session: his list, sent "3 at a time and you give your thoughts on each", then one at a time. v7.9
to v10.1, twenty-two versions, each merged to `main` as it landed and the file sent to him, because the ledger
reaches his desk by email and opens locally in Edge, not through Pages. Item numbers are his. Every version's design
and checks are in `README.md`, the source comments and `test/interaction.mjs` (67 checks at the end); this is the
record of how.

### What shipped, by his item

v8.0 a version label by the title (his "v8.0 by the title"). Batch one: 26 edit a call from its notes card (v8.2),
27 day dividers in the calls list with calls and Household ("include the call count too"; v8.3), 28 insurance on
SIMs (v8.1). Batch two: 29 a £ tab icon (v8.4), 32 an OK button on the callback calendar after his photo of Edge's
picker, which has no confirm (v8.6), 33 edit a spotlight item (v8.5). Batch three: 34 the E shortcut removed (v8.7),
35 colours, a primary and a background, saved with the Backup because colleagues will get the file (v8.9 named
every colour once with no visible change, proved by a pixel differential; v9.1), 36 a break allowance across the day
(v8.8), which his next message made 1:30 or 1:15 presets (v9.0). Then 37 the note placeholder (v9.2); 38 "Chalk" as
the product and "Dave's sales desk" from a name set once (v9.3, his redirect of my first reading); 41 a £50/day
challenge target, £50 × logged and marked days (v9.4); 42 a celebration on crossing the month's target, once a month
(v9.5); 43 **S-S**, a SIM deal done by text, a sale and a conversion with no Household value, out of Avg / call and
out of the Scam Guard base, both his answers (v9.6); 44 type the break time left (v9.7); 45 no desktop notifications
(v9.8); 46 "View summary", a panel with Copy in it, his wording (v9.9); 47 no colon needed, `136` is 1:36 (v10.0);
48 the percentage targets in the summary (v10.1).

### Found by measuring, not by reading

- **Callbacks were dropped silently.** A half-filled date and time logged the call with no callback and toasted
  "Logged"; a half-filled edit on a notes card wiped the saved one. Both refused and said now (v8.6).
- **Day dividers split one stack across midnight** — caught by the fixture, fixed in v8.3.
- **A coral primary made the month's total read as a loss.** Colours now refused within 25° of the red or green.
- **The old summary copy could claim "Summary copied" when nothing was**: its fallback reports failure by returning
  false, which nothing checked. Fixed in v9.9.
- **The card, its last-month comparison and the summary each worked the targets out**, three copies. v10.1 moved
  them into one function; the card's HTML is identical old against new in seven months built to reach every branch.
- **S-S changes Scam Guard from on target to under it** in a month of ten lines, which is why his "no" mattered.

### My errors

- **A comment in v8.7 gave a reason for removing E that he never gave.** Corrected to "at Sam's request".
- **`git add -A` published a scratch script into the public repository** with v9.1. Removed in the next commit;
  named files only since.
- **The break's desktop notifications were my addition** to his "work when the laptop is locked", which meant the
  count, already right from timestamps. They cost item 45: Edge asked permission on every Start. Removed, with a check
  that fails if the source names the API again; the reminder is the tab title and a toast now.
- I proposed "started at" for the break and "more visible" for its clickable time; neither was taken up, so neither
  was built.

### My instruments, wrong in the order found

A favicon check that decoded nothing until a `#` was encoded; break timings 1–2 s out until the clock was paused and
the countdown rounded up (a fresh day read 1:29:59); a delete fixture aimed at calls folded into a stack; a desk-line
mutant that survived until the check cleared the name; a callback check that changed the value but never clicked
away, where the old request lived (its mutant survived); a "175 is not a time" check that passed with the rule off,
because 2:15 was refused as too long anyway — `160` now; a card-vs-summary check that assumed spaces round the
card's "135.0%/130%". **A pixel differential reported "identical" and could not see the line it was meant to protect**:
none of its scenes had a missed target. Mutated, it still said identical; replaced by an HTML differential over
branch-covering months, mutated, and it caught the change. **Three mutants never applied** — my tool call turned
`—` into "—", so the anchor missed and the suite ran on unchanged code; a mutant that does not apply reads as a
survivor, not a catch, so no earlier "caught" was false. The script now refuses to run when an anchor misses.

Every change was mutation-tested before merging; over fifty mutants across the session, all caught in the end.

### Environment

**The ledger suite now takes close to the 600 s bash limit** (67 checks); run it, and mutants, in the background.
**The stop hook asks for a commit while a mutant run holds the file broken.** I committed the good copy from its
backup with `git hash-object -w` and `git update-index --cacheinfo`, never the working file, and merged only after
the run restored it.

### Open, his

Nothing since v8.0 is confirmed at his desk: back up, open v10.1, check the calls are there. Then, at work: one-click
OK on Edge's calendar (a mutant on it survives in Chromium), the break across a locked laptop, the tab title,
whether reduced motion is on there (it would hide every celebration). Decisions owed: 44's visibility and "started
at"; 43's choices (last CSV column, "of which S-S", the duplicate warning, the "Included in sale" heading); the
target celebration once a month or again on a raised target; the break's morning preset; −£5.00 against £-5.00. The
arithmetic: two small fixtures pin a few figures; a month of his real entries is still the one that would close it.

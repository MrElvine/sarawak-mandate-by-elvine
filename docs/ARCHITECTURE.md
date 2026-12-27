# Architecture

## Phase 2 layout

The playable project is now modular. `index.html` loads `css/game.css` and these classic scripts, in order:

1. `js/01-core.js` — language, divisions, map data
2. `js/02-events.js` — situations
3. `js/03-state.js` — campaign data, save/load, map drawing
4. `js/04-views.js` — screens, policy ledger, budget, dashboard
5. `js/05-identity.js` — flags, portraits, forms, actions
6. `js/06-campaign.js` — week loop, elections, negotiations
7. `js/07-shell.js` — map controls, event UI, settings, boot
8. `js/08-decrees.js` — decree catalogue, signature, inline division

Each script starts with `"use strict"`. There are no ES modules. Shared `let` and `const` bindings stay in the classic script scope. The six duplicate functions still appear twice, and the later definition still wins. `npm run check` verifies that order. `npm run build` writes `dist/sarawak-mandate.html` with CSS, scripts and images inlined.

Images live in `assets/`. `dunHall()` accepts either the extracted `hall.jpg` path or an inlined data URI.

Phase 3 presentation lives in `css/phase3.css`, loaded after `css/game.css`. Phase 4 decree styles live in `css/phase4.css`. The single-file build inlines all three stylesheets.

The Phase 0 notes below describe the pre-split source. Gameplay rules in those notes still apply.

# Architecture audit — Phase 0

Source of truth: `legacy/sarawak-phase5-2.html` (SHA-256 `759bad67c4520a94a159cf71128e3fefde20e82a35cb0e67c21b39ef11e484f2`, 2,616,190 bytes).

The file is one HTML document: one `<style>` block (about 452 KB, including map and background data URIs) and one classic `<script>` (about 2.16 MB). There are no ES modules, no imports, and no external scripts. The page opens on `body.pre` with `#front`, then the play shell `#nav` / `#main`, a modal `#modal`, and a toast.

## Runtime shape

- `TOTAL` starts at 82. `KEY` is `sps_v20`.
- `S` is the live campaign. `BASE` is the baseline map used by the election sandbox reset.
- `mk()` builds parties, 82 seats, empty cabinet and policies, meters, and `S.game`.
- `render()` redraws nav and the current `V[cur]` view, then calls `save()`.
- Language uses `D.en`, `D.ms`, `t(key)`, `L()`, and `B(en, ms)`.
- Views live on `V`: dashboard, DUN, map, parties, election sandbox, cabinet, policies, journal. The nav shows dashboard, DUN, map, parties, cabinet, and Putrajaya for a government player.

## State

`mk()` returns:

- `parties`: GPS (gov), DAP (opp), IND (gov), PBDS (opp), PKR (opp).
- `seats`: 82 constituencies from `NAMES`, with party, representative, support and division attributes.
- `lv`: approval, unrest, economy, autonomy, money, debt.
- `game`: week, day, queue, pending event, `used`, log, term, difficulty, player, history, and later fields filled by `startCampaign()` and `load()`.
- `opp.str`: opposition strength.
- `policies`: player-written Policy Lab records. Status `0` draft, `1` implementing, `2` in force, `3` archive.

`startCampaign()` restores the 82-seat map, then calls `mk()`, then sets MA63, federal, paper, promise and trust fields. Loading an 82-seat save also restores that map. A 99-seat save still calls `useHouseMap()`.

## Save and load

- Auto-save: `save()` writes `{S, lang}` to `sps_v20`.
- `load()` rejects a save unless seats are 82 or 99 and `parties`, `lv`, `game` and `res` exist. It then fills missing later fields, normalises policies with `polNorm()`, and if the save has 99 seats it calls `useHouseMap()` and sets `TOTAL=99`.
- A failed load returns `false` and leaves the stored string in place. Continue then reports that no campaign is available.
- Manual save/load uses `sps_v20_manual`. Backup import/export uses `saveIO()`.
- Settings use `sps_cfg`.

## Playable parties

The party screen lists GPS, DAP, IND, PBDS and PKR, plus custom-party creation. Difficulty is Novice, Veteran or Elite.

Government players see cabinet and Putrajaya. Opposition players see a shadow cabinet and opposition-native situations. `playerBloc()` reads the player party's `coal`.

## Events

Runtime pool after boot: **193** event objects, **189** unique ids.

| Group | Count | How they enter |
| --- | --- | --- |
| Main `EV` array via `E()` | 75 | 62 default to government; 13 `opp_*` have `bloc:"opp"` |
| `opx01`–`opx42` via `O()` | 42 | opposition, deprioritised while other opposition events remain |
| `opn01`–`opn64` via `N()` | 64 | opposition |
| `mxE()` extras | 12 | government, category forced to society |

Categories in the live pool: politics 99, society 52, economy 32, environment 7, federal 3.

Chain-only (`ch:1`): `midterm` (week 26), `candidates` (week 47), `manifesto` (week 51), `leak`, `backlash`, `landprot`, `dengue2`. Follow-ups also use `nx` on some choices.

`pickEv()` keeps unused, non-chain events for the current bloc whose `when(S)` passes. If the unused pool is empty, it forgets non-chain ids and tries again. Opposition selection prefers non-`opx` events. There is no category penalty and no weighting beyond that filter. Selection is uniform among the remaining pool.

`ENX` rewrites English titles and descriptions for 26 existing events. It does not add events.

`g.used` stores ids. Duplicate ids therefore collide.

The later `mxE()` situations that once reused `haze`, `gawai`, `school` and `clinic` now use `haze2`, `gawai2`, `school2` and `clinic2`. The live pool has 193 events and 193 unique ids.

`fire()` sets `g.pend` and opens `showEvent()`. A choice calls `choose()`, applies `fx`, and shows the result. `weekHolds()` blocks End week while a situation is open or a due by-election has not been called.

## Week loop

`endWeek()` refuses to advance during a hold. Otherwise it advances the week, restores action points, runs `weekly()`, `implTick()`, `oppMove()`, queued effects, by-elections, vetting, MA63 and foreign missions.

Fixed beats include:

- week 8, 16, 20, 36: sittings via the live `calWeek()`
- week 12: flood season
- week 22: Gawai season, and a possible by-election notice
- week 25: by-election poll if one is pending
- week 30: forced `for_in` if unused
- week 47: manifesto
- week 48–49: campaign flight nights
- week 50: debate
- week 52: `electionDay()`

High unrest can trigger `bellNight()`.

## Elections, DUN and house size

- `maj()` is a simple majority of current seats.
- `seatVote()`, `billStars()`, `hemiPos()`, `elHemi()` and `elReveal()` draw the chamber and reveal seats.
- Hung assemblies use `hungModal()` and the negotiation helpers.
- `electionDay()` scores the term and can open `startTerm()` after a mandate choice.
- MA63 demand `seats` can call the expansion path that sets `TOTAL=99`, swaps in `MAP99`, and adds 17 seats. `seatFight()` then contests those seats.

## MA63 and Putrajaya

`MA_ASK` has seven demands: `imm`, `grant`, `svc`, `faith`, `land`, `native`, `seats`.

`S.game.ma[id].state` moves through waiting, talks, and a resolved outcome. `maTick()` advances due talks. Granting the seats demand expands the house. Federal standing uses `FEDP` and `fedStand()`. The Putrajaya view is government-only.

Resolved is not the same as fulfilled. Later constitutional work must count only a genuinely granted demand.

## Policies

The player no longer writes a policy title. `js/08-decrees.js` keeps `S.game.decrees` and issues a short situational list. An unsigned decree expires after five weeks. The leader signs with a deterministic SVG mark, then an inline hemicycle uses `seatVote()`, `billStars()`, `hemiPos()` and `elOrder()`. A passed decree writes an in-force record into `S.policies`, so `policyTick()`, `polFx()`, `polUpkeep()`, `fin()` and `softFx()` still apply. Opposition players work through private motions, shadow decrees and a seconding party. Older `S.policies` on an `sps_v20` save are copied into read-only carried-forward records and keep their effects.

`implTick()` still finishes programmes that events add as implementing policies. There is no constitutional reform pipeline yet.

## UI

Front screens: menu, settings, how to play, party, create, difficulty, load. In-game navigation is `data-go`. Dashboard tabs include Command, Policies, Budget, Sandbox and Journal. Modals use `#modal`. Election and some campaign nights use `#night`.

Existing settings already include language, colour-blind palette, contrast, map mode, sound, music, reduced motion and a “what now” hint. CSS already has reduced-motion and several max-width breakpoints, including 560 px.

## Requirement map

| Requirement | Status |
| --- | --- |
| Single-file classic script, `file://` play | Already implemented |
| English and Bahasa Melayu | Already implemented |
| 52-week term, 82 seats, 99-seat expansion | Already implemented |
| Government and opposition, cabinet and shadow cabinet | Already implemented |
| MA63, Putrajaya, policies, events, elections, save `sps_v20` | Already implemented |
| Custom parties, IND, difficulty, colour-blind and reduced motion | Already implemented |
| Event variety and non-repeating selection | Partially implemented: unused ids are skipped, then the pool resets; selection is still uniform |
| Save migration | Implemented for the Phase 1 cases: missing fields are filled, a bad save is refused and reported, and an 82-seat start restores the 82-seat map |
| Modular project, external assets, standalone rebuild | Implemented in Phase 2 |
| Visual atmosphere upgrade | Partially implemented: dark command-centre shell and Sarawak map exist; dashboard briefing, event atmosphere and election broadcast can go further |
| Decree system replacing Policy Lab | Implemented in Phase 4 |
| Constitution of Sarawak reform | Missing |
| 60 extra government and 60 extra opposition situations | Missing |
| Weighted event selection and events-quality tests | Missing |
| ES modules or a mandatory bundler | Incompatible with the `file://` requirement |

## Functions

The extracted script declares 347 functions, 341 unique names. The six duplicated names are listed in `docs/OVERRIDES.md`. Globals include `S`, `BASE`, `EV`, `MA_ASK`, `ACTIONS`, `D`, `V`, `FEDP`, `ENX`, `RPOOL` and `TOTAL`.

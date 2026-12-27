# Changelog

## Phase 0 — 2026-12-27

- Preserved the uploaded source as `legacy/sarawak-phase5-2.html` without modification.
- Recorded the architecture audit, duplicate-function overrides, and the requirement map.
- Added a Playwright smoke test for the original campaign flow. It passed against the preserved game: GPS, DAP, PBDS, PKR, IND, custom party, Bahasa Melayu, cabinet, Putrajaya, save/load, by-election, DUN vote helper, 99-seat reload, election night, next term, modal, corrupt-save retention, and a 390 px viewport.
- Left gameplay, balance, saves and the original HTML behaviour unchanged.

## Phase 1 — 2026-12-27

- Restored the 82-seat map when a new campaign starts or an 82-seat save is loaded after a 99-seat session.
- Gave the later haze, Gawai, school and clinic situations unique ids so they can appear.
- Stopped last term's promises from changing seats again at the next election.
- Scored and labelled opposition election results from the opposition side.
- Kept a damaged save in storage and said so when Continue cannot load it.
- Re-ran the smoke test successfully after these fixes.

## Phase 2 — 2026-12-27

- Split the latest fixed game into `css/`, `js/`, `assets/` and a small `index.html`.
- Kept classic script tags, shared scope, source order and the later-wins duplicate functions.
- Moved embedded images into `assets/` and taught the hall background reader to accept the extracted file.
- Added `npm run check` and `npm run build`. The build writes `dist/sarawak-mandate.html`.
- Confirmed the modular page, a `file://` open, and the rebuilt single file match the Phase 1 campaign start. The smoke test passed on the modular page.

## Phase 3 — 2026-12-27

- Added a command-centre masthead, a hornbill mark in the sidebar, and a black-red-gold rule.
- Gave situation dialogs a category colour and election night a broadcast header.
- Tightened the layout for a 390 px screen. Gameplay, saves and election maths were not changed.
- The smoke test passed after the visual change.

## Phase 4 — 2026-12-27

- Replaced the Policy Lab with a decree desk. The cabinet issues three to eight situational decrees, and an unsigned decree expires after five weeks.
- Added a deterministic leader signature, an inline DUN hemicycle with a skip control, and a combined summary when several decrees are signed in the same week.
- Gave opposition players private motions, shadow decrees and a seconding party, instead of government decrees.
- Migrated existing `S.policies` on `sps_v20` saves into read-only carried-forward records. Upkeep and in-force effects still use the old policy ledger.
- `node tests/decrees.js` and the smoke test passed.

## Intentionally unchanged

- Event text, election maths, MA63 demands and the `sps_v20` save format.
- The six duplicate function declarations and their later-wins order.
- The policy effect, upkeep and implementation calculations.

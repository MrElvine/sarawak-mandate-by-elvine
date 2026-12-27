# QA report

## Phase 4 — Decrees

- A GPS start opened the decree desk with at least three situational decrees and no Policy Lab button.
- The decree sheet showed the issue week, the five-week countdown, and a signature that stayed the same for one leader and changed for another.
- Signing, skipping the inline division, and the combined summary all completed. The hemicycle stayed in the decree view.
- An unsigned decree expired on the due week and was written to the journal.
- A DAP start showed private motions. Publishing a shadow decree raised pressure.
- A save with an older in-force policy kept that policy, its upkeep, and a read-only carried-forward record. The save key stayed `sps_v20`.
- The decree desk did not overflow at 390 px. A browser pass found an undefined capital cost and decree text that stayed in the language of issue; both were fixed, and the sheet and the Malay desk were checked again.
- `node tests/decrees.js` and `node tests/smoke.js` passed.

## Phase 3 — Visual identity

- The menu, dashboard, situation dialog and election night were opened at 1280 px and 390 px.
- No page errors. No horizontal overflow on those screens.
- `node tests/smoke.js` passed after the visual change.
- Gameplay values were not changed.


## Phase 2 — Modularisation

The split used the Phase 1 `index.html`, not the untouched legacy file.

- `npm run check` confirmed seven classic scripts, manifest order, and both copies of each duplicate function.
- A seeded GPS Veteran start matched the Phase 1 file: 82 seats, `TOTAL` 82, 193 unique events, funds 500, approval 70.
- The same start worked from the modular page, from `file://`, and from `dist/sarawak-mandate.html`.
- The hall background resolved in all three openings.
- `node tests/smoke.js` passed on the modular page.

Gameplay, balance and save format were not changed in this phase.

## Phase 1 — Gameplay bug audit

The original file remains at `legacy/sarawak-phase5-2.html`. Fixes below were applied to `index.html` only.

### Campaign and election logic

| Check | Result |
| --- | --- |
| New game after a 99-seat expansion | Failed before the fix. `useHouseMap()` replaced `NAMES`, `DIV` and `MAP`, and `startCampaign()` rebuilt the campaign on that 99-seat map while setting `house99` to 0. A new DAP campaign opened with 99 seats and a majority of 50. |
| Return to 82 seats | Missing before the fix. Loading an 82-seat save after a 99-seat session also left the 99-seat map in place. |
| Government election | A GPS novice election still returns a government majority. Rank and score stay on the government scale. |
| Opposition election | Seat result could be an opposition majority, but the rank was always `rk0` (`Voted out`) because that rank was chosen whenever the opposition held a majority. The score used government seats and government approval, so a DAP landslide scored about 11–30. |
| Hung assembly | A 41–41 house opens coalition negotiations, with approaches, a majority line and a minority option. |
| Term transition | `startTerm()` kept the previous term's promises and reset `promApplied`, so the next election applied the same seat swing again. |
| Promises | Confirmed: a kept promise raised Opar from 73 to 77, then from 64 to 68 again after the next term began. |

### Save and load

- Mid-term save/load still works.
- A 99-seat save reloads as 99 seats.
- An 82-seat save reloads as 82 seats, including after a 99-seat session.
- Missing `paper`, `promises` and `opp` fields are filled on load.
- A damaged `sps_v20` value is still refused and left in storage. Continue now says the save is damaged instead of saying that no campaign exists.
- Older saves that used the ids `haze`, `gawai`, `school` or `clinic` still resolve to the original situations. The later situations now have their own ids.

### Stability

- Boot and the smoke path produced no page errors.
- Approval, unrest, economy and autonomy stayed inside 0–100 in the weekly meter check.
- Cash can go negative during a week. The monthly settlement already moves a negative balance into debt and sets cash back to 0.
- Finance, score and seat counts stayed finite in the checks above.

### Simulations

`node tests/simulation.js` played one automated term for GPS, DAP, PBDS and PKR on Novice, Veteran and Elite. The script chooses the first legal response and skips some campaign screens, so it is a stability sample, not a measure of skilled play.

Observed, and not rebalanced in this phase:

- GPS can still win a large majority on Novice and Veteran.
- Opposition parties can take a majority after a full automated term, including on Veteran.
- Elite remains harder for both sides than Novice.
- Event counts in that script were not reliable, because the harness cleared the pending situation before recording it. Event repetition is left for Phase 6.

No difficulty swing, action cost or election-swing value was changed.

### Fixes applied

1. Snapshot the 82-seat map, names and divisions, and restore them when a new campaign starts or an 82-seat save is loaded.
2. Give the later haze, Gawai, school and clinic situations the ids `haze2`, `gawai2`, `school2` and `clinic2`, so each can appear as itself.
3. Clear promises when a new term starts.
4. Score and rank an election from the player's side. An opposition majority is no longer labelled `Voted out`.
5. Tell the player when a stored campaign is damaged, without deleting it.
6. Look up 82-seat representative names from the saved 82-seat list when building the 99-seat baseline.

### Left unchanged

- Policy Lab, MA63 demands, cabinet, federal desk, difficulty swing values and action effects.
- The six later-wins duplicate functions.
- Hung-assembly negotiation rules.
- The existing event pool size and selection rules.
- `sps_v20` as the save key.

### Remaining issues

- Event selection is still uniform, and the unused pool can reset inside a long term.
- Opposition rank labels are new; older journal rows without the opposition flag still use the government rank words.
- The automated simulation is not a substitute for played campaigns on every difficulty.
- Decree, constitutional reform, modularisation and the larger event pool are later phases.

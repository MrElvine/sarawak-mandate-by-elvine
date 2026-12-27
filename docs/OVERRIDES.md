# Duplicate function overrides

Sarawak Mandate is a classic script. Function declarations are hoisted, and when the same name is declared twice the **later declaration wins for the whole script**, including calls that appear before the second definition.

These six names are declared twice. The second definition is the live implementation. The first definition is an earlier patch that is overwritten and never runs.

Do not delete either copy during modularisation without preserving this order. Removing the later copy would silently restore the earlier behaviour.

| Name | First definition | Second definition (wins) | Relationship |
| --- | --- | --- | --- |
| `settingsModal` | line 829 of the extracted script, Policy Lab / Claude API key dialog | line 2063, `settingsBody()` dialog | Later rewrite. Similarity about 0.23. Live settings use `settingsBody()`, including map, contrast, sound, music, motion, save and load. |
| `askWhip` | line 1971, `askWhip(kind)` using `p5()` | line 2111, `askWhip(kind, skip)` using `p52()` | Later patch adds partner-price negotiation when a coalition partner's loyalty is below 58. |
| `openSitting` | line 1974, copies `g.paper` into `g.billQ` | line 2110, prepends held bills from `g.held` | Later patch keeps bills that were held over from an earlier sitting. |
| `answerPress` | line 1978, approval or unrest only | line 2133, also records unanswered headlines in `p52().file` | Later patch tracks repeat unanswered headlines. |
| `calWeek` | line 1981, sittings on weeks 8, 20 and 36 | line 2115, sittings on weeks 8, 16, 20 and 36, and queues the budget bill | Later patch adds the week-16 sitting and the budget paper. |
| `seatFight` | line 2019, assigns all 17 new seats in one modal | line 2149, fights the open seats one at a time | Later patch replaces the bulk assignment with a seat-by-seat contest. |

## Other intentional rebinding

- `const N` is declared twice, but each declaration sits inside its own IIFE, so both opposition-event batches load. This is not a duplicate global.
- `function O` lives inside an IIFE and pushes the `opx01`–`opx42` opposition events.
- `mxE` pushes twelve extra government events after the main `EV` array is built.

## What was left unchanged

The duplicate declarations are still in the source. Phase 2 kept them in script order: the first `settingsModal` is in `js/04-views.js`, and the later copy is in `js/07-shell.js`. The other five pairs both sit in `js/07-shell.js`, later copy last. `npm run check` fails if that order changes.

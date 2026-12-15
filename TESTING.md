# ProcessIQ testing record

## Phase 2 manual user acceptance

The product owner confirmed all seven checks passed and approved Phase 2 on December 12, 2026. The original individual test descriptions were not supplied. The identifiers below record the reported results without assigning invented scenarios.

| Check | Result |
| --- | --- |
| UAT-01 | Passed |
| UAT-02 | Passed |
| UAT-03 | Passed |
| UAT-04 | Passed |
| UAT-05 | Passed |
| UAT-06 | Passed |
| UAT-07 | Passed |

## Phase 3 automated verification

Run with Node 24 using `node --test tests/analysis.test.mjs`. The suite uses in-memory test data.

| Check | Expected result | Result |
| --- | --- | --- |
| Empty map | No estimates or findings | Passed |
| Single path and edits | 30 minutes at $50 plus 15 minutes at $40 yields $35. Increasing waiting leaves cost unchanged. Increasing the first step to 60 minutes yields $60. | Passed |
| Blank and zero inputs | Preserve measured zeros. Exclude missing values and withhold incomplete execution estimates. | Passed |
| Invoice branches and duplicate records | Six distinct steps, 27 processing minutes, 690 waiting minutes, $15.67 across steps, 50% manual, three handoffs and no per-execution estimate | Passed |
| Loops and disconnected steps | No single-execution estimate | Passed |
| Thresholds and priority | Inclusive limits, highest multiple first and manual task review without treating decisions as routine work | Passed |
| Department names | Capitalization and surrounding spaces do not create extra transfers | Passed |

## Phase 3 browser verification

- Passed dashboard creation, empty analysis and missing values in a temporary project.
- Passed a one-step check with 30 processing minutes, 120 waiting minutes and $50 per hour. Labor was $25.00. All three default limits triggered.
- Passed changing the wait threshold to 121 minutes and refreshing. Two findings remained.
- Passed opening the flagged activity and changing processing to 15 minutes. Returning to analysis showed $12.50 and zero flags.
- Passed demo navigation from the top finding to the approval decision. Verified sorting manual activities by labor cost and narrowing the table to Finance.
- Removed the temporary project after testing. The invoice demonstration and existing QA project remained available.

The production build passed using a local copy with the same locked dependencies. Phase 3 development was confirmed complete before Phase 4.

## Phase 4 regression and verification

Before implementation, all seven existing automated tests and TypeScript checks passed. Browser regression covered dashboard search and project overview, builder loading, saved invoice totals, eight analysis findings, navigation to the approval decision and persistence across reload.

Run the combined suite with Node 24 using `node --test tests/*.mjs`. All 11 tests passed, including four new scenario tests.

| Verification | Observed result |
| --- | --- |
| Independent storage | A renamed copy survived reloading the saved list. A second project retained its own scenario. The serialized AS-IS workflow was byte-for-byte unchanged. |
| Timing and cost | Cutting wait from 90 to 30 minutes changed cycle time from 120 to 60 minutes, down 50%. Labor stayed at $25. Doubling processing raised cost to $50. |
| Missing and zero inputs | A zero baseline retained the absolute change and withheld the percentage. Incomplete, empty and disconnected workflows withheld unsupported estimates. |
| Illustrative branching map | Six activities, 27 to 17 processing minutes and 690 to 215 waiting minutes. Cycle time and per-execution labor unavailable on both sides. |
| Browser creation and notes | A new proposal matched the original totals. All four note fields persisted through workflow editing and refresh. |
| Browser workflow and duplication | A renamed approval step with a 180-minute wait persisted. Its copy was changed to 780 minutes. The three waiting totals were 690, 390 and 990 minutes, with changes of minus and plus 43.5%. |
| Browser deletion and cleanup | Both temporary scenarios were deleted with confirmation. Refresh retained the illustrative proposal. The original approval decision remained at 480 waiting minutes. |

The production build passed in a local working copy using the same locked packages. The product owner approved Phase 4 and confirmed all seven manual UAT checks passed. Individual descriptions were not provided. Recorded results for checks 01 through 07 are all Passed.

## Phase 5 financial verification

All 11 earlier tests passed before development. The combined suite passed 21 of 21 checks with Node 24 using `node --test tests/*.mjs`. The production build passed with the same locked dependencies in the local build folder.

### Hand calculations used for automated checks

| Case | Expected and observed |
| --- | --- |
| 1,000 executions at $40 per hour, 30 minutes reduced to 15 | Current $20,000, proposed $10,000, 250 hours, gross savings $10,000 |
| 60% realization, $2,000 additional benefits, $1,000 recurring | Realizable $6,000, gross benefits $8,000 and net $7,000 |
| $10,000 setup over three years | First-year impact −$3,000, ROI −30%, three-year impact $11,000, ROI 110%, payback 17.14 months |
| Reverse the labor change at 0% realization | Full $10,000 increase, annual net −$9,000, three-year ROI −370%, no payback |
| No setup | ROI unavailable, immediate recovery with positive net only |
| Zero annual net and exact decimal break-even | No payback, including $0.10 plus $0.20 less $0.30 |
| Other boundaries | Zero volume, one and five years, blank fields, invalid inputs, missing modes and rates, waiting-only edits and automation handled |
| Branch and graph checks | Demo 90/10 mix yields $141,920 current and $65,120 future labor cost. Invalid or missing shares, disconnected maps and cycles block forecasts. |
| Storage | Separate assumptions persist by scenario and project. Deleting the chosen scenario removes its assumptions and dashboard choice. |

### Browser checks

The demo produced $51,600 annual net, 14.67% first-year ROI, 244% three-year ROI and 10.47 months to break-even. Changing to 6,000 transactions, $60,000 implementation and 50% realization updated all three chart scales, produced $13,200 annual net and moved payback outside the three-year chart at 54.55 months. Zero realization and setup gave negative net, unavailable ROI and no payback. Restoring assumptions returned the saved forecast.

A temporary alternative started with empty assumptions. Entering its own values and branch splits, then reloading, retained both distinct forecasts. Selecting the alternative showed only $13,200 and 1,200 hours on the dashboard. Restoring the original selection returned $51,600 and 2,400 hours. The temporary alternative was removed. Analysis still showed eight findings and opened the original approval step with 690 combined waiting minutes on the map.

Phase 5 received visual approval.

## Phase 6 verification

Before development, 22 tests passed including 360 financial input combinations checked independently. Browser regression covered the dashboard projections, six-step builder, eight analysis findings, scenario comparison and financial forecast.

The expanded suite passed 27 tests. The document checks cover PDF extraction and page bounds, all 13 sections, incomplete inputs, scenario and project isolation, cleanup, long text and refreshed calculations. Changing annual volume to 6,000 produced $22,800 annual net while retaining custom text.

Browser checks covered selecting a temporary scenario with missing financial inputs, editing the summary, adding and removing risks, editing risk ratings, entering roadmap and KPI data, reloading, copying and previewing. Changing volume triggered a stale warning and blocked export until refresh. The edited summary survived. The temporary scenario was deleted.

Reviewed the five rendered invoice pages including both maps and the charts. Mapped processing totals were 27 and 17 minutes and waiting totals were 690 and 215 minutes. Branching prevented a single cycle time. The PDF showed $51,600 annual net, $6,600 first-year impact, 14.67% first-year ROI, 244% three-year ROI, $109,800 cumulative impact and 10.47 months payback. These are illustrative projections. Physical printing and user acceptance remain unverified.

## Phase 7

[Release checks and acceptance register](docs/06-results.md). Phase 6 received visual approval. Phase 7 owner testing remains pending.

15 December 2026 · Final usability regression passed 34 Node tests plus the isolated Chrome journey. See the [verification register](docs/06-results.md). Manual UAT remains pending.

Enterprise interface review · 37 automated tests plus one extended Chrome journey passed. The [register](docs/06-results.md) covers navigation, scenario context and recovery. Owner acceptance remains pending.

# QA evidence and UAT register

## Production candidate · 15 December 2026

39 automated tests and one isolated Chrome journey passed, with zero failures. The clean local build used locked dependencies and Node 24. The journey covered all seven pages, the populated demo, project changes, scenario comparison, financial projections, backup, restore and PDF export. A second tab edited an activity description. The first tab prompted for a reload and displayed the saved change. No page exceptions or external HTTP requests were detected on the main journey. The downloaded five-page test PDF contained the edited narrative, $5,000 net savings and 200% three-year ROI. Test downloads are excluded from the repository.

This evidence covers sequential edits in two tabs. Simultaneous edits are not merged. The same automated journey subsequently passed against the live HTTPS site in a fresh Chrome profile. The five-page download contained the edited narrative, $6,000 realized savings, $5,000 annual net savings and 200% three-year ROI. The title and favicon matched the release. These automated checks do not count as manual acceptance.

## Earlier engineering verification · 15 December 2026

38 distinct checks passed on the interface review run. The [37 automated tests](automated-results.txt) include 7 analysis, 6 document, 10 finance, 6 release, 3 backup, 4 scenario and 1 independent financial cross-check. The 360 input combinations are part of the last test. One additional automated [Chrome journey](../tests/browser-journey.cjs) passed after correcting the missing icon. Initial failure and reruns are excluded from final totals.

The isolated browser used a local static build at 1440 × 900. It created QA intake using only a name, verified the direct builder route and Active status, switched to Draft and back, changed its organization and verified the edit after a reload, built three connected activities, checked findings, edited a copy, pinned the forecast, edited text, reloaded, downloaded a five-page PDF and verified the separate project after demo restore. It canceled a deletion, verified retention, confirmed deletion and reloaded to verify the demo forecast of $51,600 and 2,400 hours. A 390 px dashboard check measured 390 px document width. No final console errors, page exceptions or external HTTP requests were observed. PDF.js extraction confirmed the edited text, $20,000 and $10,000 annual labor, $6,000 realized savings, $5,000 annual net, 250 hours, 0% and 200% ROI, 12 months and $10,000 cumulative impact.

For maintainers, run Node 24 with the locked dependencies and node --test tests/*.mjs. The optional browser script requires playwright-core in a separate test environment, Chrome and a static preview at 127.0.0.1 port 5173. It uses an isolated context. The script saves qa-reference.pdf for independent inspection.

## Owner acceptance · no Phase 7 cases executed

| Case | Action | Expected result | Owner result |
|---|---|---|---|
| U1 | Open Getting started. Enter just an intake project name. Check that the builder opens, inspect Active status in Project Details, add context and search for the project on Dashboard. | Empty canvas, demo still available | Pending |
| U2 | Build the reference map, reload and analyze. Open the waiting finding. | 30 processing, 90 waiting, $20 labor. Review opens in builder. | Pending |
| U3 | Copy as Streamlined and change Review to 15 processing and 30 waiting. | Cycle 120 to 45 minutes. Original remains unchanged. | Pending |
| U4 | Enter the reference assumptions and choose Use on dashboard. | $5,000 annual net, 250 hours, 12 months and 200% three-year ROI | Pending |
| U5 | Edit the overview, add a risk, milestone and KPI. Change volume to 500. Refresh metrics and export. | Custom text stays, net becomes $2,000, PDF matches new assumptions | Pending |
| U6 | In the test profile only, change demo volume, cancel restore, then confirm restore. Reload. | Cancel keeps the change. Confirm returns demo to 12,000 transactions. Intake project stays. | Pending |

Earlier owner reports cover seven passes each for Phases 2 and 4. Visual approval of Phases 5 and 6 is recorded separately in the [history](../TESTING.md).

The extended journey added the problem and objective in Business Case via Project Details. Both values appeared in the downloaded PDF. A separate report test checked explicit missing information for a name-only project.

The final Chrome journey verified Explore Demo, 5/5 demo readiness, 0/5 on creation and 4/5 with an incomplete case, activity focus from missing fields, boundary-only endpoints, branch controls on the demo and their absence on a linear map. The 26 financial axis and legend labels sampled in this run were at least 12 CSS pixels and exceeded or met 4.5 to 1 contrast on white. This is a targeted check, not an accessibility certification.

The latest isolated Chrome run exercised all seven navigation destinations, name-only creation from Projects, two scenarios, browser history, financial and report tabs, PDF download and a narrow dashboard. It rejected an invalid file, restored a deleted test project after confirmation, recovered the edited report and skipped duplicate imports. No page exceptions or browser console errors were detected. Three additional automated tests cover backup round-trip, invalid files and rollback on a simulated storage limit. These checks are separate from owner acceptance.

## Application-wide dark theme review

Reviewed full-page [Chrome captures](dark-mode/) at a 1440 × 940 viewport across all seven routes, the new project modal and the white report preview. Corrected low contrast financial axis labels and repeated the captures. The isolated Chrome journey passed with 26 sampled chart labels checked against the dark panel background. All 37 Node tests passed. The browser used synthetic projects. This review does not constitute owner sign-off or a cross-browser accessibility certification.

## Final business case export

39 automated tests and one isolated Chrome journey passed. The 13-section invoice sample, custom long-name example and incomplete example each rendered in five A4 pages. Checked page numbering, handoff text, structural marker counts, labels, table margins and financial reconciliation. The incomplete case withheld the projection. Extended narratives can use more pages. Owner acceptance remains separate.

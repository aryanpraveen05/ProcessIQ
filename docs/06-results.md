# Release audit and acceptance register

[Live application](https://processiq-delta.vercel.app/) · [Audited application revision](https://github.com/aryanpraveen05/ProcessIQ/commit/179a823)

## Automated release evidence

A clean Node 24 build succeeded with the locked packages. All 32 generated files matched the public responses byte for byte. The audit used isolated Chrome profiles with synthetic records. No application exceptions or console errors were reported in the monitored desktop journeys.

| Check | Result | Evidence |
| --- | --- | --- |
| [Automated suite](automated-results.txt) | 39 passed, 0 failed | Analysis, backups, scenarios, storage, PDF pagination and calculations. The 360 financial combinations count as one test. |
| [Production workflow](../tests/browser-journey.cjs) | Passed | Name-only project on a 390 px viewport, empty map, direct link, returning workspace, seven workspaces, project edits, scenario isolation, changed assumptions, saved text, reload, backup, deletion and restore. A second tab saved an edit and the first reloaded it. |
| Additional production demo walkthrough | Passed | Three landing previews, invoice workflow, forecast, separate report editor, refresh and PDF download. |

The invoice download had five pages. Its extracted text matched the [repository sample](../ProcessIQ-Invoice-Business-Case.pdf). The fictional example projects $51,600 annual net savings, 244% three-year ROI and 10.47 months to payback. A separate check at 50% realization returned $32,400 and 16.67 months. See [calculation notes](08-rules.md).

In the custom project, moving annual expenses from $1,000 to $1,500 reduced projected net savings from $5,000 to $4,500. The five-page export retained the edited overview and showed 170% three-year ROI, $8,500 cumulative impact and 13.33 months to payback. The manual U5 exercise below changes volume instead.

## Owner acceptance

The owner reported seven passes each for Phases 2 and 4. Individual steps were not supplied. Phases 5 and 6 received visual approval. The landing page and separate workspaces were approved for publication. No individual U1–U6 outcomes were reported. These manual checks are separate from the automated evidence.

| Case | Action | Expected result | Owner result |
|---|---|---|---|
| U1 | Open the landing page. Choose Start a Project and enter only a name. Check that the builder opens, inspect Active status in Project Details, add context and search for the project on Dashboard. | Empty canvas, demo still available | Pending |
| U2 | Build the reference map, reload and analyze. Open the waiting finding. | 30 processing, 90 waiting, $20 labor. Review opens in builder. | Pending |
| U3 | Copy as Streamlined and change Review to 15 processing and 30 waiting. | Cycle 120 to 45 minutes. Original remains unchanged. | Pending |
| U4 | Enter the reference assumptions and choose Use on dashboard. | $5,000 annual net, 250 hours, 12 months and 200% three-year ROI | Pending |
| U5 | Choose Prepare Business Case. Edit the overview, add a risk, milestone and KPI. Change volume to 500. Refresh metrics and export. | Custom text stays, net becomes $2,000, PDF matches new assumptions | Pending |
| U6 | In the test profile only, change demo volume, cancel restore, then confirm restore. Reload. | Cancel keeps the change. Confirm returns demo to 12,000 transactions. Intake project stays. | Pending |

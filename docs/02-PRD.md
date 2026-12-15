# ProcessIQ product requirements

## Vision and users

Help business analysts, business systems analysts and technology consultants move from a documented business problem to an evidence-based workflow recommendation. Managers should be able to trace proposed benefits to assumptions and compare alternatives.

## Phase 1 acceptance criteria

- Require only a nonblank project name. Organization is optional. Create an Active project and open its builder immediately. Project Details supports later edits to organization, problem, objective and status (Active, Draft or Completed). Identify missing context in generated reports.
- Show recently edited projects first. Support opening, editing, confirmed deletion, case-insensitive name or organization search and status filtering. Offer recovery actions when no results appear.
- Persist projects across reloads, including an intentionally empty list. Show storage failures.
- Seed one labeled invoice example on first use. Count all active projects. Use Phase 5 dashboard rules for projections. Search and filters affect the list only.
- Provide a collapsible navy sidebar, workspace breadcrumbs, responsive desktop-first layout and reachable placeholders for future modules.

## Phase 2 acceptance criteria

Analysts and consultants can document an existing process and record its operating assumptions before assessing improvement options.

- Access a project map from the dashboard overview or the Process Builder sidebar. Switch projects without mixing their data.
- Support Start, Task, Decision and End on a pannable, zoomable canvas with fit controls. Allow click or drag creation, repositioning, connections, labeled outcomes, edits and removal.
- Use a toolbar, central map and properties panel. Capture a name, description, department, processing and waiting minutes, hourly labor rate in USD and manual or automated mode. Leave missing values unknown.
- Persist the map, positions, links, labels and properties locally per project. Start new projects empty. Provide a labeled illustrative invoice review with approval and correction paths.
- Count all activities. Sum recorded processing and waiting minutes separately, flag incomplete totals and make clear that branch totals do not measure elapsed cycle time.
- Exclude path simulation, bottleneck analysis, ROI and savings calculations. Phase 5 links dashboard forecasts to the saved maps.

## Phase 3 acceptance criteria

Analysts can turn the saved current-state map into an investigation plan. A stakeholder must be able to trace each finding to the affected step, entered values and a transparent rule.

- Show activity count, processing and waiting minutes, estimated labor per execution, percentage manual among classified activities and cross-department connections. Distinguish missing data from measured zero.
- Count unique steps once. Calculate labor as processing minutes × hourly rate ÷ 60. Require one continuous path and complete cost inputs for a per-execution estimate. Clearly qualify totals across branches.
- Compare time categories, rank labor costs and waits, and show the manual, automated and unclassified mix. Allow sorting and filtering of activity details.
- Flag waits from 60 minutes, processing from 30 minutes and activity labor from $25 by default. Persist positive project-specific limits. Rank by multiples of each limit with high priority starting at twice the limit.
- Review manual tasks for possible automation and cross-department transfers for ownership risks. Describe the business concern and a practical next step. Keep all flags investigative.
- Open the corresponding builder activity from the finding or table. Recalculate from saved data when revisiting analysis and when another tab saves changes.
- Keep scenario comparison and ROI outside Phase 3. See [testing evidence](../TESTING.md).

## Phase 4 acceptance criteria

Analysts can investigate several proposed improvements before making an implementation decision.

- Create an independent TO-BE copy of the current AS-IS workflow, edit it with the existing builder, duplicate a proposal, rename it, document the rationale and delete with confirmation.
- Keep proposals in a separate project-specific store. Persist names, maps, proposed changes, business justification, assumptions and expected benefits across reloads. Scenario editing must never write to AS-IS storage.
- Provide a project and scenario selector, read-only workflow previews, a selected scenario impact table and a summary across all proposals. Include one labeled illustrative invoice proposal.
- Compare activity count, processing, waiting, estimated cycle time, labor per execution, manual and automated counts and department handoffs. Reuse Phase 3 analysis. Show signed differences and percentages against the current baseline. Suppress incomplete values and percentages with zero denominators.
- Treat processing and waiting as mapped totals. Require one continuous path and sufficient inputs for cycle time or labor per execution. Do not count waiting as paid labor. Distinguish model estimates from measured outcomes.
- Leave investment, ROI and payback to Phase 5.

## Phase 5 acceptance criteria

Analysts can evaluate whether a proposed change warrants investment, describe assumptions to stakeholders and test a less favorable forecast.

- Place financial analysis in Business Case with links from project overview and Scenario Comparison. Store a separate plan per scenario, including volume, implementation and recurring costs, other annual benefits, labor realization and a one-to-five-year horizon.
- Use the saved AS-IS and TO-BE workflows. Weight mutually exclusive routes by supplied percentages that sum to 100%. Withhold projections on missing required values, invalid routes, loops or disconnected maps. Distinguish blanks from zero and prevent negative inputs.
- Report annual current and proposed labor costs, manual capacity recovered, potential labor savings, realizable savings, gross benefits, annual net, first-year impact, first-year and period ROI, months to payback and cumulative impact. Exclude waiting and recognize labor increases in full. Explain the math and uncertainty in plain language.
- Present an assessment, interactive costs, annual benefits and expenses, cumulative cash flow and applicable break-even point. Compare saved scenarios and test volume, implementation cost and realization without changing saved values until applied.
- Count one selected valid forecast per active project. Keep illustrative demo amounts separate from real forecasts. Replace hardcoded dashboard totals.
- Record approval and all seven reported Phase 4 UAT passes. Keep final business case export outside Phase 5.

## Proposed seven-day plan

| Day | Phase | Outcome |
| --- | --- | --- |
| 1 | Dashboard | Capture project scope, validate local persistence and review design |
| 2–3 | Process Builder | Map current and proposed tasks, owners, decisions and handoffs |
| 4 | Process Analysis | Identify potential delays, costly steps, manual work and handoffs |
| 5 | Scenario Comparison | Compare alternatives against a consistent baseline |
| 6 | Business Case | Explain annual labor value, costs, payback and assumptions |
| 7 | Validation | Check arithmetic, usability and the interview walkthrough |

Phase 4 is approved. Phase 5 received visual approval. Phase 6 received visual approval. Phase 7 awaits owner acceptance. Keep development within seven days and use free open-source tools with zero additional development or deployment spend. No paid APIs or backend are needed. Keep the initial version local and single-user.

## Future measurement rules

Distinguish elapsed time from paid labor time. Calculate annual hours from effort saved per transaction and annual volume. Report recovered capacity separately from verified cash savings. Missing inputs must remain visibly unavailable. Validate assumptions with the process owner before presenting a recommendation.

## Phase 6 acceptance criteria

- Generate an editable 13-section decision brief from the project, selected scenario, both maps, threshold findings, operating measures and saved financial model. Include an executive summary, problem, objectives, assumptions and recommendation.
- Keep calculated tables tied to their sources. Flag missing inputs and stale drafts, block outdated exports and preserve written overrides on refresh. Separate projections from measured outcomes and branch totals from cycle time.
- Support adding, changing and removing risks with likelihood, impact and mitigation, phases with milestones, durations and departments, and KPIs with baseline, target and timeframe. Label illustrative suggestions and leave unsupported project details blank.
- Store drafts locally per project and scenario. Provide plain text copying, print and downloadable PDF with diagrams, tables, charts and pagination. Preview the same document delivered to the user.
- Keep public deployment outside Phase 6.


## Phase 7 release criteria

A first-time analyst can follow the dashboard guide, complete a scenario and download an accurate brief. Restore requires confirmation and affects only the illustrative project. A stale dashboard must retain unrelated new projects. Validate one complete reference case, negative and missing inputs, branch weighting, project isolation and browser persistence. Check a clean static build and review release risks. Owner acceptance and explicit Phase 8 authorization are separate gates.

### Final usability criteria

Provide Explore Demo, five linked readiness checks derived from saved records and a builder list that focuses incomplete activities. Distinguish structural boundaries from paid work. Show actionable calculation gaps, group advanced assumptions, show route shares only for splits and visually distinguish financial analysis from document generation. Preserve local records and illustrative labeling.

### Workspace refinement

Group Dashboard and Projects under Workspace. Group mapping, analysis, comparison, financial analysis and business case under Process intelligence. Reuse project lists and scenario calculations. Provide compact project rows with readiness and an actionable next step. Keep the selected scenario when switching between financial and document views. Provide local JSON backup, validation, confirmation, duplicate protection and storage failure handling.

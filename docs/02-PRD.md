# ProcessIQ product requirements

## Vision and users

Help business analysts, business systems analysts and technology consultants move from a documented business problem to an evidence-based workflow recommendation. Managers should be able to trace proposed benefits to assumptions and compare alternatives.

## Public entry and storage

- Serve the black and purple landing page at the root address with product previews, six capabilities, an illustrative case study, attribution and a browser storage notice.
- Explore Live Demo opens the invoice example without resetting edits. Start a Project opens the creation form. Show Continue Workspace when projects exist. The sidebar logo returns home.
- Keep data local to the site and browser profile. Local Workspace exports a JSON backup and validates imports before confirmation. Skip existing IDs. Warn about competing edits and offer a reload. Simultaneous changes are not merged.
- Provide direct hash links and a collapsible sidebar for seven workspaces. Use the five readiness indicators to identify missing inputs. Approval remains a separate business decision.

## Dashboard and Projects

- Require only a nonblank project name. Organization is optional. Create an Active project and open its builder immediately. Project Details supports later edits to organization, problem, objective and status (Active, Draft or Completed). Identify missing context in generated reports.
- Show recently edited projects first. Support opening, editing, confirmed deletion, case-insensitive name or organization search and status filtering. Offer recovery actions when no results appear.
- Persist projects across reloads, including an intentionally empty list. Show storage failures.
- Seed one labeled invoice example on first use. Count all active projects. Use the [dashboard rules](08-rules.md) for projections. Search and filters affect the list only.

## Process Builder

- Access a project map from the dashboard overview or the Process Builder sidebar. Switch projects without mixing their data.
- Support Start, Task, Decision and End on a pannable, zoomable canvas with fit controls. Allow click or drag creation, repositioning, connections, labeled outcomes, edits and removal.
- Use a toolbar, central map and properties panel. Capture a name, description, department, processing and waiting minutes, hourly labor rate in USD and manual or automated mode. Leave missing values unknown.
- Persist the map, positions, links, labels and properties locally per project. Start new projects empty. Provide a labeled illustrative invoice review with approval and correction paths.
- Count all activities. Sum recorded processing and waiting minutes separately, flag incomplete totals and make clear that branch totals do not measure elapsed cycle time.

## Process Analysis

- Show activity count, processing and waiting minutes, estimated labor per execution, percentage manual among classified activities and cross-department connections. Distinguish missing data from measured zero.
- Count unique steps once. Calculate labor as processing minutes × hourly rate ÷ 60. Require one continuous path and complete cost inputs for a per-execution estimate. Clearly qualify totals across branches.
- Compare time categories, rank labor costs and waits, and show the manual, automated and unclassified mix. Allow sorting and filtering of activity details.
- Flag waits from 60 minutes, processing from 30 minutes and activity labor from $25 by default. Persist positive project-specific limits. Rank by multiples of each limit with high priority starting at twice the limit.
- Review manual tasks for possible automation and cross-department transfers for ownership risks. Describe the business concern and a practical next step. Keep all flags investigative.
- Open the corresponding builder activity from the finding or table. Recalculate from saved data when revisiting analysis and when another tab saves changes.

## Scenario Comparison

- Create an independent TO-BE copy of the current AS-IS workflow, edit it with the existing builder, duplicate a proposal, rename it, document the rationale and delete with confirmation.
- Keep proposals in a separate project-specific store. Persist names, maps, proposed changes, business justification, assumptions and expected benefits across reloads. Scenario editing must never write to AS-IS storage.
- Provide a project and scenario selector, read-only workflow previews, a selected scenario impact table and a summary across all proposals. Include one labeled illustrative invoice proposal.
- Compare activity count, processing, waiting, estimated cycle time, labor per execution, manual and automated counts and department handoffs. Reuse Process Analysis calculations. Show signed differences and percentages against the current baseline. Suppress incomplete values and percentages with zero denominators.
- Treat processing and waiting as mapped totals. Require one continuous path and sufficient inputs for cycle time or labor per execution. Do not count waiting as paid labor. Distinguish model estimates from measured outcomes.

## Financial Analysis

- Open Financial Analysis as a separate workspace. Prepare Business Case passes the selected project and scenario to the report. Store a separate plan per scenario, including volume, implementation and recurring costs, other annual benefits, labor realization and a one-to-five-year horizon.
- Use the saved AS-IS and TO-BE workflows. Weight mutually exclusive routes by supplied percentages that sum to 100%. Withhold projections on missing required values, invalid routes, loops or disconnected maps. Distinguish blanks from zero and prevent negative inputs.
- Report annual current and proposed labor costs, manual capacity recovered, potential labor savings, realizable savings, gross benefits, annual net, first-year impact, first-year and period ROI, months to payback and cumulative impact. Exclude waiting and recognize labor increases in full. Explain the math and uncertainty in plain language.
- Present an assessment, interactive costs, annual benefits and expenses, cumulative cash flow and applicable break-even point. Compare saved scenarios and test volume, implementation cost and realization without changing saved values until applied.
- Count one selected valid forecast per active project. Keep illustrative demo amounts separate from real forecasts.

## Business Case

- Generate an editable 13-section decision brief from the project, selected scenario, both maps, threshold findings, operating measures and saved financial model. Include an executive summary, problem, objectives, assumptions and recommendation.
- Keep calculated tables tied to their sources. Flag missing inputs and stale drafts, block outdated exports and preserve written overrides on refresh. Separate projections from measured outcomes and branch totals from cycle time.
- Support adding, changing and removing risks with likelihood, impact and mitigation, phases with milestones, durations and departments, and KPIs with baseline, target and timeframe. Label illustrative suggestions and leave unsupported project details blank.
- Store drafts locally per project and scenario. Provide plain text copying, print and downloadable PDF with diagrams, tables, charts and pagination. Preview the same document delivered to the user.
- Keep assumptions in Financial Analysis. Link incomplete forecasts back to that workspace and preserve manually edited narratives after refresh.
- Use white pages for printing. The sample spans five pages. Longer reports can paginate further.

See the [acceptance register](06-results.md) and [release limitations](10-readiness.md).

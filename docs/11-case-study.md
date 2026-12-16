# ProcessIQ | Should Finance pilot automated invoice matching?

**Business Analyst portfolio case study** · Illustrative scenario · No live client data or measured savings

## The decision

Meridian Industries, a fictional company, reviews 12,000 invoices a year. Manual matching takes 12 minutes per invoice. The approval decision adds 480 minutes of waiting. Finance needs to know which change could release staff capacity, which could shorten delays, and whether the investment warrants a pilot.

## How I approached the problem

I mapped the current process from receipt through approval or correction. I separated time spent working from time spent waiting. That distinction changed the proposal. Reminders could reduce an approval queue, but only reducing paid work would support a labor savings estimate.

I modeled a second workflow with automatic matching, exception routing and reminders. Finance retains the payment decision. Both scenarios assume 90% of invoices proceed to scheduling and 10% require correction. This holds the transaction mix constant and avoids charging every invoice for both paths.

## Why I designed ProcessIQ this way

| Decision | Business reason |
|---|---|
| Keep the original map and edit a copy | Reviewers can challenge a proposed change against a stable baseline. |
| Flag potential issues using visible thresholds | Analysts can explain why a step warrants investigation and validate it with its owner. |
| Separate available capacity from realizable savings | Finance can test how much freed staff time has economic value. |
| Refresh the report while preserving written comments | Sponsors see updated numbers without losing the analyst’s rationale. |

## Investment case

The proposed change removes 12 minutes of manual matching per invoice. The proposed two minutes of automated processing carry zero hourly labor cost. Annual capacity released is 12,000 × 12 ÷ 60 = **2,400 hours**. At $32 per hour this represents $76,800 of potential labor value.

| Illustrative annual impact | USD |
|---|---:|
| Labor value realized at 75% | $57,600 |
| Other assumed benefits requiring validation | $3,000 |
| Recurring operating costs | −$9,000 |
| **Projected net savings** | **$51,600** |

With $45,000 upfront, the model projects **10.47 months to payback** and **$109,800 cumulative impact over three years**, equivalent to 244% ROI. The proposed approval wait falls from 480 to 120 minutes. That target contributes no direct labor savings.

## Recommendation and limits

Pilot matching on a controlled invoice sample. Compare manual minutes, approval wait and incorrect matches against a baseline. Ask Finance to validate the realization rate and other benefits before scaling. At 50% realization, annual net drops to $32,400 and payback extends to 16.67 months. If approval controls weaken or released time cannot be put to productive use, revisit the proposal.

## Interview walkthrough

Choose **Explore Live Demo**, locate the approval delay in Process Analysis, then show the matching change in Scenario Comparison. In Financial Analysis, explain the 75% assumption before choosing **Prepare Business Case** and **Preview & export**. Use the [calculation notes](08-rules.md) to reconcile the numbers and the [traceability matrix](04-RTM.md) to explain how requirements were tested.

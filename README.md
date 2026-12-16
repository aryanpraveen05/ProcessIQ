# ProcessIQ

[Explore ProcessIQ](https://processiq-delta.vercel.app) · Select **Explore Live Demo** to start.

A business analyst portfolio application for mapping workflows, assessing changes and presenting an investment decision. Visitors can explore a complete example without registering.

![ProcessIQ landing page and illustrative invoice projections](docs/dark-mode/00-landing.png)

## The business decision

Should Finance pilot automated invoice matching? A long approval queue can delay payments, but a shorter wait alone does not reduce payroll. ProcessIQ separates processing time, waiting time and the share of released labor capacity that Finance expects to realize.

Choose **Explore Live Demo** on the landing page. Follow the illustrative invoice project from the current workflow through the proposed process and financial assumptions. At 75% realization the model projects $51,600 in annual net savings and a 10.47-month payback. These are fictional scenario estimates. [Review the assumptions](docs/11-case-study.md) or [read the sample business case](ProcessIQ-Invoice-Business-Case.pdf).

## Product walkthrough

| Workspace | What to explore |
| --- | --- |
| [Dashboard](docs/dark-mode/01-dashboard.png) and [Projects](docs/dark-mode/02-projects.png) | View readiness, create a project or restore the demo |
| [Process Builder](docs/dark-mode/03-builder.png) | Connect activities and record time, labor rates and ownership |
| [Process Analysis](docs/dark-mode/04-analysis.png) | Investigate long queues, handoffs and high-cost work |
| [Scenario Comparison](docs/dark-mode/05-comparison.png) | Change a copy and compare it with the original |
| [Financial Analysis](docs/dark-mode/06-finance.png) | Test volume, realization, branch probabilities, costs and payback |
| [Business Case](docs/dark-mode/07-case.png) | Review assumptions, risks, milestones and KPIs before exporting a PDF |

![ProcessIQ scenario comparison](docs/dark-mode/05-comparison.png)

[Business analysis portfolio](docs/README.md) · [User guide](docs/09-guide.md) · [Calculation rules](docs/08-rules.md) · [Test results](docs/06-results.md)

## Data and limitations

**Projects are stored locally in the visitor’s browser.** Use illustrative information only. Storage is unencrypted and specific to the site, browser and profile. Clearing site data or closing a private session can remove work. Use **Local Workspace** to export a backup and import it on a different site or device. Protect downloaded files separately.

Edit in one tab at a time. There is no collaborative merge, automatic cloud recovery or account sync. Desktop Chrome is the primary tested environment. Complex workflows can require additional assumptions before per-execution estimates are available.

## Local setup

React and TypeScript run in the browser. Vite builds the static site. Tailwind CSS, Inter and Lucide support the interface, React Flow handles mapping, Recharts renders visualizations and pdfmake and PDF.js generate and preview documents.

With Node.js 24 and npm, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. No API keys, database or environment variables are required.

- Run `npm test` for automated calculation, document and persistence checks.
- Run `npm run build` to type-check and produce the static `dist/` directory.
- Run `npx vite preview` to serve that build locally.
- For optional browser regression, make Playwright Core and Chrome available and run `node tests/browser-journey.cjs` with `PROCESSIQ_URL` set to the local site origin. Use an isolated test directory for downloaded artifacts.

See [release notes and hosting settings](docs/10-readiness.md) for deployment checks.

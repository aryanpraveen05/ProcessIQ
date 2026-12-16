# ProcessIQ

[Explore ProcessIQ](https://processiq-delta.vercel.app) · Select **Explore Live Demo** to start.

ProcessIQ helps business analysts and consultants map a workflow, investigate delays and compare the cost of proposed changes. The same project data feeds the forecast and an editable business case, so a reviewer can trace the recommendation back to its assumptions.

No account is required. Choose **Start a Project** for a blank workflow or **Continue Workspace** to revisit projects saved in this browser. The ProcessIQ logo returns to the landing page.

![ProcessIQ landing page and illustrative invoice projections](docs/dark-mode/00-landing.png)

## The business decision

Should Finance pilot automated invoice matching? A long approval queue can delay payments, but a shorter wait alone does not reduce payroll. ProcessIQ separates processing time, waiting time and the share of released labor capacity that Finance expects to realize.

Choose **Explore Live Demo** on the landing page. Follow the illustrative invoice project from the current workflow through the proposed process and financial assumptions. In this **fictional case study**, the model assumes that 75% of released labor value can be realized. It projects **$51,600 annual net savings**, **10.47 months to payback** and **244% three-year ROI**. No savings have been measured or claimed for an actual organization. [Review the assumptions](docs/11-case-study.md) or [read the sample business case](ProcessIQ-Invoice-Business-Case.pdf).

## Product walkthrough

| Workspace | What to explore |
| --- | --- |
| [Dashboard](docs/dark-mode/01-dashboard.png) and [Projects](docs/dark-mode/02-projects.png) | View readiness, create a project or restore the demo |
| [Process Builder](docs/dark-mode/03-builder.png) | Connect activities and record time, labor rates and ownership |
| [Process Analysis](docs/dark-mode/04-analysis.png) | Investigate long queues, handoffs and high-cost work |
| [Scenario Comparison](docs/dark-mode/05-comparison.png) | Change a copy and compare it with the original |
| [Financial Analysis](docs/dark-mode/06-finance.png) | Compare projections and test assumptions. Choose **Prepare Business Case** to use the saved forecast |
| [Business Case](docs/dark-mode/07-case.png) | Edit the 13-section report, review risks and KPIs, then preview and export a PDF |

![ProcessIQ scenario comparison](docs/dark-mode/05-comparison.png)

[Business analysis portfolio](docs/README.md) · [User guide](docs/09-guide.md) · [Calculation rules](docs/08-rules.md) · [Test results](docs/06-results.md)

## Data and limitations

**Projects are stored locally in the visitor’s browser.** Use illustrative information only. Storage is unencrypted and specific to the site, browser and profile. Clearing site data or closing a private session can remove work. Use **Local Workspace** to export a backup and import it on a different site or device. Protect downloaded files separately.

Edit in one tab at a time. There is no collaborative merge, automatic cloud recovery or account sync. Desktop Chrome is the primary tested environment. Complex workflows can require additional assumptions before per-execution estimates are available.

## Technology stack

React and TypeScript run in the browser. Vite builds the static site. Tailwind CSS, Inter and Lucide support the interface, React Flow handles mapping, Recharts renders visualizations and pdfmake and PDF.js generate and preview documents.

## Local setup

With Node.js 24 and npm, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. No API keys, database or environment variables are required.

- Run `npm test` for automated calculation, document and persistence checks.
- Run `npm run build` to type-check and produce the static `dist/` directory.
- Run `npx vite preview` to serve that build locally.
- For optional browser regression, make Playwright Core and Chrome available and run `node tests/browser-journey.cjs` with `PROCESSIQ_URL` set to the local site origin. The script uses fresh browser contexts and writes a screenshot and a test PDF. Keep test downloads private.

See [release notes and hosting settings](docs/10-readiness.md) for deployment checks.

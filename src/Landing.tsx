import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChartNoAxesCombined,
  FileDown,
  FileText,
  GitCompareArrows,
  Workflow,
  ChartPie,
  HardDrive,
  Play,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { demo, loadProjects, type Project } from "./projects";
import { changeProject } from "./recovery";
import { ProjectDialog } from "./ProjectDialog";
import "./landing.css";

const capabilities = [
  [
    Workflow,
    "Process mapping",
    "Map each step, decision and handoff in your current workflow.",
  ],
  [
    ChartPie,
    "Operational analysis",
    "Find long waits, costly tasks and manual work worth reviewing.",
  ],
  [
    GitCompareArrows,
    "Scenario comparison",
    "Compare proposed changes side by side with the original process.",
  ],
  [
    ChartNoAxesCombined,
    "Financial forecasting",
    "Estimate savings, return on investment and time to payback.",
  ],
  [
    FileText,
    "Business case generation",
    "Build a decision brief with risks, milestones and success measures.",
  ],
  [
    FileDown,
    "PDF reporting",
    "Export the business case with process maps, charts and financial tables.",
  ],
] as const;
const previews = [
  [
    "Process map",
    "map",
    "Invoice receipt, verification and approval branching to payment or correction",
  ],
  [
    "Analysis",
    "analysis",
    "Invoice processing and waiting time, activity mix, costs and delays",
  ],
  [
    "Forecast",
    "forecast",
    "Illustrative operating costs, benefits and cumulative cash flow",
  ],
] as const;
export default function Landing({ open }: { open: (id: string) => void }) {
  const [projects, set] = useState(() => loadProjects(false));
  const [creating, create] = useState(false);
  const [failed, warn] = useState(false);
  const [tab, select] = useState(0);
  useEffect(() => {
    const sync = () => set(loadProjects(false));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function save(p: Project) {
    if (changeProject(p, "save")) open(p.id);
    else warn(true);
  }
  function explore() {
    const latest = loadProjects(false);
    if (!latest) return warn(true);
    if (latest.some((p) => p.id === demo.id)) open(demo.id);
    else save(demo);
  }
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView();
  return (
    <div className="landing">
      <div className="siteBar">
        <div className="siteWidth">
          <div className="brand">
            <img src="/favicon.svg" alt="" width="32" height="32" />
            <span>
              Process<span className="iq">IQ</span>
            </span>
          </div>
          <div className="siteLinks">
            <button onClick={() => jump("capabilities")}>Capabilities</button>
            <button onClick={() => jump("invoice")}>Case study</button>
          </div>
          {projects?.length ? (
            <a href="#dashboard">
              Continue Workspace <ArrowRight />
            </a>
          ) : (
            <button onClick={() => create(true)}>
              Start a Project <ArrowUpRight />
            </button>
          )}
        </div>
      </div>
      <div className="siteWidth">
        <section className="intro">
          <div>
            <div className="eyebrow">Business process intelligence</div>
            <h1>
              Understand processes. <br />
              Identify inefficiencies. <br />
              <span>Drive transformation.</span>
            </h1>
            <p>
              ProcessIQ helps business analysts and consultants map workflows,
              uncover delays and compare the financial impact of proposed
              changes.
            </p>
            <div className="entry">
              <button className="primary" onClick={explore}>
                <Play /> Explore Live Demo
              </button>
              <button onClick={() => create(true)}>
                <Plus /> Start a Project
              </button>
            </div>
            <div className="privacy">
              <HardDrive />
              No account required. Projects are stored locally in this browser.
            </div>
            {failed && !creating && (
              <p role="alert">
                Unable to open the project. Check browser storage and try again.
              </p>
            )}
          </div>
          <figure className="productView">
            <figcaption>
              <Workflow /> Invoice approval <span>Illustrative demo</span>
            </figcaption>
            <div className="screen">
              <img
                key={tab}
                src={"/" + previews[tab][1] + ".png"}
                alt={previews[tab][2]}
              />
            </div>
            <div className="previewSwitch">
              {previews.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={i === tab}
                  onClick={() => select(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          </figure>
        </section>
        <section id="capabilities">
          <h2>Core capabilities</h2>
          <div className="capGrid">
            {capabilities.map(([Icon, title, text]) => (
              <div key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="invoice">
          <div className="eyebrow">Case study · Illustrative projections</div>
          <h2>Invoice Approval Optimization</h2>
          <p>
            What if Finance automated invoice matching? At 12,000 invoices per
            year, the demo models a 75% realization of potential labor savings
            and a $45,000 upfront investment. Shorter approval waits add no
            direct labor savings.
          </p>
          <dl>
            {[
              ["$51,600", "Annual net savings"],
              ["10.47 months", "Payback period"],
              ["244%", "Three-year ROI"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button onClick={explore}>
            Explore invoice workflow <ArrowRight />
          </button>
        </section>
        <div className="byline" role="contentinfo">
          Designed and developed by Aryan Praveen.
        </div>
      </div>
      {creating && (
        <ProjectDialog
          state={{ mode: "New Project" }}
          failed={failed}
          change={() => {
            create(false);
            warn(false);
          }}
          commit={save}
        />
      )}
    </div>
  );
}

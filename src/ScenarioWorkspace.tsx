import { ProjectDetails } from "./ProjectDialog";
import { lazy, Suspense } from "react";
import { loadRules } from "./analysis";
const BusinessCase = lazy(() => import("./BusinessCase"));
import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { blank, loadBudget } from "./finance";
import "./finance.css";
const FinancialAnalysis = lazy(() => import("./FinancialAnalysis"));
import { loadProjects } from "./projects";
import { loadWorkflow } from "./workflow";
import { readScenarios } from "./scenarios";
type Props = { writing: boolean; id?: string; sid?: string };
export default function ScenarioWorkspace({ id, sid, writing }: Props) {
  const [projects, setProjects] = useState(loadProjects);
  const project = id ? projects?.find((p) => p.id === id) : projects?.[0];
  const [base] = useState(() => project && loadWorkflow(project.id));
  const [list] = useState(
    () => project && base && readScenarios(project.id, base),
  );
  const [budget, update] = useState(() => project && loadBudget(project.id));
  const section = writing ? "business-case" : "financial-analysis";
  if (!project || !base || !list || !budget)
    return (
      <div className="panel empty">
        <h2>
          {projects?.length === 0
            ? "Create a project to begin"
            : "Project or financial data unavailable"}
        </h2>
        <a href="#dashboard">Return to dashboard</a>
      </div>
    );
  const pid = project.id;
  const selected = list.find((s) => s.id === (sid || budget.choice)) ?? list[0];
  const choose = (id: string) =>
    (location.hash = section + "/" + pid + "/" + id);
  const compare =
    "#scenario-comparison/" + pid + (selected ? "/" + selected.id : "");
  const saved = budget.plans[selected?.id] ?? blank();
  return (
    <div className="finance">
      <div className="row">
        <div>
          <h1>{writing ? "Business Case" : "Financial Analysis"}</h1>
          <div className="fin-select">
            <select
              aria-label={
                writing ? "Business case project" : "Financial project"
              }
              value={pid}
              onChange={(e) => (location.hash = section + "/" + e.target.value)}
            >
              {projects!.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {selected && (
              <select
                aria-label={
                  writing ? "Business case scenario" : "Financial scenario"
                }
                value={selected.id}
                onChange={(e) => choose(e.target.value)}
              >
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <ProjectDetails project={project} onSave={setProjects} />
          </div>
        </div>
        {writing && selected ? (
          <a
            className="link"
            href={"#financial-analysis/" + pid + "/" + selected.id}
          >
            Review Financial Analysis ↗
          </a>
        ) : (
          <a className="link" href={compare}>
            Scenario Comparison ↗
          </a>
        )}
      </div>
      {selected && writing ? (
        <Suspense fallback={<p>Preparing document…</p>}>
          <BusinessCase
            key={pid + selected.id}
            source={{
              project,
              scenario: selected,
              base,
              input: saved,
              rules: loadRules(pid),
            }}
          />
        </Suspense>
      ) : !selected ? (
        <section className="panel empty">
          <ChartNoAxesCombined />
          <h2>Create a TO-BE scenario first</h2>
          <p>
            Compare a proposed workflow with the current process to estimate
            financial impact.
          </p>
          <a href={compare}>Create a scenario</a>
        </section>
      ) : (
        <Suspense fallback={<p>Loading financial analysis…</p>}>
          <FinancialAnalysis
            {...{
              pid,
              base,
              list,
              selected,
              budget,
              update,
              choose,
              compare,
              saved,
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

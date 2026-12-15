import { memo } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { loadWorkflow, gapsFor, type Workflow } from "./workflow";
import { loadBudget, calculate } from "./finance";
import { readScenarios } from "./scenarios";
import { loadRules } from "./analysis";
import { starter, fingerprint, caseKey, generate } from "./caseModel";
import type { Project } from "./projects";

function mapped(flow: Workflow) {
  const ids = new Set(flow.nodes.map((n) => n.id));
  const incoming = new Set(flow.edges.map((e) => e.target));
  const roots = flow.nodes.filter((n) => !incoming.has(n.id));
  if (
    roots.length !== 1 ||
    !flow.nodes.some(
      (n) => n.data.kind === "Task" || n.data.kind === "Decision",
    )
  )
    return false;
  const reached = new Set([roots[0].id]);
  for (const id of reached)
    for (const e of flow.edges)
      if (e.source === id && ids.has(e.target)) reached.add(e.target);
  return reached.size === ids.size;
}
export const Progress = memo(function Progress({
  project,
  compact = false,
}: {
  compact?: boolean;
  project: Project;
}) {
  const id = project.id,
    base = loadWorkflow(id),
    budget = loadBudget(id);
  if (!base || !budget)
    return <p>Project data unavailable. Check browser storage.</p>;
  const list = readScenarios(id, base) ?? [];
  const scenario = list.find((s) => s.id === budget.choice) ?? list[0];
  const map = mapped(base),
    analysis = map && base.nodes.every((n) => !gapsFor(n.data).length);
  const compared =
    !!scenario &&
    map &&
    mapped(scenario.flow) &&
    scenario.flow.nodes.every((n) => !gapsFor(n.data).length) &&
    analysis;
  const input = scenario && budget.plans[scenario.id];
  const finance = !!(input && calculate(base, scenario.flow, input).result);
  let ready = false;
  if (compared && finance) {
    const source = { project, scenario, base, input, rules: loadRules(id) };
    const draft = starter(caseKey(id, scenario.id), source);
    ready =
      !!draft &&
      draft.version === fingerprint(source) &&
      !generate(source, draft).gaps.length;
  }
  const done = [map, analysis, compared, finance, ready];
  const steps = [
    "Process Mapping",
    "Process Analysis",
    "Scenario Comparison",
    "Financial Analysis",
    "Business Case",
  ];
  const hint = [
    "Connect the current workflow including a task or decision",
    "Complete the current activity fields",
    "Complete both connected maps",
    "Complete the forecast inputs",
    "Complete project details, scenario notes and report sections, then refresh",
  ];
  const sid = scenario ? "/" + scenario.id : "";
  const links = [
    "process-builder/" + id,
    "process-analysis/" + id,
    "scenario-comparison/" + id + sid,
    "financial-analysis/" + id + sid,
    "business-case/" + id + sid,
  ];
  return (
    <div className="progress7">
      <strong>{done.filter(Boolean).length}/5 ready</strong>
      {steps.map((label, i) => {
        const Icon = done[i] ? CheckCircle2 : Circle;
        const title =
          label +
          " · " +
          (done[i] ? "Ready" : hint[i]) +
          (i >= 2 && scenario ? " · " + scenario.name : "");
        return (
          <a
            key={label}
            href={"#" + links[i]}
            aria-label={title}
            title={title}
            className={done[i] ? "ready" : ""}
          >
            {compact ? (
              <i />
            ) : (
              <>
                <Icon size={14} />
                {label}
              </>
            )}
          </a>
        );
      })}
      {done.includes(false) && (
        <a className="next-step" href={"#" + links[done.indexOf(false)]}>
          {hint[done.indexOf(false)]} ↗
        </a>
      )}
    </div>
  );
});

import {
  loadProjects,
  saveProjects,
  statuses,
  type Project,
} from "./projects.ts";
import { workflowKey, loadWorkflow, kinds, type Workflow } from "./workflow.ts";
import { readScenarios, scenarioKey, type Scenario } from "./scenarios.ts";
import { budgetKey, loadBudget, fields, type Budget } from "./finance.ts";
import { ruleKey, loadRules, validLimit, type Rules } from "./analysis.ts";
import { caseKey, groups, type Draft } from "./caseModel.ts";

type RecordSet = {
  project: Project;
  base: Workflow;
  scenarios: Scenario[];
  rules: Rules;
  budget: Budget;
  drafts: Record<string, Draft>;
};
const format = "ProcessIQ-1";
function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Invalid backup");
}
const text = (x: unknown) => typeof x === "string";
const id = (s: string) =>
  text(s) && /^[a-zA-Z0-9_-]{1,128}$/.test(s) && !(s in Object.prototype);
const amount = (x: string) =>
  text(x) && (x === "" || (x.trim() !== "" && Number.isFinite(+x) && +x >= 0));
function unique(items: { id: string }[]) {
  check(
    Array.isArray(items) &&
      items.every((i) => id(i.id)) &&
      new Set(items.map((i) => i.id)).size === items.length,
  );
}
function validateMap(flow: Workflow) {
  unique(flow.nodes);
  const ids = new Set(flow.nodes.map((n) => n.id));
  for (const n of flow.nodes) {
    const d = n.data;
    check(
      n.type === "activity" &&
        Number.isFinite(n.position.x) &&
        Number.isFinite(n.position.y) &&
        kinds.includes(d.kind) &&
        [d.name, d.department, d.description].every(text) &&
        [d.processing, d.waiting, d.cost].every(amount) &&
        ["", "Manual", "Automated"].includes(d.mode),
    );
  }
  check(Array.isArray(flow.edges));
  for (const e of flow.edges)
    check(
      text(e.id) &&
        ids.has(e.source) &&
        ids.has(e.target) &&
        (e.label == null || text(e.label)),
    );
  // Only restore fields used by the workflow editor.
  flow.nodes = flow.nodes.map(({ id, type, position, data }) => ({
    id,
    type,
    position,
    data,
  }));
  flow.edges = flow.edges.map(({ id, source, target, label }) => ({
    id,
    source,
    target,
    label,
  }));
}
function record(v: unknown) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
export function parseBackup(raw: string): RecordSet[] {
  const file = JSON.parse(raw);
  check(file.format === format && Array.isArray(file.projects));
  const rows: RecordSet[] = file.projects;
  unique(rows.map((r) => r.project));
  for (const { project: p, base, scenarios, rules, budget, drafts } of rows) {
    check(
      [p.name, p.problem, p.objective, p.organization].every(text) &&
        p.name.trim() &&
        statuses.includes(p.status) &&
        Number.isFinite(p.updated),
    );
    validateMap(base);
    unique(scenarios);
    check(
      record(rules) &&
        [rules.processing, rules.waiting, rules.labor].every(validLimit),
    );
    for (const s of scenarios) {
      check(
        [s.name, s.changes, s.justification, s.assumptions, s.benefits].every(
          text,
        ) && s.name.trim(),
      );
      validateMap(s.flow);
    }
    const has = (key: string) => scenarios.some((s) => s.id === key);
    check(
      record(budget) &&
        record(budget.plans) &&
        record(drafts) &&
        (!budget.choice || has(budget.choice)),
    );
    for (const [key, input] of Object.entries(budget.plans)) {
      check(
        has(key) &&
          record(input) &&
          Object.keys(fields).every((k) =>
            amount(input[k as keyof typeof fields]),
          ) &&
          record(input.splits) &&
          Object.values(input.splits).every(amount),
      );
    }
    for (const [key, d] of Object.entries(drafts)) {
      check(
        has(key) &&
          text(d.version) &&
          record(d.notes) &&
          Object.keys(d.notes).every((k) => /^([0-9]|1[0-2])$/.test(k)) &&
          Object.values(d.notes).every(text),
      );
      for (const k of Object.keys(groups) as (keyof typeof groups)[]) {
        check(
          Array.isArray(d[k]) &&
            d[k].every(
              (e) =>
                Array.isArray(e.cells) &&
                e.cells.length === groups[k].length &&
                e.cells.every(text) &&
                typeof e.suggested === "boolean" &&
                (!e.metric || ["processing", "waiting"].includes(e.metric)),
            ),
        );
      }
    }
  }
  return rows;
}
export function exportWorkspace() {
  const projects = loadProjects();
  check(projects);
  const rows = projects.map((project) => {
    const id = project.id,
      base = loadWorkflow(id);
    check(base);
    const scenarios = readScenarios(id, base);
    check(scenarios);
    const drafts: Record<string, Draft> = {};
    for (const s of scenarios) {
      const raw = localStorage.getItem(caseKey(id, s.id));
      if (raw !== null) drafts[s.id] = JSON.parse(raw);
    }
    return {
      project,
      base,
      scenarios,
      rules: loadRules(id),
      budget: loadBudget(id),
      drafts,
    };
  });
  const raw = JSON.stringify({ format, projects: rows });
  parseBackup(raw);
  return raw;
}
export function restore(rows: RecordSet[]) {
  const previous = loadProjects();
  check(previous);
  const add = rows.filter((r) => !previous.some((p) => p.id === r.project.id));
  const written: string[] = [];
  function put(key: string, value: unknown) {
    check(localStorage.getItem(key) === null);
    localStorage.setItem(key, JSON.stringify(value));
    written.push(key);
  }
  try {
    for (const r of add) {
      const id = r.project.id;
      put(workflowKey(id), r.base);
      put(ruleKey(id), r.rules);
      put(scenarioKey(id), r.scenarios);
      put(budgetKey(id), r.budget);
      for (const [sid, d] of Object.entries(r.drafts)) put(caseKey(id, sid), d);
    }
    if (add.length)
      check(saveProjects([...add.map((r) => r.project), ...previous]));
  } catch (error) {
    for (const key of written) localStorage.removeItem(key);
    throw error;
  }
  return add.length;
}

import type { Workflow } from "./workflow";
import type { Report } from "./analysis";

export type Scenario = {
  id: string;
  name: string;
  changes: string;
  justification: string;
  assumptions: string;
  benefits: string;
  flow: Workflow;
};
export const scenarioKey = (project: string) =>
  "processiq.scenarios.v1." + project;
export function copyScenario(flow: Workflow, source?: Scenario): Scenario {
  return {
    changes: "",
    justification: "",
    assumptions: "",
    benefits: "",
    ...source,
    id: crypto.randomUUID(),
    name: source ? "Copy of " + source.name : "",
    flow: structuredClone(flow),
  };
}
function example(flow: Workflow) {
  const s = copyScenario(flow);
  Object.assign(s, {
    id: "routing",
    name: "Automated matching & routing",
    changes:
      "Match invoices automatically and route exceptions to Finance with reminders.",
    justification:
      "Reduce time in approval queues while retaining the payment decision.",
    assumptions:
      "Illustrative targets assume reliable purchase order data, automated matching and daily approval coverage.",
    benefits:
      "Less manual verification and shorter queues. Validate the estimates in a pilot.",
  });
  for (const n of s.flow.nodes) {
    if (n.id === "check")
      Object.assign(n.data, {
        name: "Auto-match invoice",
        description: "Match purchase order and receipt records automatically.",
        processing: "2",
        waiting: "5",
        cost: "0",
        mode: "Automated",
      });
    if (n.id === "approve") n.data.waiting = "120";
  }
  return s;
}
export function readScenarios(
  project: string,
  base?: Workflow,
): Scenario[] | null {
  try {
    const raw = localStorage.getItem(scenarioKey(project));
    if (raw === null) {
      if (project !== "demo" || !base) return [];
      const list = [example(base)];
      saveScenarios(project, list);
      return list;
    }
    const list = JSON.parse(raw);
    return Array.isArray(list) &&
      list.every(
        (s) =>
          s.id &&
          typeof s.name === "string" &&
          Array.isArray(s.flow.nodes) &&
          Array.isArray(s.flow.edges),
      )
      ? list
      : null;
  } catch {
    return null;
  }
}
export function saveScenarios(project: string, list: Scenario[]) {
  localStorage.setItem(scenarioKey(project), JSON.stringify(list));
}
export function saveFuture(project: string, id: string, flow: Workflow) {
  const list = readScenarios(project);
  const target = list?.find((s) => s.id === id);
  if (!list || !target) throw Error("Scenario unavailable");
  target.flow = flow;
  saveScenarios(project, list);
}

export function metrics(r: Report) {
  const count = r.rows.length;
  const processing = r.processing.missing ? null : r.processing.value;
  const waiting = r.waiting.missing ? null : r.waiting.value;
  const classified =
    count > 0 && r.manual + r.automated + r.boundaries === count;
  return {
    activities: count,
    processing,
    waiting,
    cycle:
      r.single && processing !== null && waiting !== null
        ? processing + waiting
        : null,
    labor: r.perExecution,
    manual: classified ? r.manual : null,
    automated: classified ? r.automated : null,
    handoffs: count && !r.unknown ? r.handoffs : null,
  };
}
export type Values = ReturnType<typeof metrics>;
export function difference(base: number | null, future: number | null) {
  if (base === null || future === null) return { change: null, percent: null };
  const change = +(future - base).toFixed(10);
  return { change, percent: base === 0 ? null : (change / base) * 100 };
}

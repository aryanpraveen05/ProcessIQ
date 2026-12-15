import { boundary, valuesFor, type Workflow } from "./workflow.ts";

export const defaults = { waiting: 60, processing: 30, labor: 25 };
export type Rules = typeof defaults;
export const ruleKey = (id: string) => "processiq.thresholds.v1." + id;
export const validLimit = (n: number) => Number.isFinite(n) && n > 0;
export function loadRules(id: string): Rules {
  try {
    const stored = JSON.parse(localStorage.getItem(ruleKey(id)) || "null");
    if (stored && Object.keys(defaults).every((k) => validLimit(stored[k])))
      return stored;
  } catch {}
  return defaults;
}
export const number = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 3 });
export const dollars = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
function read(value: string) {
  return value?.trim() && Number.isFinite(+value) && +value >= 0
    ? +value
    : null;
}
function sum(values: (number | null)[]) {
  const entered = values.filter((v) => v !== null);
  return {
    value: entered.length ? entered.reduce((a, b) => a + b, 0) : null,
    missing: values.length - entered.length,
  };
}
export type Finding = {
  id: string;
  name: string;
  title: string;
  reason: string;
  action: string;
  score: number;
};
export function analyze(flow: Workflow, rules: Rules = defaults) {
  const unique = new Map(flow.nodes.map((n) => [n.id, valuesFor(n.data)]));
  const rows = Array.from(unique, ([id, data]) => {
    const processing = read(data.processing),
      waiting = read(data.waiting),
      rate = read(data.cost);
    const labor =
      processing === null || rate === null ? null : (processing * rate) / 60;
    return {
      id,
      name: data.name.trim() || "Untitled activity",
      kind: data.kind,
      department: data.department.trim(),
      mode: data.mode,
      processing,
      waiting,
      labor,
    };
  });
  const findings: Finding[] = [];
  const index = new Map(rows.map((r) => [r.id, r]));
  for (const r of rows) {
    const flag = (
      score: number,
      title: string,
      reason: string,
      action: string,
    ) =>
      findings.push({ id: r.id, name: r.name, score, title, reason, action });
    if (r.waiting !== null && r.waiting >= rules.waiting) {
      const owner = r.department || "the activity owner";
      const action =
        r.kind === "Decision"
          ? "Ask " +
            owner +
            " to review decision deadlines and backup coverage."
          : "Ask " +
            owner +
            " to compare arrival times with work schedules and check for batch delays.";
      flag(
        r.waiting / rules.waiting,
        number(r.waiting) + " min waiting",
        "The wait meets or exceeds the " +
          number(rules.waiting) +
          " min limit and may delay downstream work.",
        action,
      );
    }
    if (r.processing !== null && r.processing >= rules.processing)
      flag(
        r.processing / rules.processing,
        number(r.processing) + " min processing",
        "Long processing may limit how much work gets done.",
        "Observe a few executions and identify repeated steps or rework.",
      );
    if (r.labor !== null && r.labor >= rules.labor)
      flag(
        r.labor / rules.labor,
        dollars(r.labor) + " labor cost",
        "This activity may contribute heavily to the cost of each case.",
        "Validate the hourly rate and review which steps require specialist time.",
      );
    if (r.mode === "Manual" && r.kind === "Task")
      flag(
        0.5,
        "Manual task",
        "Repeated manual input may consume staff time or introduce errors.",
        "Check frequency, exceptions and controls before considering automation.",
      );
  }
  let handoffs = 0,
    unknown = 0,
    invalid = false;
  const next = new Map<string, Set<string>>();
  const incoming = new Map<string, number>();
  for (const { source, target } of flow.edges) {
    const a = index.get(source),
      b = index.get(target);
    if (!a || !b) {
      invalid = true;
      continue;
    }
    const links = next.get(source) ?? new Set<string>();
    if (links.has(target)) continue;
    links.add(target);
    next.set(source, links);
    incoming.set(target, (incoming.get(target) ?? 0) + 1);
    if (!a.department || !b.department) {
      unknown++;
      continue;
    }
    if (a.department.toLowerCase() === b.department.toLowerCase()) continue;
    handoffs++;
    findings.push({
      id: b.id,
      name: b.name,
      title: a.department + " → " + b.department,
      score: 0.25,
      reason: "The transfer from “" + a.name + "” may leave ownership unclear.",
      action:
        "Agree who accepts the handoff and what information must accompany it.",
    });
  }
  // A per-execution estimate requires one continuous path through every step.
  const roots = rows.filter((r) => !incoming.has(r.id));
  let cursor: string | undefined = roots.length === 1 ? roots[0].id : undefined;
  const visited = new Set<string>();
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    cursor = next.get(cursor)?.values().next().value;
  }
  const branching = Array.from(next.values()).some((s) => s.size > 1);
  const single =
    !!rows.length &&
    !invalid &&
    !branching &&
    !cursor &&
    visited.size === rows.length;
  const manual = rows.filter((r) => r.mode === "Manual").length;
  const automated = rows.filter((r) => r.mode === "Automated").length;
  const labor = sum(rows.map((r) => r.labor));
  return {
    rows,
    findings: findings.sort((a, b) => b.score - a.score),
    single,
    branching,
    boundaries: rows.filter((row) => boundary(unique.get(row.id)!)).length,
    manual,
    automated,
    manualPercent:
      manual + automated ? (100 * manual) / (manual + automated) : null,
    processing: sum(rows.map((r) => r.processing)),
    waiting: sum(rows.map((r) => r.waiting)),
    labor,
    perExecution: single && !labor.missing ? labor.value : null,
    handoffs,
    unknown,
  };
}
export type Report = ReturnType<typeof analyze>;
export type Row = Report["rows"][number];

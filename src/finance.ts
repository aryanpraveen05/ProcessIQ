import { valuesFor, type Workflow } from "./workflow.ts";
export const fields = {
  volume: "Annual transactions",
  setup: "Implementation cost ($)",
  annual: "Annual recurring costs ($)",
  extra: "Other annual benefits ($)",
  rate: "Labor savings realized (%)",
  years: "Analysis period (years)",
};
export type Field = keyof typeof fields;
export type Inputs = Record<Field, string> & { splits: Record<string, string> };
export type Budget = { choice?: string; plans: Record<string, Inputs> };
export const budgetKey = (id: string) => "processiq.budget.v1." + id;
export const blank = (): Inputs => ({
  volume: "",
  setup: "",
  annual: "",
  extra: "",
  rate: "",
  years: "3",
  splits: {},
});
export function loadBudget(id: string): Budget | null {
  try {
    const raw = localStorage.getItem(budgetKey(id));
    if (raw !== null) {
      const data = JSON.parse(raw);
      return data?.plans ? data : null;
    }
    if (id !== "demo") return { plans: {} };
    const sample = {
      volume: "12000",
      setup: "45000",
      annual: "9000",
      extra: "3000",
      rate: "75",
      years: "3",
      splits: {
        "current:approve:pay": "90",
        "current:approve:return": "10",
        "future:approve:pay": "90",
        "future:approve:return": "10",
      },
    };
    return { choice: "routing", plans: { routing: sample } };
  } catch {
    return null;
  }
}
export function storeBudget(id: string, budget: Budget) {
  localStorage.setItem(budgetKey(id), JSON.stringify(budget));
}
export function removePlan(project: string, id: string) {
  const budget = loadBudget(project);
  if (!budget) return;
  delete budget.plans[id];
  if (budget.choice === id) delete budget.choice;
  storeBudget(project, budget);
}
const read = (v: string | undefined) =>
  v?.trim() && Number.isFinite(+v) && +v >= 0 ? +v : null;
export type Side = "current" | "future";
export function routes(flow: Workflow, side: Side) {
  const nodes = new Map(flow.nodes.map((n) => [n.id, valuesFor(n.data)]));
  const outgoing = new Map<string, Map<string, string>>();
  const incoming = new Map(flow.nodes.map((n) => [n.id, 0]));
  let invalid = false;
  for (const { source, target } of flow.edges) {
    if (!nodes.has(source) || !nodes.has(target)) {
      invalid = true;
      continue;
    }
    const links = outgoing.get(source) ?? new Map<string, string>();
    if (links.has(target)) continue;
    links.set(target, side + ":" + source + ":" + target);
    outgoing.set(source, links);
    incoming.set(target, incoming.get(target)! + 1);
  }
  const branches = Array.from(outgoing)
    .filter(([, links]) => links.size > 1)
    .map(([id, links]) => ({
      name: nodes.get(id)!.name,
      options: Array.from(links, ([target, key]) => ({
        key,
        name: nodes.get(target)!.name,
      })),
    }));
  return { nodes, outgoing, incoming, branches, invalid };
}
// Propagate each transaction once through exclusive paths. Rejoined paths share the same downstream step.
export function unit(flow: Workflow, side: Side, splits: Inputs["splits"]) {
  const { nodes, outgoing, incoming, invalid } = routes(flow, side);
  const roots = Array.from(nodes.keys()).filter((id) => !incoming.get(id));
  if (!nodes.size)
    return {
      error: "Add activities and connect them before estimating costs.",
    };
  if (invalid || roots.length !== 1)
    return { error: "Use one connected workflow with a single entry point." };
  const weight = new Map([[roots[0], 1]]);
  let cost = 0,
    minutes: number | null = 0;
  for (const id of roots) {
    const data = nodes.get(id)!;
    const share = weight.get(id)!;
    const duration = read(data.processing),
      rate = read(data.cost);
    if (share > 0) {
      if (duration === null || rate === null)
        return {
          error:
            "Enter " +
            [
              duration === null ? "processing minutes" : "",
              rate === null ? "hourly rate" : "",
            ]
              .filter(Boolean)
              .join(" and ") +
            " for “" +
            data.name +
            "”. Use zero only when known.",
        };
      cost += ((duration * rate) / 60) * share;
      if (duration > 0 && !data.mode) minutes = null;
      if (minutes !== null && data.mode === "Manual")
        minutes += duration * share;
    }
    const links = outgoing.get(id);
    if (!links) continue;
    let total = 0;
    for (const [target, key] of links) {
      const pct = links.size === 1 ? 100 : read(splits[key]);
      if (pct === null || pct > 100)
        return {
          error: "Supply all branch percentages for “" + data.name + "”.",
        };
      total += pct;
      weight.set(target, (weight.get(target) ?? 0) + (share * pct) / 100);
      const remaining = incoming.get(target)! - 1;
      incoming.set(target, remaining);
      if (!remaining) roots.push(target);
    }
    if (Math.abs(total - 100) > 1e-8)
      return { error: "Percentages for “" + data.name + "” must total 100%." };
  }
  if (roots.length !== nodes.size)
    return {
      error:
        "Loops require repeat counts. Use an acyclic map for this estimate.",
    };
  return { cost, minutes };
}
export function calculate(base: Workflow, future: Workflow, input: Inputs) {
  const a = unit(base, "current", input.splits),
    b = unit(future, "future", input.splits);
  if (a.cost === undefined) return { error: "AS-IS · " + a.error };
  if (b.cost === undefined) return { error: "TO-BE · " + b.error };
  const { volume, setup, annual, extra, rate, years } = input;
  if (
    Object.keys(fields).some((k) => read(input[k as Field]) === null) ||
    +rate > 100 ||
    !Number.isSafeInteger(+volume) ||
    !Number.isInteger(+years) ||
    +years < 1 ||
    +years > 5
  )
    return {
      error:
        "Complete the assumptions. Enter a whole transaction count, nonnegative amounts and a realization rate from 0 to 100%.",
    };
  const current = a.cost * +volume,
    proposed = b.cost * +volume;
  const hours =
    a.minutes === null || b.minutes === null
      ? null
      : ((a.minutes - b.minutes) * +volume) / 60;
  // Ignore floating-point residue at break-even without rounding per-transaction costs.
  const difference = (x: number, y: number) =>
    Math.abs(x - y) <= Number.EPSILON * 8 * Math.max(Math.abs(x), Math.abs(y))
      ? 0
      : x - y;
  const gross = difference(current, proposed);
  const realized = gross > 0 ? (gross * +rate) / 100 : gross;
  const benefits = realized + +extra,
    net = difference(benefits, +annual),
    first = difference(net, +setup);
  const impact = difference(net * +years, +setup);
  const roi = (gain: number) => (+setup ? (gain * 100) / +setup : null);
  const months = net > 0 ? (+setup / net) * 12 : null;
  const result = {
    current,
    proposed,
    hours,
    gross,
    realized,
    benefits,
    net,
    first,
    impact,
    firstROI: roi(first),
    roi: roi(impact),
    months,
    years: +years,
    setup: +setup,
    annual: +annual,
    extra: +extra,
  };
  if (Object.values(result).some((n) => n !== null && !Number.isFinite(n)))
    return { error: "These values exceed the supported range." };
  return { result };
}
export type Projection = NonNullable<ReturnType<typeof calculate>["result"]>;

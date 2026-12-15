import type { Project } from "./projects";
import type { Workflow } from "./workflow";
import { analyze, dollars, number, type Rules } from "./analysis.ts";
import { metrics, type Scenario, type Values } from "./scenarios.ts";
import { calculate, routes, type Inputs } from "./finance.ts";

export const headings = [
  "Project overview",
  "Executive summary",
  "Business problem and current challenges",
  "Business objectives",
  "Current-state process map",
  "Operational inefficiencies",
  "Proposed future-state process map",
  "Operational performance comparison",
  "Financial impact and ROI",
  "Risks and assumptions",
  "Implementation roadmap",
  "Success metrics and KPIs",
  "Final recommendation",
];
export const groups = {
  risks: ["Risk", "Likelihood", "Impact", "Mitigation"],
  phases: ["Phase", "Milestone", "Duration", "Responsible department"],
  kpis: ["Success metric", "Baseline", "Target", "Measurement timeframe"],
};
export type Group = keyof typeof groups;
export const groupAt: Partial<Record<number, Group>> = {
  9: "risks",
  10: "phases",
  11: "kpis",
};
export type Entry = {
  metric?: "processing" | "waiting";
  cells: string[];
  suggested: boolean;
};
export type Draft = Record<Group, Entry[]> & {
  version: string;
  notes: Record<number, string>;
};
export const caseKey = (project: string, id: string) =>
  "processiq.case.v1." + project + "." + id;
export function clearCases(project: string) {
  const prefix = caseKey(project, "");
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix)) localStorage.removeItem(key);
  }
}
export function loadDraft(
  key: string,
  demo: boolean,
  version: string,
): Draft | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const d = JSON.parse(raw);
      return d.notes &&
        Object.keys(groups).every(
          (k) =>
            Array.isArray(d[k]) &&
            d[k].every((row: Entry) => Array.isArray(row.cells)),
        )
        ? d
        : null;
    }
    const draft: Draft = {
      version,
      notes: {},
      risks: [],
      phases: [],
      kpis: [],
    };
    if (demo) {
      const suggest = (cells: string[]) => ({ cells, suggested: true });
      draft.risks = [
        suggest([
          "Incorrect invoice match",
          "Medium",
          "High",
          "Require manual review for mismatches and sample matched invoices.",
        ]),
        suggest([
          "Approvers miss notifications",
          "Medium",
          "Medium",
          "Assign backup approvers and review the aging queue daily.",
        ]),
      ];
      draft.phases = [
        suggest([
          "Validate",
          "Confirm matching rules and baseline volumes",
          "2 weeks",
          "Accounts Payable",
        ]),
        suggest([
          "Pilot",
          "Run both processes and reconcile exceptions",
          "4 weeks",
          "Finance and IT",
        ]),
        suggest([
          "Rollout",
          "Approve controls and train process owners",
          "2 weeks",
          "Finance",
        ]),
      ];
    }
    return draft;
  } catch {
    return null;
  }
}
const fmt = (n: number | null) =>
  n === null ? "Unavailable" : number(+n.toFixed(2));
const pct = (n: number | null) => (n === null ? "Undefined" : fmt(n) + "%");
const values: Record<keyof Values, string> = {
  activities: "Activities",
  processing: "Processing (min)",
  waiting: "Waiting (min)",
  cycle: "Cycle time (min)",
  labor: "Labor per execution",
  manual: "Manual activities",
  automated: "Automated activities",
  handoffs: "Department handoffs",
};
export type Source = {
  project: Project;
  scenario: Scenario;
  base: Workflow;
  input: Inputs;
  rules: Rules;
};
export function fingerprint(source: Source) {
  const { project, scenario, base, input, rules } = source;
  const raw = JSON.stringify({ project, scenario, base, input, rules });
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++)
    h = Math.imul(h ^ raw.charCodeAt(i), 16777619);
  return raw.length + "-" + (h >>> 0);
}
export function generate(source: Source, draft: Draft) {
  const { project: p, scenario: s, base, input, rules } = source;
  const report = analyze(base, rules),
    a = metrics(report),
    b = metrics(analyze(s.flow, rules));
  const { result: r, error } = calculate(base, s.flow, input);
  const findings = report.findings;
  const missing = "Not provided";
  const demo = p.id === "demo";
  const summary = r
    ? "Estimated annual net savings are " +
      dollars(r.net) +
      ", with " +
      dollars(r.impact) +
      " in cumulative net impact over " +
      r.years +
      " year" +
      (r.years === 1 ? "" : "s") +
      "."
    : "Financial projection unavailable. " + error;
  const recommendation = !r
    ? "Defer a funding decision until the missing inputs are resolved and validated."
    : r.impact > 0
      ? "Consider a controlled pilot. The projected benefits exceed the costs over the selected period. Validate volumes, cash realization and process controls before rollout."
      : r.impact === 0
        ? "Review the nonfinancial benefits before proceeding. The projection only breaks even over the selected period."
        : "Rework the proposal before seeking approval. Projected benefits do not cover costs within the selected period.";
  const templates = [
    p.organization
      ? p.organization + " is assessing “" + s.name + "” for " + p.name + "."
      : p.name + " · " + s.name + ". Organization not provided.",
    [s.changes, s.benefits, summary].filter(Boolean).join(" "),
    (p.problem || "Business problem not provided.") +
      (findings.length
        ? " The first item to investigate is " +
          findings[0].name +
          " (" +
          findings[0].title +
          ")."
        : ""),
    p.objective || "Improvement objective not provided.",
    base.nodes.length
      ? "The current process contains " +
        a.activities +
        " mapped activities. Arrows show the recorded handoffs and decision routes."
      : "No current workflow has been mapped.",
    findings.length
      ? findings.length +
        " items warrant review. These signals require confirmation with process owners."
      : "No review flags were triggered by the available inputs. Verify data completeness.",
    [s.changes, s.justification].filter(Boolean).join(" ") ||
      "Proposed changes and justification have not been documented.",
    "Processing and waiting totals include every mapped activity once. For branching processes these totals describe the map, not the duration of one case.",
    r
      ? "The projection assumes steady annual volumes and costs, upfront implementation and no discounting. Waiting time contributes no labor savings. " +
        (r.months === null
          ? "Annual net savings do not support payback."
          : r.months === 0
            ? "No upfront investment is required."
            : "Estimated payback is " + fmt(r.months) + " months.")
      : summary,
    s.assumptions ||
      "Document the assumptions that need validation before approval.",
    s.id === "routing" && demo
      ? "Editable suggestion · Validate the matching rules, pilot with Finance and expand only after control checks pass."
      : "Confirm delivery ownership and sequencing with the affected departments.",
    "Confirm the baseline, target and review window with the process owner. Validate projected improvements against observed results.",
    recommendation,
  ];
  const narratives = templates.map((v, i) => draft.notes[i] ?? v);
  const tables: Record<number, string[][]> = {};
  tables[5] = [
    ["Activity", "Review item", "Suggested action"],
    ...findings.map((f) => [f.name, f.title, f.action]),
  ];
  tables[7] = [
    ["Measure", "AS-IS", "TO-BE"],
    ...(Object.keys(values) as (keyof Values)[]).map((k) => [
      values[k],
      ...[a, b].map((v) =>
        k === "labor" && v[k] !== null ? dollars(v[k]) : fmt(v[k]),
      ),
    ]),
  ];
  const f = (v: string, format: (n: number) => string = number) =>
    v.trim() ? format(+v) : missing;
  const splitRows = (["current", "future"] as const).flatMap((side) =>
    routes(side === "current" ? base : s.flow, side).branches.flatMap((g) =>
      g.options.map((o) => [
        (side === "current" ? "AS-IS" : "TO-BE") +
          " · " +
          g.name +
          " to " +
          o.name,
        f(input.splits[o.key] || "", pct),
      ]),
    ),
  );
  tables[8] = [
    ["Financial assumptions · USD", "Value"],
    ["Annual transactions", f(input.volume)],
    ["Implementation cost", f(input.setup, dollars)],
    ["Annual recurring costs", f(input.annual, dollars)],
    ["Other annual benefits", f(input.extra, dollars)],
    ["Savings realization", f(input.rate, pct)],
    ["Years", f(input.years)],
    ...splitRows,
  ];
  if (r)
    tables[8].push(
      [
        "Current / future annual labor",
        dollars(r.current) + " / " + dollars(r.proposed),
      ],
      ["Potential hours recovered per year", fmt(r.hours)],
      [
        "Gross / realizable labor savings",
        dollars(r.gross) + " / " + dollars(r.realized),
      ],
      ["Gross annual benefits", dollars(r.benefits)],
      ["Net annual savings", dollars(r.net)],
      ["First-year net impact", dollars(r.first)],
      ["First-year ROI", pct(r.firstROI)],
      [r.years + "-year ROI", pct(r.roi)],
      ["Payback", r.months === null ? "No payback" : fmt(r.months) + " months"],
      ["Cumulative financial impact", dollars(r.impact)],
    );
  const gaps: string[] = [];
  if (!p.problem) gaps.push("Business problem missing in Project Details");
  if (!p.objective)
    gaps.push("Improvement objective missing in Project Details");
  if (!r) gaps.push(error || "Financial inputs incomplete");
  if (!s.changes || !s.justification || !s.benefits || !s.assumptions)
    gaps.push("Scenario details are incomplete");
  if (
    [a, b].some((v) =>
      [v.processing, v.waiting, v.manual, v.handoffs].includes(null),
    )
  )
    gaps.push("Some workflow fields are missing");
  for (const [i, group] of Object.entries(groupAt)) {
    if (!group) continue;
    const entries = draft[group].map((e) =>
      group === "kpis" ? linkedKpi(e, a, b) : e,
    );
    if (!entries.length || entries.some((e) => e.cells.some((v) => !v.trim())))
      gaps.push(headings[+i] + " needs input");
    tables[+i] = [
      groups[group],
      ...entries.map((e) =>
        e.cells.map(
          (v, j) =>
            (!j && e.suggested ? "Editable suggestion · " : "") +
            (v.trim() || missing),
        ),
      ),
    ];
  }
  const sections = headings.map((title, i) => {
    const map = i === 4 ? base : i === 6 ? s.flow : null;
    const rows = tables[i] ?? [];
    if (!narratives[i].trim()) gaps.push(title + " has no narrative");
    const note = narratives[i].trim() || missing;
    return { title, note, map, rows };
  });
  const label = demo
    ? "Illustrative demo · projections only"
    : "Decision draft · projected results";
  const title = p.name,
    subtitle =
      (p.organization || "Organization not provided") + "  /  " + s.name;
  const text = [
    title,
    subtitle,
    label,
    ...gaps,
    ...sections.map(({ title, note, map, rows }, i) =>
      [
        i + 1 + ". " + title,
        note,
        ...(map
          ? map.nodes.map((n) => {
              const links = map.edges
                .filter((e) => e.source === n.id)
                .map(
                  (e) =>
                    (e.label ? String(e.label) + " → " : "") +
                    (map.nodes.find((m) => m.id === e.target)?.data.name ||
                      "Unnamed"),
                );
              return (
                (n.data.name || "Unnamed") +
                (links.length ? " → " + links.join(", ") : "")
              );
            })
          : []),
        ...rows.map((row) => row.join(" | ")),
      ].join("\n"),
    ),
  ].join("\n\n");
  return {
    title,
    subtitle,
    label,
    sections,
    templates,
    text,
    gaps,
    r,
    a,
    b,
    rules,
  };
}
export type CaseFile = ReturnType<typeof generate>;
export function linkedKpi(e: Entry, a: Values, b: Values): Entry {
  const metric = e.metric;
  return metric
    ? { ...e, cells: [e.cells[0], fmt(a[metric]), fmt(b[metric]), e.cells[3]] }
    : e;
}
export function starter(key: string, source: Source) {
  const demo = source.project.id === "demo" && source.scenario.id === "routing";
  const draft = loadDraft(key, demo, fingerprint(source));
  if (draft && demo && localStorage.getItem(key) === null) {
    const a = metrics(analyze(source.base)),
      b = metrics(analyze(source.scenario.flow));
    draft.kpis = (["processing", "waiting"] as const).map((k) => ({
      suggested: true,
      metric: k,
      cells: [
        values[k] + " across map",
        fmt(a[k]),
        fmt(b[k]),
        "Review 30 days after pilot",
      ],
    }));
  }
  return draft;
}

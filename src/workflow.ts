import type { Node, Edge } from "@xyflow/react";

export const kinds = ["Start", "Task", "Decision", "End"] as const;
export type Kind = (typeof kinds)[number];
export type Activity = {
  kind: Kind;
  name: string;
  description: string;
  department: string;
  processing: string;
  waiting: string;
  cost: string;
  mode: "Manual" | "Automated" | "";
};
export type Step = Node<Activity, "activity">;
export type Workflow = { nodes: Step[]; edges: Edge[] };
export function activity(kind: Kind, x: number, y: number): Step {
  return {
    id: crypto.randomUUID(),
    type: "activity",
    position: { x, y },
    data: {
      kind,
      name: kind,
      description: "",
      department: "",
      processing: "",
      waiting: "",
      cost: "",
      mode: "",
    },
  };
}

function invoice(): Workflow {
  function example(
    id: string,
    kind: Kind,
    x: number,
    row: number,
    name: string,
    description: string,
    department: string,
    processing: number,
    waiting: number,
    cost: number,
    mode: Activity["mode"] = "Manual",
  ): Step {
    return {
      ...activity(kind, x, row * 118),
      id,
      data: {
        kind,
        name,
        description,
        department,
        processing: String(processing),
        waiting: String(waiting),
        cost: String(cost),
        mode,
      },
    };
  }
  const ap = "Accounts Payable";
  const nodes = [
    example(
      "in",
      "Start",
      0,
      0,
      "Invoice received",
      "Register the supplier invoice in the shared inbox.",
      ap,
      0,
      0,
      0,
      "",
    ),
    example(
      "check",
      "Task",
      0,
      1,
      "Verify invoice",
      "Match the invoice to the purchase order and goods receipt.",
      ap,
      12,
      120,
      32,
    ),
    example(
      "approve",
      "Decision",
      0,
      2,
      "Approve payment?",
      "Review the match and check spending authority. Approve or return discrepancies.",
      "Finance",
      5,
      480,
      60,
    ),
    example(
      "pay",
      "Task",
      -145,
      3,
      "Schedule payment",
      "Queue the approved invoice for the next payment run.",
      ap,
      2,
      30,
      0,
      "Automated",
    ),
    example(
      "return",
      "Task",
      145,
      3,
      "Request correction",
      "Send discrepancy details to the supplier. A corrected invoice starts a new review.",
      ap,
      8,
      60,
      32,
    ),
    example(
      "close",
      "End",
      0,
      4,
      "Review closed",
      "Record the outcome and archive the review.",
      ap,
      0,
      0,
      0,
      "",
    ),
  ];
  const edges = [
    ["in", "check"],
    ["check", "approve"],
    ["approve", "pay", "Yes"],
    ["approve", "return", "No"],
    ["pay", "close"],
    ["return", "close"],
  ].map(([source, target, label]) => ({
    source,
    target,
    label,
    id: source + target,
  }));
  return { nodes, edges };
}
export const workflowKey = (id: string) => "processiq.workflow.v1." + id;
export function loadWorkflow(id: string): Workflow | null {
  try {
    const raw = localStorage.getItem(workflowKey(id));
    if (raw === null)
      return id === "demo" ? invoice() : { nodes: [], edges: [] };
    const flow = JSON.parse(raw);
    if (
      Array.isArray(flow.nodes) &&
      Array.isArray(flow.edges) &&
      flow.nodes.every(
        (n: Step) =>
          kinds.includes(n.data.kind) &&
          Number.isFinite(n.position.x) &&
          Number.isFinite(n.position.y),
      ) &&
      flow.edges.every((e: Edge) => e.source && e.target)
    )
      return flow;
  } catch {}
  return null;
}
export function total(nodes: Step[], field: "processing" | "waiting") {
  const values = nodes.map((n) => valuesFor(n.data)[field]).filter(Boolean);
  if (!values.length) return "—";
  const minutes = values.reduce((sum, v) => sum + Number(v), 0);
  return (
    minutes.toLocaleString("en-US", { maximumFractionDigits: 3 }) +
    " min" +
    (values.length < nodes.length ? " (partial)" : "")
  );
}

// Legacy demo endpoints had a mode despite zero time and zero cost. Preserve work on timed endpoints.
export function boundary(d: Activity) {
  return (
    (d.kind === "Start" || d.kind === "End") &&
    (!d.mode || (d.processing === "0" && d.cost === "0")) &&
    !Number(d.processing) &&
    !Number(d.cost)
  );
}
export function valuesFor(d: Activity) {
  return boundary(d)
    ? {
        ...d,
        mode: "" as const,
        processing: "0",
        waiting: d.waiting || "0",
        cost: "0",
      }
    : d;
}
export function gapsFor(d: Activity) {
  const gaps: string[] = [];
  if (!d.name.trim()) gaps.push("name");
  if (!d.department.trim()) gaps.push("department");
  if (!boundary(d)) {
    if (!d.processing) gaps.push("processing time");
    if (!d.waiting) gaps.push("waiting time");
    if (!d.cost) gaps.push("hourly rate");
    if (!d.mode) gaps.push("mode");
  }
  return gaps;
}

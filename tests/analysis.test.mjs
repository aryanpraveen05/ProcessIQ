import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/analysis.ts";
import { loadWorkflow } from "../src/workflow.ts";
function step(id, values = {}) {
  return {
    id,
    data: {
      name: id,
      kind: "Task",
      processing: "30",
      waiting: "60",
      cost: "50",
      department: "Finance",
      mode: "Manual",
      ...values,
    },
  };
}
function map(nodes, links = []) {
  return {
    nodes,
    edges: links.map(([source, target]) => ({ source, target })),
  };
}
test("empty workflow has no estimates or flags", () => {
  const r = analyze(map([]));
  assert.deepEqual(
    [
      r.rows.length,
      r.perExecution,
      r.waiting.value,
      r.manualPercent,
      r.findings.length,
    ],
    [0, null, null, null, 0],
  );
});
test("single path excludes waiting and responds to edits", () => {
  const flow = map(
    [
      step("a"),
      step("b", {
        processing: "15",
        cost: "40",
        mode: "Automated",
        department: "Ops",
      }),
    ],
    [["a", "b"]],
  );
  const r = analyze(flow);
  assert.deepEqual(
    [
      r.processing.value,
      r.waiting.value,
      r.perExecution,
      r.manualPercent,
      r.handoffs,
    ],
    [45, 120, 35, 50, 1],
  );
  flow.nodes[0].data.waiting = "600";
  assert.equal(analyze(flow).perExecution, 35);
  flow.nodes[0].data.processing = "60";
  assert.equal(analyze(flow).perExecution, 60);
});
test("missing inputs are distinct from measured zeros", () => {
  const r = analyze(
    map(
      [
        step("a", {
          processing: "0",
          waiting: "0",
          cost: "0",
          mode: "Automated",
        }),
        step("b", {
          processing: "",
          waiting: "",
          cost: "",
          mode: "",
          department: "",
        }),
      ],
      [["a", "b"]],
    ),
  );
  assert.deepEqual(
    [
      r.labor.value,
      r.labor.missing,
      r.waiting.value,
      r.waiting.missing,
      r.perExecution,
      r.manualPercent,
      r.unknown,
    ],
    [0, 1, 0, 1, null, 0, 1],
  );
  assert.equal(r.rows[1].labor, null);
  assert.equal(analyze(map([step("a", { processing: "0" })])).perExecution, 0);
});
test("invoice branches and rejoined steps count once", () => {
  globalThis.localStorage = { getItem: () => null };
  const flow = loadWorkflow("demo");
  delete globalThis.localStorage;
  flow.nodes.push(flow.nodes[1]);
  flow.edges.push(flow.edges[1]);
  const r = analyze(flow);
  assert.deepEqual(
    [
      r.rows.length,
      r.branching,
      r.processing.value,
      r.waiting.value,
      r.labor.value.toFixed(2),
      r.perExecution,
      r.manualPercent,
      r.handoffs,
    ],
    [6, true, 27, 690, "15.67", null, 75, 3],
  );
  assert.equal(r.findings[0].id, "approve");
});
test("cycles, disconnected maps and a separate loop have no execution estimate", () => {
  for (const links of [
    [],
    [
      ["a", "b"],
      ["b", "a"],
    ],
    [["b", "b"]],
  ])
    assert.equal(
      analyze(map([step("a"), step("b")], links)).perExecution,
      null,
    );
});
test("inclusive thresholds, priority and manual task rules", () => {
  const flow = map([
    step("a"),
    step("b", { kind: "Decision", waiting: "180" }),
  ]);
  const r = analyze(flow);
  assert.deepEqual(
    r.findings.map((f) => f.score),
    [3, 1, 1, 1, 1, 1, 0.5],
  );
  assert.equal(
    analyze(flow, { waiting: 181, processing: 31, labor: 26 }).findings.length,
    1,
  );
});
test("department comparison tolerates case and whitespace", () => {
  assert.equal(
    analyze(
      map([step("a"), step("b", { department: " finance " })], [["a", "b"]]),
    ).handoffs,
    0,
  );
});

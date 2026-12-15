import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/analysis.ts";
import { loadWorkflow, workflowKey, activity } from "../src/workflow.ts";
import {
  metrics,
  difference,
  copyScenario,
  saveScenarios,
  readScenarios,
  saveFuture,
} from "../src/scenarios.ts";

function storage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  };
  return store;
}
function single() {
  const a = activity("Task", 0, 0);
  Object.assign(a.data, {
    processing: "30",
    waiting: "90",
    cost: "50",
    mode: "Manual",
  });
  return { nodes: [a], edges: [] };
}
const evaluate = (flow) => metrics(analyze(flow));
test("create, duplicate, rename, persist, delete and isolate projects and original", () => {
  const store = storage(),
    base = single();
  const original = JSON.stringify(base);
  store.set(workflowKey("a"), original);
  const a = copyScenario(base);
  a.name = "First";
  a.flow.nodes[0].data.waiting = "10";
  assert.equal(JSON.stringify(base), original);
  const b = copyScenario(a.flow, a);
  b.name = "Second";
  b.flow.nodes[0].position.x = 42;
  assert.equal(a.flow.nodes[0].position.x, 0);
  saveScenarios("a", [a, b]);
  saveScenarios("b", [a]);
  const updated = structuredClone(b.flow);
  updated.nodes[0].data.processing = "8";
  saveFuture("a", b.id, updated);
  const list = readScenarios("a");
  assert.deepEqual(
    list.map((s) => s.flow.nodes[0].data.processing),
    ["30", "8"],
  );
  list[0].name = "Renamed";
  saveScenarios("a", list.slice(0, 1));
  assert.equal(readScenarios("a")[0].name, "Renamed");
  assert.equal(readScenarios("b")[0].name, "First");
  assert.throws(() => saveFuture("a", b.id, updated));
  assert.equal(store.get(workflowKey("a")), original);
});
test("waiting reductions change cycle time and never labor", () => {
  const flow = single(),
    before = evaluate(flow);
  flow.nodes[0].data.waiting = "30";
  const after = evaluate(flow);
  assert.equal(before.cycle, 120);
  assert.deepEqual(difference(before.cycle, after.cycle), {
    change: -60,
    percent: -50,
  });
  assert.equal(after.labor, 25);
  assert.equal(before.labor, after.labor);
  flow.nodes[0].data.processing = "60";
  assert.deepEqual(difference(before.labor, evaluate(flow).labor), {
    change: 25,
    percent: 100,
  });
});
test("zero, blank, empty and disconnected", () => {
  assert.deepEqual(difference(0, 5), { change: 5, percent: null });
  assert.deepEqual(difference(null, 5), { change: null, percent: null });
  const flow = single();
  Object.assign(flow.nodes[0].data, { processing: "", mode: "" });
  const m = evaluate(flow);
  assert.deepEqual(
    [m.manual, m.automated, m.cycle, m.labor, m.processing],
    [null, null, null, null, null],
  );
  assert.equal(evaluate({ nodes: [], edges: [] }).cycle, null);
  assert.equal(
    evaluate({ nodes: [...single().nodes, ...single().nodes], edges: [] })
      .cycle,
    null,
  );
});
test("demo branch sums do not become per-execution values", () => {
  storage();
  const base = loadWorkflow("demo");
  const [demo] = readScenarios("demo", base);
  const a = evaluate(base),
    b = evaluate(demo.flow);
  assert.deepEqual(
    [a.processing, b.processing, a.waiting, b.waiting],
    [27, 17, 690, 215],
  );
  assert.deepEqual(
    [a.cycle, b.cycle, a.labor, b.labor],
    [null, null, null, null],
  );
  assert.deepEqual(
    [a.manual, b.manual, a.automated, b.automated, a.handoffs, b.handoffs],
    [3, 2, 1, 2, 3, 3],
  );
  assert.deepEqual(readScenarios("ordinary", base), []);
  saveScenarios("demo", []);
  assert.deepEqual(readScenarios("demo", base), []);
});

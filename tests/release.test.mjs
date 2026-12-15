import test from "node:test";
import assert from "node:assert/strict";
import { demo, loadProjects } from "../src/projects.ts";
import { changeProject } from "../src/recovery.ts";
import { portfolio } from "../src/portfolio.ts";
import { loadWorkflow, workflowKey } from "../src/workflow.ts";
import { readScenarios, scenarioKey } from "../src/scenarios.ts";
import { loadBudget, budgetKey } from "../src/finance.ts";
import { ruleKey } from "../src/analysis.ts";
import { caseKey } from "../src/caseModel.ts";
const other = { ...demo, id: "other", name: "QA" };
function setup() {
  const m = new Map();
  globalThis.localStorage = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i],
    get length() {
      return m.size;
    },
  };
  loadProjects();
  return m;
}
test("Restore replaces all demo data and preserves every other project key", () => {
  const m = setup();
  changeProject(other, "save");
  for (const key of [
    workflowKey,
    budgetKey,
    scenarioKey,
    ruleKey,
    (id) => caseKey(id, "s"),
  ]) {
    m.set(key("demo"), "modified");
    m.set(key("other"), "retain");
  }
  changeProject(demo, "restore");
  assert.equal(loadProjects().length, 2);
  assert.equal([...m.values()].filter((v) => v === "retain").length, 5);
  assert.ok(![...m.values()].includes("modified"));
  assert.deepEqual(portfolio(loadProjects()), {
    demo: true,
    count: 1,
    net: 51600,
    hours: 2400,
  });
});
test("Editing from an older dashboard keeps newer projects", () => {
  setup();
  const old = loadProjects()[0];
  changeProject(other, "save");
  assert.deepEqual(
    changeProject(old, "save").map((p) => p.id),
    ["demo", "other"],
  );
});
test("Blocked save leaves existing details intact", () => {
  const m = setup();
  m.set(workflowKey("demo"), "keep");
  localStorage.setItem = () => {
    throw Error("full");
  };
  assert.equal(changeProject(demo, "restore"), null);
  assert.equal(m.get(workflowKey("demo")), "keep");
});
test("Corrupt index blocks destructive changes", () => {
  const m = setup();
  m.set("processiq.projects.v1", "broken");
  assert.equal(changeProject(demo, "restore"), null);
  assert.equal(m.get("processiq.projects.v1"), "broken");
});
test("Real active forecast excludes demo and scales with volume", () => {
  const m = setup(),
    base = loadWorkflow("demo"),
    budget = loadBudget("demo");
  budget.plans.routing.volume = "6000";
  for (const [key, data] of [
    [workflowKey, base],
    [scenarioKey, readScenarios("demo", base)],
    [budgetKey, budget],
  ])
    m.set(key(other.id), JSON.stringify(data));
  assert.deepEqual(portfolio([other, demo]), {
    count: 1,
    demo: false,
    net: 22800,
    hours: 1200,
  });
  assert.equal(portfolio([{ ...other, status: "Draft" }]).count, 0);
});
import { activity, gapsFor } from "../src/workflow.ts";
import { analyze } from "../src/analysis.ts";
import { unit } from "../src/finance.ts";
import { metrics } from "../src/scenarios.ts";
test("Structural markers have no paid work and are excluded from mode counts", () => {
  const nodes = ["Start", "Task", "End"].map((kind) => activity(kind, 0, 0));
  nodes.forEach((n) => (n.data.department = "Ops"));
  Object.assign(nodes[1].data, {
    mode: "Manual",
    processing: "30",
    waiting: "90",
    cost: "40",
  });
  const flow = {
    nodes,
    edges: [
      { source: nodes[0].id, target: nodes[1].id },
      { source: nodes[1].id, target: nodes[2].id },
    ],
  };
  assert.deepEqual(
    nodes.flatMap((n) => gapsFor(n.data)),
    [],
  );
  const result = metrics(analyze(flow));
  assert.equal(result.manual, 1);
  assert.equal(result.automated, 0);
  assert.equal(result.cycle, 120);
  assert.deepEqual(unit(flow, "current", {}), { cost: 20, minutes: 30 });
  nodes[0].data.processing = "10";
  assert.ok(gapsFor(nodes[0].data).includes("hourly rate"));
  assert.equal(metrics(analyze(flow)).labor, null);
  assert.match(unit(flow, "current", {}).error, /hourly rate/);
});

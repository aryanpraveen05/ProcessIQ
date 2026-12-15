import test from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  unit,
  loadBudget,
  storeBudget,
  removePlan,
} from "../src/finance.ts";
import { loadWorkflow, activity } from "../src/workflow.ts";
import { readScenarios } from "../src/scenarios.ts";
const input = {
  volume: "1000",
  setup: "10000",
  annual: "1000",
  extra: "2000",
  rate: "60",
  years: "3",
  splits: {},
};
function task(minutes) {
  const n = activity("Task", 0, 0);
  Object.assign(n.data, {
    processing: String(minutes),
    waiting: "240",
    mode: "Manual",
    cost: "40",
  });
  return { nodes: [n], edges: [] };
}
function project(patch = {}) {
  return calculate(task(30), task(15), { ...input, ...patch }).result;
}
function storage() {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  };
}
test("profitable over three years with a first-year loss", () => {
  const r = project();
  assert.deepEqual(
    [
      r.current,
      r.proposed,
      r.hours,
      r.gross,
      r.realized,
      r.benefits,
      r.net,
      r.first,
      r.firstROI,
      r.impact,
      r.roi,
    ],
    [20000, 10000, 250, 10000, 6000, 8000, 7000, -3000, -30, 11000, 110],
  );
  assert.equal(r.months.toFixed(2), "17.14");
});
test("unprofitable cost increase counts fully at zero realization", () => {
  const r = calculate(task(15), task(30), { ...input, rate: "0" }).result;
  assert.deepEqual(
    [r.gross, r.realized, r.net, r.first, r.roi, r.months, r.hours],
    [-10000, -10000, -9000, -19000, -370, null, -250],
  );
});
test("no investment means undefined ROI and immediate payback only if net positive", () => {
  const r = project({ setup: "0" });
  assert.deepEqual(
    [r.roi, r.firstROI, r.months, r.first, r.impact],
    [null, null, 0, 7000, 21000],
  );
  assert.equal(project({ setup: "0", annual: "8000" }).months, null);
  assert.equal(project({ annual: "8000" }).months, null);
});
test("zero volume, 1 and 5 year periods and a low realization rate", () => {
  assert.equal(project({ volume: "0" }).net, 1000);
  assert.equal(project({ years: "1" }).roi, -30);
  assert.equal(project({ years: "5" }).roi, 250);
  assert.equal(project({ rate: "0" }).net, 1000);
});
test("missing and invalid assumptions are withheld", () => {
  for (const patch of [
    { rate: "101" },
    { rate: "-1" },
    { volume: "-1" },
    { volume: "1.5" },
    { setup: "-1" },
    { annual: "-5" },
    { extra: "" },
    { years: "6" },
    { years: "0" },
    { years: "2.5" },
  ])
    assert.equal(project(patch), undefined);
  const f = task(10);
  f.nodes[0].data.cost = "";
  assert.ok(calculate(f, task(10), input).error);
  f.nodes[0].data.cost = "40";
  f.nodes[0].data.mode = "";
  assert.equal(calculate(f, task(10), input).result.hours, null);
});
test("waiting and fully automated minutes never inflate recovered hours", () => {
  const f = task(30);
  f.nodes[0].data.waiting = "0";
  assert.equal(calculate(f, task(30), input).result.gross, 0);
  f.nodes[0].data.mode = "Automated";
  f.nodes[0].data.cost = "0";
  assert.equal(calculate(task(30), f, input).result.hours, 500);
});
test("invoice demo uses 90/10 weighted branches and refuses invalid splits", () => {
  storage();
  const a = loadWorkflow("demo"),
    b = readScenarios("demo", a)[0].flow;
  const plan = loadBudget("demo").plans.routing;
  const r = calculate(a, b, plan).result;
  assert.deepEqual(
    [
      r.current,
      r.proposed,
      r.hours,
      r.gross,
      r.realized,
      r.benefits,
      r.net,
      r.first,
      r.impact,
      r.roi,
    ].map(Math.round),
    [141920, 65120, 2400, 76800, 57600, 60600, 51600, 6600, 109800, 244],
  );
  assert.ok(calculate(a, b, input).error);
  plan.splits["current:approve:pay"] = "80";
  assert.ok(calculate(a, b, plan).error);
});
test("cycles and disconnected steps do not produce a projection", () => {
  const flow = task(5),
    id = flow.nodes[0].id;
  flow.edges.push({ source: id, target: id });
  assert.ok(unit(flow, "current", {}).error);
  flow.edges = [];
  flow.nodes.push(task(10).nodes[0]);
  assert.ok(unit(flow, "future", {}).error);
});
test("plans reload separately, retain one dashboard choice and clean up on deletion", () => {
  storage();
  storeBudget("a", {
    choice: "first",
    plans: { first: input, second: { ...input, volume: "400" } },
  });
  assert.equal(loadBudget("a").plans.second.volume, "400");
  assert.equal(loadBudget("a").plans.first.volume, "1000");
  assert.deepEqual(loadBudget("b").plans, {});
  removePlan("a", "first");
  assert.equal(loadBudget("a").choice, undefined);
  assert.deepEqual(Object.keys(loadBudget("a").plans), ["second"]);
});
test("decimal amounts at exact break-even do not create a phantom payback", () => {
  const a = task(60),
    b = task(0);
  a.nodes[0].data.cost = "0.1";
  const r = calculate(a, b, {
    ...input,
    volume: "1",
    rate: "100",
    extra: "0.2",
    annual: "0.3",
  }).result;
  assert.equal(r.net, 0);
  assert.equal(r.months, null);
});

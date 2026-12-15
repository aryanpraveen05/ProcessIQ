import test from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../src/finance.ts";
import { activity } from "../src/workflow.ts";

test("financial cross-check using 360 combinations of independently priced workflows", () => {
  const flow = (mins, rate) => {
    const node = activity("Task", 0, 0);
    Object.assign(node.data, {
      mode: "Manual",
      processing: String(mins),
      cost: String(rate),
      waiting: "960",
    });
    return { nodes: [node], edges: [] };
  };
  const current = flow(45, 40); // $30
  let count = 0;
  for (const [future, unit, minuteGain] of [
    [flow(15, 32), 8, 30],
    [flow(60, 42), 42, -15],
  ])
    for (const volume of [0, 1, 2000])
      for (const setup of [0, 20000])
        for (const rate of [0, 50, 75])
          for (const years of [1, 2, 3, 4, 5])
            for (const annual of [0, 5000]) {
              const input = {
                volume: String(volume),
                setup: String(setup),
                rate: String(rate),
                years: String(years),
                annual: String(annual),
                extra: "1200",
                splits: {},
              };
              const r = calculate(current, future, input).result;
              const gross = (30 - unit) * volume,
                realized = unit === 42 ? gross : (gross * rate) / 100;
              const net = 1200 + realized - annual,
                first = net - setup,
                impact = first + (years - 1) * net;
              const expected = {
                current: 30 * volume,
                proposed: unit * volume,
                hours: (minuteGain * volume) / 60,
                gross,
                realized,
                benefits: realized + 1200,
                net,
                first,
                impact,
                firstROI: setup ? (first * 100) / setup : null,
                roi: setup ? (impact * 100) / setup : null,
                months: net > 0 ? (setup * 12) / net : null,
              };
              for (const [k, v] of Object.entries(expected)) {
                if (v === null) assert.equal(r[k], null);
                else assert.ok(Math.abs(r[k] - v) < 1e-8, k);
              }
              count++;
            }
  assert.equal(count, 360);
});

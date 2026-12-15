import test from "node:test";
import assert from "node:assert/strict";
import { exportWorkspace, parseBackup, restore } from "../src/backup.ts";
import { demo, saveProjects, loadProjects } from "../src/projects.ts";
import { portfolio } from "../src/portfolio.ts";
function memory() {
  const m = new Map();
  globalThis.localStorage = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
  saveProjects([demo]);
  return m;
}
test("Backup round-trip restores the demo forecast, preserving existing projects", () => {
  memory();
  const rows = parseBackup(exportWorkspace());
  saveProjects([{ ...demo, id: "other" }]);
  localStorage.removeItem("processiq.scenarios.v1.demo");
  assert.equal(restore(rows), 1);
  assert.equal(restore(rows), 0);
  assert.equal(loadProjects().length, 2);
  assert.equal(portfolio(loadProjects()).net, 51600);
});
test("Reject invalid backup format, duplicate IDs, broken maps and invalid draft data", () => {
  memory();
  const data = JSON.parse(exportWorkspace());
  for (const corrupt of [
    (x) => (x.format = "unknown"),
    (x) => x.projects.push(x.projects[0]),
    (x) => (x.projects[0].base.edges[0].target = "unknown"),
    (x) => (x.projects[0].drafts.routing = { notes: [] }),
    (x) => (x.projects[0].budget.plans.routing.volume = "wrong"),
  ]) {
    const copy = structuredClone(data);
    corrupt(copy);
    assert.throws(() => parseBackup(JSON.stringify(copy)));
  }
});
test("An interrupted import rolls back new records", () => {
  const m = memory();
  const rows = parseBackup(exportWorkspace());
  m.clear();
  saveProjects([]);
  const before = [...m];
  localStorage.setItem = (k, v) => {
    if (m.size === 3) throw Error("quota");
    m.set(k, v);
  };
  assert.throws(() => restore(rows));
  assert.deepEqual([...m], before);
});

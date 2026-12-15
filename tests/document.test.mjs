import test from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/projects.ts";
import { loadWorkflow } from "../src/workflow.ts";
import { readScenarios } from "../src/scenarios.ts";
import { blank, loadBudget } from "../src/finance.ts";
import { defaults } from "../src/analysis.ts";
import {
  generate,
  starter,
  fingerprint,
  caseKey,
  clearCases,
} from "../src/caseModel.ts";
import { createDocument } from "../src/casePdf.ts";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
function initial() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
    get length() {
      return store.size;
    },
    key: (i) => [...store.keys()][i],
  };
  const base = loadWorkflow("demo");
  const scenario = readScenarios("demo", base)[0];
  const input = loadBudget("demo").plans.routing;
  const source = { project: demo, scenario, base, input, rules: defaults };
  const key = caseKey("demo", "routing");
  return { key, source, draft: starter(key, source) };
}
async function pages(file) {
  const buffer = await new Promise((resolve) =>
    createDocument(file).getBuffer(resolve),
  );
  const task = getDocument({ data: new Uint8Array(buffer) });
  const pdf = await task.promise;
  const result = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((t) => t.str)
      .join(" ")
      .replaceAll("\u200b", "")
      .replace(/\s+/g, " ");
    assert.ok(text.length > 85, "page " + i + " has no substantive content");
    for (const item of content.items) {
      if (!item.str.trim()) continue;
      const [x, y] = item.transform.slice(4);
      assert.ok(
        x >= 34 &&
          x + item.width < page.view[2] - 27 &&
          y > 18 &&
          y < page.view[3] - 16,
        "Outside safe margins: " + item.str,
      );
    }
    result.push(text);
  }
  await task.destroy();
  return result;
}
test("demo PDF has thirteen sections, both process maps, complete data and expected financial values", async () => {
  const { source, draft } = initial(),
    file = generate(source, draft);
  assert.equal(file.sections.length, 13);
  assert.deepEqual(file.gaps, []);
  const result = await pages(file);
  assert.equal(result.length, 5);
  const text = result.join(" ");
  assert.doesNotMatch(text, /Editable suggestion|�|→/);
  result.forEach((t, i) => assert.ok(t.includes(i + 1 + " / 5")));
  for (const s of file.sections) assert.ok(text.includes(s.title), s.title);
  for (const value of [
    "Automated matching & routing",
    "Verify invoice",
    "Auto-match invoice",
    "Processing (min) 27 17",
    "Waiting (min) 690 215",
    "stakeholder validation",
    "Accounts Payable to Finance",
    "Finance to Accounts Payable",
    "Automated activities 1 2",
    "$141,920.00",
    "$65,120.00",
    "2,400",
    "$76,800.00",
    "$57,600.00",
    "$60,600.00",
    "$51,600.00",
    "$6,600.00",
    "14.67%",
    "244%",
    "10.47 months",
    "$109,800.00",
  ])
    assert.ok(text.includes(value), value);
});
test("changes trigger review, calculated text and tables update while analyst sections persist", async () => {
  const { source, draft, key } = initial();
  draft.notes[1] = "Manual pilot review.";
  localStorage.setItem(key, JSON.stringify(draft));
  source.input.volume = "6000";
  const saved = starter(key, source);
  assert.notEqual(saved.version, fingerprint(source));
  const file = generate(source, saved);
  assert.equal(file.sections[1].note, draft.notes[1]);
  assert.equal(file.r.net, 22800);
  const text = (await pages(file)).join(" ");
  assert.match(text, /Manual pilot review/);
  assert.ok(text.includes("$22,800.00") && !text.includes("$51,600.00"));
});
test("missing data is explicit and no planning details or returns are invented", async () => {
  const { source } = initial();
  source.project = { ...demo, id: "x", name: "Blank project" };
  source.scenario = {
    ...source.scenario,
    id: "z",
    changes: "",
    benefits: "",
    justification: "",
    assumptions: "",
    flow: { nodes: [], edges: [] },
  };
  source.input = blank();
  const draft = starter(caseKey("x", "z"), source);
  for (const group of ["risks", "phases", "kpis"])
    assert.deepEqual(draft[group], []);
  const file = generate(source, draft);
  assert.equal(file.r, undefined);
  assert.ok(file.gaps.length >= 4);
  assert.match(file.text, /Defer a funding decision/);
  const text = (await pages(file)).join(" ");
  assert.ok(
    text.includes("Not provided") &&
      !text.includes("Positive projected return"),
  );
});
test("project and scenario storage are independent and project cleanup is scoped", () => {
  const { key, draft, source } = initial();
  const other = caseKey("different", "routing"),
    second = caseKey("demo", "second");
  for (const k of [key, second, other])
    localStorage.setItem(k, JSON.stringify({ ...draft, notes: { 0: k } }));
  assert.equal(starter(second, source).notes[0], second);
  assert.equal(starter(key, source).notes[0], key);
  clearCases("demo");
  assert.equal(localStorage.getItem(key), null);
  assert.equal(localStorage.getItem(second), null);
  assert.equal(starter(other, source).notes[0], other);
});
test("extended narrative paginates and keeps final recommendation", async () => {
  const { source, draft } = initial();
  draft.notes[1] =
    "Check reported exceptions against the audit log. ".repeat(230) +
    "END OF REVIEW";
  const result = await pages(generate(source, draft));
  assert.ok(result.length > 5);
  assert.ok(result.join(" ").includes("END OF REVIEW"));
  assert.ok(result.at(-1).includes("Final recommendation"));
});
test("A name-only project labels missing context in copy and PDF and uses later edits", async () => {
  const { source, draft } = initial();
  source.project = {
    ...source.project,
    id: "test",
    name: "Intake",
    organization: "",
    problem: "",
    objective: "",
  };
  const file = generate(source, draft);
  const pdf = (await pages(file)).join(" ");
  for (const phrase of [
    "Organization not provided",
    "Business problem not provided",
    "Improvement objective not provided",
  ]) {
    assert.ok(file.text.includes(phrase));
    assert.ok(pdf.includes(phrase));
  }
  source.project.problem = "Long queues";
  source.project.objective = "Faster intake";
  const updated = generate(source, draft);
  assert.ok(updated.text.includes("Long queues"));
  assert.ok(updated.text.includes("Faster intake"));
});
test("Custom long activity names stay in the PDF and missing costs suppress estimates", async () => {
  const { source } = initial();
  source.project = { ...source.project, id: "custom", name: "Review intake" };
  source.scenario.id = "custom-scenario";
  const full =
    "Verify registration and supplier identity documentation before final payment review";
  source.base.nodes[1].data.name = full;
  source.scenario.flow.nodes[1].data.name =
    "Automatic checks for registration and supplier identity before final payment review";
  source.base.nodes[1].data.cost = "";
  const draft = starter(caseKey("custom", "custom-scenario"), source);
  const report = generate(source, draft);
  const output = await pages(report);
  const text = output.join(" ");
  assert.ok(text.includes(full));
  assert.ok(text.includes("Automatic checks for registration"));
  assert.ok(text.includes("Financial projection unavailable"));
  assert.doesNotMatch(
    text,
    /Projected net savings per year|Editable suggestion/,
  );
  output.forEach((page, i) =>
    assert.ok(page.includes(i + 1 + " / " + output.length)),
  );
});
test("Legacy zero-work markers do not inflate either work category", () => {
  const { source, draft } = initial();
  for (const map of [source.base, source.scenario.flow]) {
    map.nodes[0].data.mode = "Manual";
    map.nodes.at(-1).data.mode = "Automated";
  }
  const report = generate(source, draft);
  assert.deepEqual(
    [report.a.manual, report.a.automated, report.b.manual, report.b.automated],
    [3, 1, 2, 2],
  );
  assert.equal(report.r.net, 51600);
});

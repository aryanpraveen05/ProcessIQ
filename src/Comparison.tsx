import { gapsFor } from "./workflow";
import { caseKey } from "./caseModel";
import { removePlan, loadBudget } from "./finance";
import { useState, useEffect, useRef } from "react";
import { ReactFlow, Background, Controls } from "@xyflow/react";
import {
  Copy,
  Pencil,
  Trash2,
  Plus,
  X,
  GitCompareArrows,
  Info,
} from "lucide-react";
import { loadProjects } from "./projects";
import { loadWorkflow, type Workflow } from "./workflow";
import { analyze, dollars, number } from "./analysis";
import { FutureEditor, nodeTypes, edgeStyle } from "./Builder";
import {
  copyScenario,
  readScenarios,
  saveScenarios,
  difference,
  metrics,
  type Values,
  type Scenario,
} from "./scenarios";
import "./comparison.css";

const names = {
  activities: "Activities",
  processing: "Processing time",
  waiting: "Waiting time",
  cycle: "Cycle time",
  labor: "Labor per execution",
  manual: "Manual activities",
  automated: "Automated activities",
  handoffs: "Department handoffs",
};
type Metric = keyof Values;
const keys = Object.keys(names) as Metric[];
const notes = {
  changes: "Proposed changes",
  justification: "Business justification",
  assumptions: "Assumptions",
  benefits: "Expected benefits",
};
const fields = Object.keys(notes) as (keyof typeof notes)[];
function display(k: Metric, v: number | null) {
  if (v === null) return "—";
  if (k === "labor") return dollars(v);
  return (
    number(v) + (["processing", "waiting", "cycle"].includes(k) ? " min" : "")
  );
}
function Delta({
  metric,
  base,
  future,
}: {
  metric: Metric;
  base: Values;
  future: Values;
}) {
  const { change, percent } = difference(base[metric], future[metric]);
  const tone =
    change && ["processing", "waiting", "cycle", "labor"].includes(metric)
      ? change < 0
        ? "better"
        : "worse"
      : "";
  const sign = change && change > 0 ? "+" : "";
  return (
    <>
      <td className={tone}>
        {sign}
        {display(metric, change)}
      </td>
      <td className={tone}>
        {percent === null ? "—" : sign + number(+percent.toFixed(1)) + "%"}
      </td>
    </>
  );
}
function Preview({ flow, baseline }: { flow: Workflow; baseline?: Workflow }) {
  const future = !!baseline;
  const data = new Map(
    baseline?.nodes.map((n) => [n.id, JSON.stringify(n.data)]),
  );
  const nodes = baseline
    ? flow.nodes.map((n) =>
        data.get(n.id) === JSON.stringify(n.data)
          ? n
          : { ...n, className: "proposal-change" },
      )
    : flow.nodes;
  return (
    <section className="panel">
      <div className="map-title">
        <span className={future ? "future-label" : "baseline-label"}>
          {future ? "TO-BE" : "AS-IS"}
        </span>
        {future ? "Proposed workflow" : "Current workflow"}
        {future && <small>Purple outline · added or edited</small>}
      </div>
      <div className="board mini-map">
        {flow.nodes.length ? (
          <ReactFlow
            className="dark"
            id={future ? "future" : "original"}
            nodes={nodes}
            edges={flow.edges}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={edgeStyle}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            deleteKeyCode={null}
            zoomOnScroll={false}
            preventScrolling={false}
            minZoom={0.04}
            fitView
            fitViewOptions={{ padding: "18px", maxZoom: 1 }}
          >
            <Background id={future ? "to" : "as"} gap={18} color="#3b3947" />
            <Controls
              showInteractive={false}
              fitViewOptions={{ padding: "18px", maxZoom: 1 }}
            />
          </ReactFlow>
        ) : (
          <p>No activities mapped</p>
        )}
      </div>
    </section>
  );
}
type Mode =
  "New scenario" | "Edit details" | "Duplicate scenario" | "Delete scenario";
function ScenarioDialog({
  mode,
  initial,
  close,
  submit,
}: {
  mode: Mode;
  initial: Scenario;
  close: () => void;
  submit: (s: Scenario) => string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const deleting = mode === "Delete scenario";
  return (
    <dialog ref={ref} onCancel={close} aria-label={mode}>
      <div className="row mb-4">
        <h2>{mode}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const result = { ...initial };
          if (!deleting) {
            result.name = String(data.get("name")).trim();
            for (const k of fields) result[k] = String(data.get(k)).trim();
          }
          setError(submit(result));
        }}
      >
        {deleting ? (
          <p>
            Delete “{initial.name}” along with its business case, TO-BE workflow
            and financial assumptions? This cannot be undone. Your AS-IS
            workflow will stay unchanged.
          </p>
        ) : (
          <>
            <p className="mb-4">
              {mode === "New scenario"
                ? "Start with an independent copy of the current AS-IS workflow."
                : mode === "Duplicate scenario"
                  ? "Copy the selected proposal, including its workflow and notes."
                  : "Rename this proposal or update its business rationale."}
            </p>
            <label>
              Scenario name
              <input
                name="name"
                required
                maxLength={100}
                defaultValue={initial.name}
              />
            </label>
            <details open={mode === "Edit details"}>
              <summary className="link cursor-pointer">
                Scenario details (optional)
              </summary>
              {fields.map((k) => (
                <label key={k}>
                  {notes[k]}
                  <textarea
                    name={k}
                    rows={2}
                    maxLength={2000}
                    defaultValue={initial[k]}
                  />
                </label>
              ))}
            </details>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className={deleting ? "danger" : "primary"}>
            {deleting
              ? mode
              : mode === "Edit details"
                ? "Save changes"
                : mode === "New scenario"
                  ? "Create scenario"
                  : mode}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
export default function Comparison({
  projectId,
  selectedId,
  editing,
}: {
  projectId?: string;
  selectedId?: string;
  editing: boolean;
}) {
  const [projects] = useState(loadProjects);
  const project = projectId
    ? projects?.find((p) => p.id === projectId)
    : projects?.[0];
  const [base] = useState(() => project && loadWorkflow(project.id));
  const [list, setList] = useState(() =>
    project && base ? readScenarios(project.id, base) : null,
  );
  const [dialog, show] = useState<{ mode: Mode; initial: Scenario } | null>(
    null,
  );
  if (!project || !base || !list)
    return (
      <div className="panel content empty">
        <h2>
          {projects?.length === 0
            ? "Create a project to compare scenarios"
            : "Project data unavailable"}
        </h2>
        <a href="#dashboard">Back to dashboard</a>
      </div>
    );
  const preferred = selectedId || loadBudget(project.id)?.choice;
  const selected = list.find((s) => s.id === preferred) ?? list[0];
  const path = "scenario-comparison/" + project.id;
  const choose = (id?: string) => (location.hash = path + (id ? "/" + id : ""));
  if (editing)
    return selected && selected.id === selectedId ? (
      <FutureEditor
        project={project}
        scenario={selected}
        back={() => choose(selected.id)}
      />
    ) : (
      <div className="content panel empty">
        Scenario unavailable
        <button onClick={() => choose()}>Back to comparison</button>
      </div>
    );
  function commit(s: Scenario) {
    if (!list || !project) return "Project unavailable";
    if (dialog?.mode !== "Delete scenario") {
      if (!s.name) return "Enter a scenario name.";
      if (
        list.some(
          (item) =>
            item.id !== s.id &&
            item.name.toLowerCase() === s.name.toLowerCase(),
        )
      )
        return "Choose a unique name for this scenario.";
    }
    const next =
      dialog?.mode === "Delete scenario"
        ? list.filter((item) => item.id !== s.id)
        : dialog?.mode === "Edit details"
          ? list.map((item) => (item.id === s.id ? s : item))
          : [...list, s];
    try {
      saveScenarios(project.id, next);
      if (dialog?.mode === "Delete scenario") {
        removePlan(project.id, s.id);
        localStorage.removeItem(caseKey(project.id, s.id));
      }
    } catch {
      return "Unable to save. Check available browser storage.";
    }
    setList(next);
    show(null);
    choose(dialog?.mode === "Delete scenario" ? next[0]?.id : s.id);
    return "";
  }
  const original = metrics(analyze(base));
  const options = list.map((s) => ({ ...s, values: metrics(analyze(s.flow)) }));
  const future = options.find((s) => s.id === selected?.id);
  return (
    <div className="content compare">
      <div className="row">
        <div>
          <h1>Scenario Comparison</h1>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Comparison project"
              value={project.id}
              onChange={(e) =>
                (location.hash = "scenario-comparison/" + e.target.value)
              }
            >
              {projects!.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {project.id === "demo" && (
              <span className="demo">Demo · Illustrative estimates</span>
            )}
          </div>
        </div>
        <button
          className="primary"
          onClick={() =>
            show({ mode: "New scenario", initial: copyScenario(base) })
          }
        >
          <Plus />
          New scenario
        </button>
      </div>
      {!future ? (
        <section className="panel empty">
          <GitCompareArrows />
          <h2>
            {base.nodes.length
              ? "Explore a proposed workflow"
              : "Map the current process first"}
          </h2>
          <p>
            {base.nodes.length
              ? "Select New scenario to copy the current map and test a change."
              : "Add activities and connect them before copying the current workflow."}
          </p>
          <button
            onClick={() => (location.hash = "process-builder/" + project.id)}
          >
            Open AS-IS workflow
          </button>
        </section>
      ) : (
        <>
          <section className="panel proposal">
            <div className="row">
              <select
                aria-label="TO-BE scenario"
                value={future.id}
                onChange={(e) => choose(e.target.value)}
              >
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <div className="actions">
                <button
                  className="link"
                  onClick={() =>
                    (location.hash =
                      "financial-analysis/" + project.id + "/" + future.id)
                  }
                >
                  Financial Analysis ↗
                </button>
                <button
                  className="link"
                  onClick={() => choose(future.id + "/edit")}
                >
                  <Pencil />
                  Edit workflow
                </button>
                <button
                  onClick={() =>
                    show({ mode: "Edit details", initial: selected })
                  }
                >
                  Edit details
                </button>
                <button
                  title="Duplicate scenario"
                  aria-label="Duplicate scenario"
                  onClick={() =>
                    show({
                      mode: "Duplicate scenario",
                      initial: copyScenario(selected.flow, selected),
                    })
                  }
                >
                  <Copy />
                </button>
                <button
                  title="Delete scenario"
                  aria-label="Delete scenario"
                  onClick={() =>
                    show({ mode: "Delete scenario", initial: selected })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            </div>
            <p>
              {future.changes ||
                "Use Edit details to describe your proposed changes."}
            </p>
            <details key={future.id}>
              <summary>Justification, assumptions and benefits</summary>
              {fields.slice(1).map((k) => (
                <div key={k}>
                  <b>{notes[k]}</b>
                  <p>{future[k] || "Not entered"}</p>
                </div>
              ))}
            </details>
          </section>
          {[base, future.flow].map((flow, i) => {
            const gap = flow.nodes.find((n) => gapsFor(n.data).length);
            if (flow.nodes.length && !gap) return null;
            return (
              <a
                className="link"
                key={i}
                href={
                  i
                    ? "#" + path + "/" + future.id + "/edit"
                    : "#process-builder/" +
                      project.id +
                      (gap ? "/" + gap.id : "")
                }
              >
                {i ? "TO-BE" : "AS-IS"} ·{" "}
                {gap
                  ? gap.data.name + " needs " + gapsFor(gap.data).join(", ")
                  : "Add activities"}{" "}
                ↗
              </a>
            );
          })}
          <div className="maps">
            <Preview flow={base} />
            <Preview key={future.id} flow={future.flow} baseline={base} />
          </div>
          <section className="panel report">
            <h2>Estimated impact</h2>
            <p>
              Changes compare TO-BE against AS-IS. Green indicates less time or
              cost, red indicates more. Activity counts and transfers are shown
              neutrally.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>AS-IS</th>
                    <th>TO-BE</th>
                    <th>Change</th>
                    <th>Change %</th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => (
                    <tr key={k}>
                      <th>{names[k]}</th>
                      <td>{display(k, original[k])}</td>
                      <td>{display(k, future.values[k])}</td>
                      <Delta
                        metric={k}
                        base={original}
                        future={future.values}
                      />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="explain">
              <Info />
              <p>
                Processing and waiting total all activities once across
                branches. Cycle time and labor per execution require one
                continuous path and complete inputs. Waiting carries no labor
                cost. A dash means unavailable, including percentages from a
                zero baseline.
              </p>
            </div>
          </section>
          <section className="panel report">
            <h2>All scenarios</h2>
            <p>
              Select a proposal to compare it with the current workflow. All
              future values are estimates.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>AS-IS</th>
                    {options.map((s) => (
                      <th key={s.id}>
                        <button
                          className="link"
                          onClick={() => {
                            choose(s.id);
                            window.scrollTo(0, 0);
                          }}
                        >
                          {s.name}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => (
                    <tr key={k}>
                      <th>{names[k]}</th>
                      <td>{display(k, original[k])}</td>
                      {options.map((s) => (
                        <td
                          className={s.id === future.id ? "chosen" : ""}
                          key={s.id}
                        >
                          {display(k, s.values[k])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
      {dialog && (
        <ScenarioDialog {...dialog} close={() => show(null)} submit={commit} />
      )}
    </div>
  );
}

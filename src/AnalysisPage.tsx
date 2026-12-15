import { gapsFor } from "./workflow";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  SlidersHorizontal,
  Clock3,
  Timer,
  Workflow as MapIcon,
  Coins,
  Hand,
  Waypoints,
  X,
  ArrowUpDown,
  ChevronDown,
  Info,
} from "lucide-react";
import { loadProjects } from "./projects";
import { loadWorkflow } from "./workflow";
import {
  analyze,
  defaults,
  ruleKey,
  loadRules,
  validLimit,
  dollars,
  number,
  type Rules,
  type Report,
  type Row,
} from "./analysis";
import { Charts } from "./Charts";
import "./analysis.css";

function Settings({
  rules,
  save,
  close,
}: {
  rules: Rules;
  save: (v: Rules) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const [draft, set] = useState<Record<keyof Rules, number | string>>(rules);
  return (
    <dialog ref={ref} onCancel={close} aria-label="Review thresholds">
      <div className="row mb-3">
        <h2>Review thresholds</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <p>
        Flag values at or above these limits for this project. Defaults are
        starting points you can adapt to service targets.
      </p>
      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            waiting: +draft.waiting,
            processing: +draft.processing,
            labor: +draft.labor,
          });
        }}
      >
        {(["waiting", "processing", "labor"] as const).map((key, i) => (
          <label key={key}>
            {
              ["Waiting time (min)", "Processing time (min)", "Labor cost ($)"][
                i
              ]
            }{" "}
            · Default {defaults[key]}
            <input
              type="number"
              required
              min="0"
              step="any"
              value={draft[key]}
              onChange={(e) => set({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
        <p>
          Use positive values. High priority starts at twice the limit. Other
          threshold findings are moderate. Manual tasks and changes of
          department always appear for review. Within each threshold priority,
          larger multiples of the limit appear first.
        </p>
        <footer>
          <button type="button" onClick={() => set(defaults)}>
            Reset defaults
          </button>
          <button
            className="primary"
            disabled={!Object.values(draft).every((v) => validLimit(+v))}
          >
            Apply thresholds
          </button>
        </footer>
      </form>
    </dialog>
  );
}
const amount = (n: number | null, format = number) =>
  n === null ? "—" : format(n);
const minutes = (n: number) => number(n) + " min";
function Overview({ r }: { r: Report }) {
  const count = r.rows.length;
  const coverage = (missing: number) =>
    missing ? missing + " missing" : "All activities";
  const cards = [
    {
      icon: MapIcon,
      label: "Total activities",
      value: count,
      detail: "Includes start and end",
    },
    {
      icon: Timer,
      label: "Processing time",
      value: amount(r.processing.value, minutes),
      detail: coverage(r.processing.missing),
    },
    {
      icon: Clock3,
      label: "Waiting time",
      value: amount(r.waiting.value, minutes),
      detail: coverage(r.waiting.missing),
    },
    {
      icon: Coins,
      label: "Labor per execution",
      value: amount(r.perExecution, dollars),
      detail: r.single
        ? r.labor.missing
          ? "Missing costs · " + r.labor.missing
          : "Estimated · excludes waiting"
        : "Requires a single path",
    },
    {
      icon: Hand,
      label: "Manual activities",
      value: amount(r.manualPercent, (n) => number(+n.toFixed(1)) + "%"),
      detail:
        r.manual +
        " of " +
        (r.manual + r.automated) +
        " classified · " +
        (count - r.manual - r.automated - r.boundaries) +
        " missing",
    },
    {
      icon: Waypoints,
      label: "Department handoffs",
      value: r.unknown && !r.handoffs ? "—" : r.handoffs,
      detail: r.unknown
        ? "Unclassified links · " + r.unknown
        : "Across mapped connections",
    },
  ];
  return (
    <>
      <section className="overview">
        {cards.map(({ icon: Icon, label, value, detail }) => (
          <div key={label} className="panel">
            <Icon />
            <div>
              {label}
              <strong>{value}</strong>
              <small>{detail}</small>
            </div>
          </div>
        ))}
      </section>
      <div className="scope">
        <Info />
        <span>
          {r.single
            ? "Times sum each activity once."
            : "Totals count each activity once across the map. A single case may follow a different path."}{" "}
          {r.perExecution === null && r.labor.value !== null && (
            <>
              {" "}
              Combined {r.labor.missing ? "known " : ""}activity costs total{" "}
              <b>{dollars(r.labor.value)}</b>.{" "}
            </>
          )}
          Labor cost uses processing minutes × hourly rate ÷ 60. Missing inputs
          are excluded.
        </span>
      </div>
    </>
  );
}
type Jump = (id: string) => void;
function Findings({ r, jump }: { r: Report; jump: Jump }) {
  const [all, show] = useState(false);
  const items = r.findings;
  return (
    <section className="panel findings">
      <div className="row">
        <h2>
          Prioritized findings <span>{items.length}</span>
        </h2>
        {items.length > 3 && (
          <button className="link" onClick={() => show(!all)}>
            {all ? "Show fewer" : "View all " + items.length}
            <ChevronDown />
          </button>
        )}
      </div>
      <p>
        Potential issues to investigate. Capacity constraints require further
        evidence.
      </p>
      {!items.length && (
        <p className="mt-4">
          No flags in the available data. Check missing entries before drawing
          conclusions.
        </p>
      )}
      {items.slice(0, all ? undefined : 3).map((f, i) => {
        const priority =
          f.score >= 2 ? "High" : f.score >= 1 ? "Moderate" : "Review";
        return (
          <div className="finding" key={i}>
            <span className={"priority " + priority}>{priority}</span>
            <div>
              <strong>{f.name}</strong> <span>· {f.title}</span>
              <p>
                {f.reason} <b>{f.action}</b>
              </p>
            </div>
            <button
              className="link"
              title={"Open " + f.name + " in Process Builder"}
              onClick={() => jump(f.id)}
            >
              View activity <ArrowUpRight />
            </button>
          </div>
        );
      })}
    </section>
  );
}
const columns = {
  name: "Activity",
  department: "Department",
  mode: "Mode",
  processing: "Processing",
  waiting: "Waiting",
  labor: "Labor cost",
};
type Column = keyof typeof columns;
function ActivityTable({ rows, jump }: { rows: Row[]; jump: Jump }) {
  const [key, order] = useState<Column>("waiting");
  const [desc, reverse] = useState(true);
  const [query, search] = useState("");
  const [mode, filter] = useState("All modes");
  const visible = rows
    .filter(
      (r) =>
        (mode === "All modes" || mode === (r.mode || "Unspecified")) &&
        [r.name, r.department, r.kind]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    )
    .sort((a, b) => {
      const x = a[key],
        y = b[key];
      if (x === null || x === "") return y === null || y === "" ? 0 : 1;
      if (y === null || y === "") return -1;
      return (
        (desc ? -1 : 1) *
        (typeof x === "number" ? x - Number(y) : x.localeCompare(String(y)))
      );
    });
  return (
    <section className="panel activity-table">
      <div className="row">
        <h2>Activity details</h2>
        <div className="flex gap-2 flex-wrap">
          <input
            type="search"
            placeholder="Search activity or department"
            aria-label="Filter activities"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Filter mode"
            value={mode}
            onChange={(e) => filter(e.target.value)}
          >
            {["All modes", "Manual", "Automated", "Unspecified"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {(Object.keys(columns) as Column[]).map((c) => (
                <th
                  key={c}
                  aria-sort={
                    key === c ? (desc ? "descending" : "ascending") : "none"
                  }
                >
                  <button
                    onClick={() => {
                      order(c);
                      reverse(c === key ? !desc : false);
                    }}
                  >
                    {columns[c]}
                    {key === c ? desc ? " ↓" : " ↑" : <ArrowUpDown />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id}>
                <td>
                  <button className="link" onClick={() => jump(r.id)}>
                    {r.name}
                  </button>
                </td>
                <td>{r.department || "—"}</td>
                <td>{r.mode || "—"}</td>
                <td>{amount(r.processing, minutes)}</td>
                <td>{amount(r.waiting, minutes)}</td>
                <td>{amount(r.labor, dollars)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!visible.length && (
        <p>No matching activities. Try another search or mode.</p>
      )}
      <p>— means no data. Filters apply only to this table.</p>
    </section>
  );
}
export function Analysis({ id }: { id?: string }) {
  const [, refresh] = useState(0);
  useEffect(() => {
    const update = () => refresh((n) => n + 1);
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);
  const projects = loadProjects();
  const project = id ? projects?.find((p) => p.id === id) : projects?.[0];
  const flow = project && loadWorkflow(project.id);
  const [settings, edit] = useState(false);
  const [error, warn] = useState(false);
  if (!project || !flow)
    return (
      <div className="panel empty">
        <h2>
          {!projects || project
            ? "Unable to read saved data"
            : id
              ? "Project unavailable"
              : "Create a project to begin"}
        </h2>
        <a href="#dashboard">Back to dashboard</a>
      </div>
    );
  const rules = loadRules(project.id);
  const missing = flow.nodes.find((n) => gapsFor(n.data).length);
  const report = analyze(flow, rules);
  const builder = "#process-builder/" + project.id;
  function jump(node: string) {
    location.hash = builder + "/" + node;
  }
  return (
    <div className="analysis">
      <div className="row mast">
        <div>
          <h1>Process Analysis</h1>
          <div className="flex items-center flex-wrap gap-2">
            <select
              aria-label="Analysis project"
              value={project.id}
              onChange={(e) =>
                (location.hash = "process-analysis/" + e.target.value)
              }
            >
              {projects!.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {project.id === "demo" && (
              <span className="demo">Demo · Illustrative data</span>
            )}
          </div>
        </div>
        <button className="limits" onClick={() => edit(true)}>
          <SlidersHorizontal />
          Thresholds
        </button>
      </div>
      {error && (
        <p role="alert">Could not save settings. Check browser storage.</p>
      )}
      {!report.rows.length ? (
        <section className="panel empty">
          <MapIcon />
          <h2>No activities to analyze</h2>
          <p>
            Add activities and enter their operating details to see findings.
          </p>
          <button className="primary" onClick={() => (location.hash = builder)}>
            Open Process Builder
          </button>
        </section>
      ) : (
        <>
          {missing && (
            <button className="link" onClick={() => jump(missing.id)}>
              Complete {missing.data.name || "activity"} · Missing{" "}
              {gapsFor(missing.data).join(", ")} ↗
            </button>
          )}
          {!report.single && (
            <a
              className="link"
              href={
                report.branching ? "#financial-analysis/" + project.id : builder
              }
            >
              {report.branching
                ? "Multiple paths · Use branch shares in Financial analysis for weighted costs"
                : "Connect all steps in a single path to estimate cost per execution"}{" "}
              ↗
            </a>
          )}
          <Overview r={report} />
          <Findings r={report} jump={jump} />
          <Charts r={report} />
          <ActivityTable rows={report.rows} jump={jump} />
        </>
      )}
      {settings && (
        <Settings
          rules={rules}
          close={() => edit(false)}
          save={(v) => {
            try {
              localStorage.setItem(ruleKey(project.id), JSON.stringify(v));
              warn(false);
            } catch {
              warn(true);
            }
            edit(false);
          }}
        />
      )}
    </div>
  );
}

import { ProjectDetails } from "./ProjectDialog";
import { lazy, Suspense } from "react";
import { loadRules } from "./analysis";
const CaseEditor = lazy(() => import("./CaseEditor"));
import { useState } from "react";
import {
  FileText,
  SlidersHorizontal,
  ChartNoAxesCombined,
  CheckCheck,
} from "lucide-react";
import { loadProjects } from "./projects";
import { loadWorkflow } from "./workflow";
import { readScenarios } from "./scenarios";
import {
  calculate,
  fields,
  blank,
  loadBudget,
  routes,
  storeBudget,
  type Inputs,
  type Field,
  type Projection,
  type Budget,
} from "./finance";
import { dollars, number } from "./analysis";
import { FinancialCharts } from "./FinancialCharts";
import "./finance.css";

const pct = (v: number | null) =>
  v === null ? "—" : number(+v.toFixed(2)) + "%";
const pay = (v: number | null) =>
  v === null
    ? "No payback"
    : v === 0
      ? "Immediate"
      : v < 0.01
        ? "<0.01 mo"
        : number(+v.toFixed(2)) + " mo";
const rounded = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
function Results({ r }: { r: Projection }) {
  const outcome =
    r.impact > 0
      ? "Positive projected return"
      : r.impact < 0
        ? "Projected shortfall"
        : "Break-even over the period";
  return (
    <>
      <div className="fin-metrics">
        {Object.entries({
          "Net annual savings": dollars(r.net),
          "First-year ROI": pct(r.firstROI),
          [r.years + "-year ROI"]: pct(r.roi),
          Payback: pay(r.months),
        }).map(([k, v]) => (
          <section className="panel" key={k}>
            {k}
            <strong>{v}</strong>
          </section>
        ))}
      </div>
      <div className={"assessment " + (r.impact < 0 ? "loss" : "")}>
        <ChartNoAxesCombined />
        <div>
          <strong>{outcome}</strong>
          <p>
            At {rounded(r.net)} net per year, the {r.years}-year projection is{" "}
            {dollars(r.impact)} after {dollars(r.setup)} in implementation
            costs.{" "}
            {r.net <= 0
              ? "Annual benefits do not exceed ongoing costs."
              : r.impact < 0
                ? "The investment would take longer than the selected period to recover."
                : "Validate the estimated benefits before committing."}{" "}
            {!r.setup && "ROI is undefined with no upfront investment."}
          </p>
        </div>
      </div>
      <section className="panel breakdown">
        <h2>Financial breakdown</h2>
        <dl>
          {Object.entries({
            "Current annual labor cost": dollars(r.current),
            "Future annual labor cost": dollars(r.proposed),
            "Potential annual hours recovered":
              r.hours === null
                ? "Mode missing"
                : number(+r.hours.toFixed(2)) + " hrs",
            "Gross annual labor savings": dollars(r.gross),
            "Realizable labor savings": dollars(r.realized),
            "Other annual benefits": dollars(r.extra),
            "Gross annual financial benefits": dollars(r.benefits),
            "Annual recurring costs": dollars(r.annual),
            "First-year net impact": dollars(r.first),
            ["Cumulative impact · " + r.years + " yr"]: dollars(r.impact),
          }).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <FinancialCharts r={r} />
    </>
  );
}
type Props = { writing: boolean; id?: string; sid?: string };
export default function BusinessCase({ id, sid, writing }: Props) {
  const [projects, setProjects] = useState(loadProjects);
  const project = id ? projects?.find((p) => p.id === id) : projects?.[0];
  const [base] = useState(() => project && loadWorkflow(project.id));
  const [list] = useState(
    () => project && base && readScenarios(project.id, base),
  );
  const [budget, update] = useState(() => project && loadBudget(project.id));
  const section = writing ? "business-case" : "financial-analysis";
  const [trial, simulate] = useState<Inputs | null>(null);
  const [failed, warn] = useState(false);
  if (!project || !base || !list || !budget)
    return (
      <div className="panel empty">
        <h2>
          {projects?.length === 0
            ? "Create a project to begin"
            : "Project or financial data unavailable"}
        </h2>
        <a href="#dashboard">Return to dashboard</a>
      </div>
    );
  const pid = project.id;
  const selected = list.find((s) => s.id === (sid || budget.choice)) ?? list[0];
  const write = (next: boolean) => {
    location.hash =
      (next ? "business-case/" : "financial-analysis/") +
      pid +
      "/" +
      selected.id;
  };
  const choose = (id: string) =>
    (location.hash = section + "/" + pid + "/" + id);
  const compare =
    "#scenario-comparison/" + pid + (selected ? "/" + selected.id : "");
  const saved = budget.plans[selected?.id] ?? blank();
  const input = trial ?? saved;
  function save(next: Budget) {
    update(next);
    try {
      storeBudget(pid, next);
      warn(false);
    } catch {
      warn(true);
    }
  }
  const change = (next: Inputs) => {
    if (trial) simulate(next);
    else save({ ...budget, plans: { ...budget.plans, [selected.id]: next } });
  };
  const outputs = list.map((s) => ({
    s,
    ...calculate(base, s.flow, budget.plans[s.id] ?? blank()),
  }));
  const calc = selected && calculate(base, selected.flow, input);
  const pinned = budget.choice === selected?.id;
  const branchGroups = selected
    ? (["current", "future"] as const).flatMap((side) =>
        routes(side === "current" ? base : selected.flow, side).branches.map(
          (group) => ({ ...group, side }),
        ),
      )
    : [];
  const standardFields = Object.keys(fields) as Field[];
  const missing = standardFields.filter((k) => input[k] === "");
  const renderFields = (keys: Field[]) => (
    <div className="fin-fields">
      {keys.map((key) => (
        <label key={key}>
          {fields[key]}
          {key === "years" ? (
            <select
              id={"fin-" + key}
              value={input.years}
              onChange={(e) => change({ ...input, years: e.target.value })}
            >
              {[1, 2, 3, 4, 5].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ) : (
            <input
              id={"fin-" + key}
              type="number"
              min={0}
              max={key === "rate" ? 100 : undefined}
              step={key === "volume" ? 1 : "any"}
              placeholder="Enter value"
              value={input[key]}
              onChange={(e) => {
                const v = e.target.value;
                if (
                  v === "" ||
                  (+v >= 0 &&
                    (key !== "rate" || +v <= 100) &&
                    (key !== "volume" || Number.isSafeInteger(+v)))
                )
                  change({ ...input, [key]: v });
              }}
            />
          )}
        </label>
      ))}
    </div>
  );
  return (
    <div className="finance">
      <div className="row">
        <div>
          <h1>{writing ? "Business Case" : "Financial Analysis"}</h1>
          <div className="fin-select">
            <select
              aria-label="Financial project"
              value={pid}
              onChange={(e) => (location.hash = section + "/" + e.target.value)}
            >
              {projects!.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {selected && (
              <select
                aria-label="Financial scenario"
                value={selected.id}
                onChange={(e) => choose(e.target.value)}
              >
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <ProjectDetails project={project} onSave={setProjects} />
          </div>
        </div>
        <a className="link" href={compare}>
          Scenario Comparison ↗
        </a>
      </div>
      {selected && (
        <div className="case-tabs">
          <button aria-pressed={!writing} onClick={() => write(false)}>
            <ChartNoAxesCombined size={17} /> Financial analysis
          </button>
          <button
            aria-pressed={writing}
            disabled={!!trial || failed}
            title={
              trial
                ? "Restore or apply test values first"
                : "Build a document from saved assumptions"
            }
            onClick={() => write(true)}
          >
            <FileText size={17} /> Business case generator
          </button>
        </div>
      )}
      {selected && writing ? (
        <Suspense fallback={<p>Preparing document…</p>}>
          <CaseEditor
            key={pid + selected.id}
            source={{
              project,
              scenario: selected,
              base,
              input: saved,
              rules: loadRules(pid),
            }}
          />
        </Suspense>
      ) : !selected ? (
        <section className="panel empty">
          <ChartNoAxesCombined />
          <h2>Create a TO-BE scenario first</h2>
          <p>
            Compare a proposed workflow with the current process to estimate
            financial impact.
          </p>
          <a href={compare}>Create a scenario</a>
        </section>
      ) : (
        <>
          <div className="row">
            <span className="demo">
              {pid === "demo"
                ? "Demo · Illustrative financial assumptions"
                : "Projection · USD"}
            </span>
            <button
              className="link"
              disabled={!!trial || (!pinned && !calc.result)}
              onClick={() =>
                save({ ...budget, choice: pinned ? undefined : selected.id })
              }
            >
              {pinned ? "✓ On dashboard · Remove" : "Use on dashboard"}
            </button>
          </div>
          <section className="panel assumptions">
            <div className="row">
              <h2>
                {trial ? "Sensitivity analysis" : "Financial assumptions"}
              </h2>
              <button
                disabled={!trial && !calc.result}
                className="link"
                onClick={() => simulate(trial ? null : { ...saved })}
              >
                <SlidersHorizontal />
                {trial ? "Restore saved assumptions" : "Test assumptions"}
              </button>
            </div>
            {trial && (
              <p>
                Temporary test. Dashboard and comparison values stay unchanged.
                Adjust the three inputs to explore alternatives.
              </p>
            )}
            <p>
              Annual transactions are cases per year. Implementation is a
              one-time cost. Recurring costs repeat each year.
            </p>
            {renderFields(
              trial
                ? ["volume", "setup", "rate"]
                : ["volume", "setup", "annual"],
            )}
            {!trial && (
              <details className="splits" key={selected.id}>
                <summary>
                  Advanced assumptions ·{" "}
                  {input.extra === "" || input.rate === ""
                    ? "Complete to calculate"
                    : input.rate + "% realization · " + input.years + " years"}
                </summary>
                <p>
                  Realization is the share of labor savings you expect to
                  capture. Other benefits exclude labor. Enter zero if none. The
                  period sets how many years to project.
                </p>
                {renderFields(["rate", "extra", "years"])}
              </details>
            )}
            {branchGroups.length > 0 && !trial && (
              <details
                className="splits route7"
                open={
                  !!calc.error?.includes("percentages") ||
                  !!calc.error?.includes("Percentages")
                }
              >
                <summary>
                  Branch assumptions · {branchGroups.length}{" "}
                  {branchGroups.length === 1 ? "split" : "splits"}
                </summary>
                <p>
                  Enter the percentage of arriving cases taking each route. Each
                  split must total 100%. Use this only for mutually exclusive
                  paths, never parallel work.
                </p>
                {branchGroups.map((g, i) => (
                  <div key={i}>
                    <strong>
                      {g.side === "current" ? "AS-IS" : "TO-BE"} · {g.name}
                    </strong>
                    <div className="fin-fields">
                      {g.options.map((o) => (
                        <label key={o.key}>
                          {o.name} (%)
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            value={input.splits[o.key] ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (+v >= 0 && +v <= 100)
                                change({
                                  ...input,
                                  splits: { ...input.splits, [o.key]: v },
                                });
                            }}
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </details>
            )}
            <div className="row">
              <p>
                {trial
                  ? "Preview only"
                  : failed
                    ? "Not saved. Check browser storage."
                    : "Changes save locally · Enter 0 for known zero amounts."}
              </p>
              {trial && (
                <button
                  className="primary"
                  disabled={!calc.result}
                  onClick={() => {
                    save({
                      ...budget,
                      plans: { ...budget.plans, [selected.id]: trial },
                    });
                    simulate(null);
                  }}
                >
                  <CheckCheck />
                  Apply test values
                </button>
              )}
            </div>
          </section>
          {calc.result ? (
            <>
              <p>
                ROI measures net return relative to upfront cost. Payback is the
                time to recover that cost.
                {!calc.result.setup
                  ? " ROI is unavailable because the upfront cost is zero."
                  : ""}
                {calc.result.net <= 0
                  ? " Payback requires positive annual savings."
                  : ""}
              </p>
              <Results r={calc.result} />
            </>
          ) : (
            <div className="panel empty">
              <h2>Projection unavailable</h2>
              {calc.error?.startsWith("Complete") && missing.length ? (
                <>
                  <p>Enter {missing.map((k) => fields[k]).join(", ")}.</p>
                  <button
                    className="link"
                    onClick={() => {
                      const el = document.getElementById("fin-" + missing[0]);
                      const group = el?.closest("details");
                      if (group) group.open = true;
                      el?.focus();
                    }}
                  >
                    Complete assumptions ↗
                  </button>
                </>
              ) : (
                <>
                  <p>{calc.error}</p>
                  {/percentages/i.test(calc.error || "") ? (
                    <button
                      className="link"
                      onClick={() => {
                        const group =
                          document.querySelector<HTMLDetailsElement>(".route7");
                        if (group) {
                          group.open = true;
                          group.querySelector("input")?.focus();
                        }
                      }}
                    >
                      Review branch shares ↗
                    </button>
                  ) : (
                    <a
                      href={
                        calc.error?.startsWith("TO-BE")
                          ? compare + "/edit"
                          : "#process-builder/" + pid
                      }
                    >
                      Edit{" "}
                      {calc.error?.startsWith("TO-BE") ? "proposed" : "current"}{" "}
                      workflow ↗
                    </a>
                  )}
                </>
              )}
            </div>
          )}
          <section className="panel fin-table">
            <h2>Scenario financial comparison</h2>
            <p>
              Saved forecasts only. Check each scenario’s volume and period
              before comparing.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    {[
                      "Scenario",
                      "Volume",
                      "Years",
                      "Setup",
                      "Annual net",
                      "Year 1 ROI",
                      "Period ROI",
                      "Payback",
                      "Cumulative",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {outputs.map(({ s, result: r, error }) => (
                    <tr key={s.id}>
                      <td>
                        <button
                          className="link"
                          onClick={() => {
                            if (s.id !== selected.id) choose(s.id);
                            else simulate(null);
                            window.scrollTo(0, 0);
                          }}
                        >
                          {s.name}
                          {budget.choice === s.id ? " ✓" : ""}
                        </button>
                      </td>
                      {r ? (
                        <>
                          <td>{number(+budget.plans[s.id].volume)}</td>
                          <td>{r.years}</td>
                          <td>{dollars(r.setup)}</td>
                          <td>{dollars(r.net)}</td>
                          <td>{pct(r.firstROI)}</td>
                          <td>{pct(r.roi)}</td>
                          <td>{pay(r.months)}</td>
                          <td>{dollars(r.impact)}</td>
                        </>
                      ) : (
                        <td colSpan={8} title={error}>
                          Incomplete projection
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              ✓ marks the single scenario included for each active project. Real
              project projections replace the demo.
            </p>
          </section>
          <details className="panel methods">
            <summary>How estimates are calculated</summary>
            <p>
              Annual labor cost = processing minutes × hourly rate ÷ 60 ×
              transaction volume, weighted by the probability of reaching each
              step. Waiting is excluded. Potential hours compare manual
              processing only. A negative value means additional hours are
              needed.
            </p>
            <p>
              Gross labor savings = current minus future labor cost. Only
              positive savings are multiplied by the realization rate. Increases
              count in full. Add other annual benefits to get gross financial
              benefits, then subtract recurring costs for net annual savings.
            </p>
            <p>
              First-year impact subtracts implementation cost from annual net
              savings. Cumulative impact multiplies annual net savings by years
              first. Both ROI percentages divide the corresponding impact by
              implementation cost and multiply by 100.
            </p>
            <p>
              Payback months = implementation cost ÷ positive annual net × 12.
              This simple projection assumes upfront implementation, steady
              monthly benefits, constant costs and no discounting. Estimates are
              not measured results.
            </p>
          </details>
        </>
      )}
    </div>
  );
}

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { loadBudget, calculate, type Projection } from "./finance";
import { loadWorkflow } from "./workflow";
import { readScenarios } from "./scenarios";
import { analyze, number } from "./analysis";
import { metrics } from "./scenarios";
import type { Project } from "./projects";

const money = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(v) ? 0 : 2,
  });
function CashChart({ r }: { r: Projection }) {
  const data = Array.from(
    { length: r.years + 1 },
    (_, i) => i * r.net - r.setup,
  );
  const unit = Math.max(
    1,
    Math.pow(
      10,
      Math.floor(Math.log10(Math.max(1, ...data.map(Math.abs)))) - 1,
    ),
  );
  const step =
    [1, 2, 2.5, 5, 10, 20, 25, 50, 100]
      .map((n) => n * unit)
      .find((n) => n * 4 >= Math.max(0, ...data) - Math.min(0, ...data)) ??
    unit * 100;
  const high = Math.max(0, Math.ceil(Math.max(...data) / step)),
    low = Math.min(0, Math.floor(Math.min(...data) / step));
  const y = (v: number) => (100 * (high - v / step)) / (high - low || 1);
  const x = (i: number) => (100 * i) / r.years;
  return (
    <div
      className="cashChart"
      role="img"
      aria-label={
        "Projected cumulative impact. " +
        data.map((v, i) => "Year " + i + " " + money(v)).join(", ")
      }
    >
      {Array.from({ length: high - low + 1 }, (_, i) => (
        <div
          className={i === high ? "gridline zero" : "gridline"}
          key={i}
          style={{ top: y((high - i) * step) + "%" }}
        >
          <span>
            {((high - i) * step).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
              notation: "compact",
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
          points={data.map((v, i) => x(i) + "," + y(v)).join(" ")}
        />
      </svg>
      {data.map((v, i) => (
        <div key={i} className="cashPoint" style={{ left: x(i) + "%" }}>
          <span style={{ top: y(v) + "%" }} title={money(v)}></span>
          <small>{i ? "Year " + i : "Setup"}</small>
        </div>
      ))}
    </div>
  );
}
export function Outlook({ projects }: { projects: Project[] }) {
  const [choice, choose] = useState("");
  const p =
    projects.find((p) => p.id === choice) ??
    projects.find(
      (p) =>
        p.status === "Active" && p.id !== "demo" && loadBudget(p.id)?.choice,
    ) ??
    projects.find((p) => p.id === "demo") ??
    projects[0];
  if (!p) return null;
  const base = loadWorkflow(p.id),
    budget = loadBudget(p.id);
  const list = base && readScenarios(p.id, base);
  const selected = list?.find((s) => s.id === budget?.choice) ?? list?.[0];
  const input = selected && budget?.plans[selected.id];
  const result =
    base && selected && input && calculate(base, selected.flow, input).result;
  const a = base && metrics(analyze(base)),
    b = selected && metrics(analyze(selected.flow));
  const suffix = p.id + (selected ? "/" + selected.id : "");
  return (
    <section className="outlook">
      <div className="scopeRow">
        <select
          aria-label="Project for dashboard charts"
          value={p.id}
          onChange={(e) => choose(e.target.value)}
        >
          {projects.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {selected && <span>{selected.name}</span>}
        {p.id === "demo" && <small>Illustrative demo</small>}
      </div>
      <div className="plots">
        <section>
          <a href={"#financial-analysis/" + suffix}>
            Cumulative net impact <ArrowUpRight />
          </a>
          {result ? (
            <>
              <div className="plotValue">
                {money(result.impact)}{" "}
                <small>
                  projected over {result.years}{" "}
                  {result.years === 1 ? "year" : "years"}
                </small>
              </div>
              <CashChart r={result} />
            </>
          ) : (
            <a className="plotEmpty" href={"#financial-analysis/" + suffix}>
              Complete the forecast to see projected returns ↗
            </a>
          )}
        </section>
        <section>
          <a href={"#scenario-comparison/" + suffix}>
            Process comparison <ArrowUpRight />
          </a>
          {a && b ? (
            <>
              <div className="legendDark">
                <span>Current</span>
                <span>Proposed</span>
              </div>
              {(["processing", "waiting"] as const).map((key) => {
                const max = Math.max(a[key] ?? 0, b[key] ?? 0, 1);
                return (
                  <div className="measure" key={key}>
                    <b>
                      {key === "processing" ? "Processing" : "Waiting"} time
                    </b>
                    {[a[key], b[key]].map((n, i) => (
                      <div className="barDark" key={i}>
                        <div>
                          <i style={{ width: ((n ?? 0) * 100) / max + "%" }} />
                        </div>
                        {n === null ? "Missing" : number(n) + " min"}
                      </div>
                    ))}
                  </div>
                );
              })}
              <small>Totals across mapped activities · Separate scales</small>
            </>
          ) : (
            <a className="plotEmpty" href={"#scenario-comparison/" + suffix}>
              Create a scenario to compare workflows ↗
            </a>
          )}
        </section>
      </div>
    </section>
  );
}

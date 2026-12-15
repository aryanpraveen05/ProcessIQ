import { PieChart, Pie, Tooltip } from "recharts";
import { dollars, number, type Report, type Row } from "./analysis";

function Bars({
  data,
  color,
  format,
}: {
  data: { name: string; value: number | null }[];
  color: string;
  format: (v: number) => string;
}) {
  const max = Math.max(0, ...data.map((d) => d.value ?? 0));
  return (
    <div className="bar-list">
      {data.map(({ name, value }, i) => (
        <div key={i} title={name}>
          <span>{name}</span>
          <div>
            {value !== null && (
              <div
                style={{
                  background: color,
                  width: (max ? (value / max) * 100 : 0) + "%",
                }}
              />
            )}
          </div>
          <b>{value === null ? "—" : format(value)}</b>
        </div>
      ))}
    </div>
  );
}
const minutes = (v: number) => number(v) + " min";
export function Charts({ r }: { r: Report }) {
  const modes = [
    { name: "Manual", value: r.manual, fill: "var(--accent)" },
    { name: "Automated", value: r.automated, fill: "#7e7a94" },
    {
      name: "Unspecified",
      value: r.rows.length - r.manual - r.automated - r.boundaries,
      fill: "#575764",
    },
  ];
  function rank(key: "waiting" | "labor") {
    return r.rows
      .map((row: Row) => ({ name: row.name, value: row[key] }))
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  }
  return (
    <div className="visuals">
      <section className="panel">
        <h2>Processing vs. waiting</h2>
        <p>Combined minutes across recorded activities</p>
        <Bars
          color="var(--accent)"
          data={[
            { name: "Processing", value: r.processing.value },
            { name: "Waiting", value: r.waiting.value },
          ]}
          format={minutes}
        />
      </section>
      <section className="panel">
        <h2>Activity mix</h2>
        <div className="mix">
          <PieChart width={146} height={146}>
            <Pie
              dataKey="value"
              data={modes}
              innerRadius={45}
              outerRadius={65}
              isAnimationActive={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--raised)",
                border: "1px solid var(--edge)",
                color: "var(--ink)",
              }}
              itemStyle={{ color: "var(--ink)" }}
              cursor={{ fill: "#a78bfa15", stroke: "#88849b" }}
            />
          </PieChart>
          <div>
            {modes.map((m) => (
              <div className="row" key={m.name}>
                <i style={{ background: m.fill }} />
                {m.name}
                <b>{m.value}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>Labor cost by activity</h2>
        <p>Highest estimated cost first · USD</p>
        <Bars color="var(--light)" data={rank("labor")} format={dollars} />
      </section>
      <section className="panel">
        <h2>Waiting time by activity</h2>
        <p>Longest recorded wait first</p>
        <Bars color="var(--accent)" data={rank("waiting")} format={minutes} />
      </section>
    </div>
  );
}

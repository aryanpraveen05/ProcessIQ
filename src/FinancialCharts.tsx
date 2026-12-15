import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  Legend,
} from "recharts";
import type { Projection } from "./finance";
import { dollars } from "./analysis";
const compact = (v: number) =>
  v.toLocaleString("en-US", {
    notation: "compact",
    style: "currency",
    currency: "USD",
  });
export function FinancialCharts({ r }: { r: Projection }) {
  const data = [
    { label: "AS-IS", Labor: r.current, Recurring: 0 },
    { label: "TO-BE", Labor: r.proposed, Recurring: r.annual },
  ];
  const annual = [
    {
      label: "Annual",
      Benefits: Math.max(r.realized, 0) + r.extra,
      Expenses: r.annual + Math.max(0, -r.realized),
    },
  ];
  const cash = Array.from({ length: r.years + 1 }, (_, year) => ({
    month: year * 12,
    Impact: year * r.net - r.setup,
  }));
  const grid = (
    <CartesianGrid vertical={false} stroke="#363644" strokeDasharray="4 4" />
  );
  const axis = (
    <YAxis
      tick={{ fill: "#d4d4df" }}
      tickFormatter={compact}
      width={65}
      tickLine={false}
      axisLine={false}
    />
  );
  const tip = (
    <Tooltip
      contentStyle={{
        background: "var(--raised)",
        border: "1px solid var(--edge)",
        color: "var(--ink)",
      }}
      itemStyle={{ color: "var(--ink)" }}
      cursor={{ fill: "#a78bfa15", stroke: "#88849b" }}
      formatter={(value) => dollars(Number(value))}
    />
  );
  const legend = <Legend iconType="circle" iconSize={8} />;
  return (
    <div className="fin-charts">
      <section className="panel">
        <h2>Annual operating costs</h2>
        <p>Modeled labor and new recurring costs before realization.</p>
        <ResponsiveContainer width="100%" height={224}>
          <BarChart data={data}>
            {grid}
            {axis}
            <XAxis
              tick={{ fill: "#d4d4df" }}
              dataKey="label"
              tickLine={false}
            />
            {tip}
            {legend}
            <Bar
              dataKey="Labor"
              stackId="a"
              barSize={45}
              fill="var(--accent)"
              isAnimationActive={false}
            />
            <Bar
              dataKey="Recurring"
              stackId="a"
              fill="#78748d"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="panel">
        <h2>Annual benefits and expenses</h2>
        <p>Expenses include labor increases and exclude setup.</p>
        <ResponsiveContainer width="100%" height={224}>
          <BarChart data={annual}>
            {grid}
            {axis}
            <XAxis
              tick={{ fill: "#d4d4df" }}
              dataKey="label"
              tickLine={false}
            />
            {tip}
            {legend}
            <Bar
              dataKey="Benefits"
              barSize={52}
              fill="var(--positive)"
              isAnimationActive={false}
            />
            <Bar
              dataKey="Expenses"
              barSize={52}
              fill="var(--warning)"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="panel cash">
        <h2>Cumulative cash flow</h2>
        <p>
          Month 0 includes implementation.{" "}
          {r.months !== null && r.months <= r.years * 12
            ? "Break-even at month " + Number(r.months.toFixed(2)) + "."
            : r.months === null
              ? "No positive annual return."
              : "Break-even falls beyond this period."}
        </p>
        <ResponsiveContainer width="100%" height={235}>
          <LineChart data={cash} margin={{ right: 28, top: 15, bottom: 8 }}>
            {grid}
            {axis}
            <XAxis
              tick={{ fill: "#d4d4df" }}
              type="number"
              dataKey="month"
              domain={[0, r.years * 12]}
              ticks={cash.map((d) => d.month)}
              tickFormatter={(x) => "Mo " + x}
            />
            <Tooltip
              labelFormatter={(v) => "Month " + v}
              formatter={(v) => dollars(Number(v))}
            />
            <ReferenceLine y={0} stroke="#aaa6bd" strokeDasharray="5 4" />
            <Line
              dataKey="Impact"
              type="linear"
              strokeWidth={3}
              stroke="var(--accent)"
              isAnimationActive={false}
            />
            {r.months !== null && r.months <= r.years * 12 && (
              <ReferenceDot
                x={r.months}
                y={0}
                r={6}
                stroke="var(--surface)"
                fill="var(--positive)"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}

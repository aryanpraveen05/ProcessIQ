import { useMemo } from "react";
import { portfolio } from "./portfolio";
import { FolderOpen, CircleDollarSign, Clock3 } from "lucide-react";
import type { Project } from "./projects";

export function Metrics({ projects }: { projects: Project[] }) {
  const totals = useMemo(() => portfolio(projects), [projects]);
  const active = projects.filter((p) => p.status === "Active").length;
  const caption = totals.demo
    ? "Illustrative demo projection"
    : totals.count
      ? totals.count +
        " active project" +
        (totals.count === 1 ? "" : "s") +
        " · projected"
      : "Select a forecast in Financial Analysis";
  const format = (n: number, currency = false) =>
    n.toLocaleString("en-US", {
      style: currency ? "currency" : "decimal",
      currency: "USD",
      maximumFractionDigits: Math.abs(n) >= 100000 ? 1 : 2,
      notation: Math.abs(n) >= 100000 ? "compact" : "standard",
    });
  return (
    <section className="metrics">
      {[
        {
          title: "Active projects",
          value: active,
          caption:
            projects.length +
            " total project" +
            (projects.length === 1 ? "" : "s"),
          Icon: FolderOpen,
        },
        {
          title: "Net annual savings",
          value: totals.count ? format(totals.net, true) : "—",
          caption,
          Icon: CircleDollarSign,
        },
        {
          title: "Hours recovered",
          value:
            totals.count && totals.hours !== null ? format(totals.hours) : "—",
          caption: totals.demo ? "Illustrative annual capacity" : caption,
          Icon: Clock3,
        },
      ].map(({ title, value, caption, Icon }, i) => (
        <div key={title} className="panel metric">
          <div className="flex items-center gap-2 font-medium">
            <Icon size={18} />
            {title}
          </div>
          <strong>
            {value}
            {i === 2 && !!totals.count && totals.hours !== null && (
              <small> hrs/yr</small>
            )}
          </strong>
          <span>{caption}</span>
        </div>
      ))}
    </section>
  );
}

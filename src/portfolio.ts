import { loadBudget, calculate } from "./finance.ts";
import { loadWorkflow } from "./workflow.ts";
import { readScenarios } from "./scenarios.ts";
import type { Project } from "./projects";

export function portfolio(projects: Project[]) {
  const totals = projects
    .filter((p) => p.status === "Active")
    .flatMap((p) => {
      const budget = loadBudget(p.id);
      const flow = loadWorkflow(p.id);
      if (!flow || !budget?.choice) return [];
      const scenario = readScenarios(p.id, flow)?.find(
        (s) => s.id === budget.choice,
      );
      const input = budget.plans[budget.choice];
      if (!input || !scenario) return [];
      const result = calculate(flow, scenario.flow, input).result;
      return result ? [{ ...result, demo: p.id === "demo" }] : [];
    });
  // Avoid mixing illustrative figures with user forecasts.
  const real = totals.filter((t) => !t.demo);
  const counted = real.length ? real : totals;
  return {
    count: counted.length,
    demo: !!counted.length && !real.length,
    net: counted.reduce((sum, t) => sum + t.net, 0),
    hours: counted.some((t) => t.hours === null)
      ? null
      : counted.reduce((sum, t) => sum + (t.hours ?? 0), 0),
  };
}

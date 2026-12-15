import { demo, loadProjects, saveProjects, type Project } from "./projects.ts";
import { workflowKey } from "./workflow.ts";
import { scenarioKey } from "./scenarios.ts";
import { ruleKey } from "./analysis.ts";
import { budgetKey } from "./finance.ts";
import { clearCases } from "./caseModel.ts";

function clearDetails(id: string) {
  for (const key of [workflowKey, scenarioKey, ruleKey, budgetKey])
    localStorage.removeItem(key(id));
  clearCases(id);
}

// Read the latest index so an older dashboard cannot drop another tab's projects.
export function changeProject(
  project: Project,
  action: "save" | "delete" | "restore",
) {
  const current = loadProjects();
  if (!current) return null;
  const p = action === "restore" ? { ...demo, updated: Date.now() } : project;
  const rest = current.filter((item) => item.id !== p.id);
  const next = action === "delete" ? rest : [p, ...rest];
  if (!saveProjects(next)) return null;
  if (action !== "save") clearDetails(p.id);
  return next;
}

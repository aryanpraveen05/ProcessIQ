export const statuses = ["Active", "Draft", "Completed"] as const;
export type Project = {
  id: string;
  name: string;
  organization: string;
  problem: string;
  objective: string;
  status: (typeof statuses)[number];
  updated: number;
};
export const demo: Project = {
  id: "demo",
  name: "Invoice Approval Optimization",
  organization: "Meridian Industries",
  problem:
    "Manual invoice matching and long approval queues delay payment scheduling.",
  objective:
    "Reduce approval time and eliminate duplicate data entry while retaining financial controls.",
  status: "Active",
  updated: Date.now(),
};
const key = "processiq.projects.v1";
export function loadProjects(seedDemo = true): Project[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      if (!seedDemo) return [];
      saveProjects([demo]);
      return [demo];
    }
    const data = JSON.parse(raw);
    if (
      Array.isArray(data) &&
      data.every(
        (p) =>
          p &&
          statuses.includes(p.status) &&
          Number.isFinite(p.updated) &&
          ["id", "name", "organization", "problem", "objective"].every(
            (k) => typeof p[k] === "string",
          ),
      )
    )
      return data;
  } catch {}
  return null;
}
export function saveProjects(projects: Project[]) {
  try {
    localStorage.setItem(key, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

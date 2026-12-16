import Landing from "./Landing";
import { Outlook } from "./Outlook";

import { WorkspaceSettings } from "./WorkspaceSettings";
import { Progress } from "./Progress";
import { changeProject } from "./recovery";
import { lazy, Suspense } from "react";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Workflow,
  ChartNoAxesCombined,
  GitCompareArrows,
  BriefcaseBusiness,
  PanelLeft,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Database,
  Building2,
  ArrowUpRight,
  FolderOpen,
  CircleDollarSign,
  Clock3,
  BookOpen,
  Pencil,
  Trash2,
  CalendarDays,
  Settings2,
  Play,
} from "lucide-react";
import { demo, loadProjects, statuses, type Project } from "./projects";
import { Metrics } from "./Metrics";
import { ProjectDialog, type DialogState } from "./ProjectDialog";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./enterprise.css";
import "./dark.css";

const pages = [
  ["Dashboard", LayoutDashboard],
  ["Process Builder", Workflow],
  ["Process Analysis", ChartNoAxesCombined],
  ["Scenario Comparison", GitCompareArrows],
  ["Business Case", BriefcaseBusiness],
  ["Projects", FolderOpen],
  ["Financial Analysis", CircleDollarSign],
] as const;
const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
function Dashboard({
  open,
  library,
}: {
  library: boolean;
  open: (id: string) => void;
}) {
  const [data, set] = useState(loadProjects);
  const projects = data ?? [];
  const [error, warn] = useState(false);
  const [query, search] = useState("");
  const [filter, select] = useState("All statuses");
  const [dialog, change] = useState<DialogState | null>(null);
  const [guide, guideOpen] = useState(false);
  useEffect(() => {
    const sync = () => set(loadProjects());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const reset = () => {
    search("");
    select("All statuses");
  };
  function commit(p: Project, remove = false) {
    const next = changeProject(
      p,
      dialog?.mode === "Restore invoice demo"
        ? "restore"
        : remove
          ? "delete"
          : "save",
    );
    warn(!next);
    if (!next) return;
    if (dialog?.mode === "New Project") {
      open(p.id);
      return;
    }
    if (
      dialog?.mode === "Restore invoice demo" &&
      !projects.some((item) => item.id === "demo")
    ) {
      open("demo");
      return;
    }
    set(next);
    change(null);
    reset();
  }
  const visible = projects.filter(
    (p) =>
      (filter === "All statuses" || filter === p.status) &&
      [p.name, p.organization]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const create = () => change({ mode: "New Project" });
  if (!data)
    return (
      <p>
        Project storage could not be read. Check browser storage and reload.
        Your saved data has been left untouched.
      </p>
    );
  return (
    <>
      <div className="row intro">
        <div>
          <h1>{library ? "Projects" : "Portfolio overview"}</h1>
          <p>{library ? "Search, edit and open your saved projects." : ""}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            className="link flex items-center gap-2"
            aria-expanded={guide}
            aria-controls="guide"
            onClick={() => guideOpen(!guide)}
          >
            <BookOpen size={16} />
            Getting started
          </button>
          <button
            className="explore7"
            onClick={() => {
              if (projects.some((p) => p.id === "demo")) open("demo");
              else change({ mode: "Restore invoice demo", project: demo });
            }}
          >
            {!library && <Play />}Explore Demo
          </button>
          <button className="primary" onClick={create}>
            <Plus />
            New Project
          </button>
        </div>
      </div>
      <section hidden={!guide} id="guide" className="panel quickstart">
        <h2>From a process map to a business case</h2>
        <ol>
          <li>
            <b>Map the current process</b>Open the illustrative invoice demo or
            create a project. Dashboard checks show data readiness for the
            selected dashboard scenario or the first scenario. Add activities
            and use Connect to on each preceding step. Enter time, hourly rate
            and mode, including known zeros.
          </li>
          <li>
            <b>Find delays</b>Open Process Analysis. Review the flagged steps
            with their owners before deciding what to change.
          </li>
          <li>
            <b>Test a change</b>In Scenario Comparison, create a copy of the
            current process (AS-IS). Edit only the proposed version (TO-BE) and
            compare the results.
          </li>
          <li>
            <b>Estimate the return</b>Open Financial Analysis. Enter volume,
            costs and savings assumptions. For each split, assign percentages
            totaling 100%. Select one forecast for the dashboard.
          </li>
          <li>
            <b>Present your recommendation</b>Open Business case generator,
            review the assumptions, add risks and targets, then preview and
            export a PDF.
          </li>
        </ol>
        <p>
          Saved in this browser only. Edit in one tab at a time. Clearing site
          data removes your work.
        </p>
      </section>
      {error && !dialog && (
        <p role="alert">
          Changes could not be saved. Check browser storage and try again.
        </p>
      )}
      {!library && (
        <>
          <Metrics projects={projects} />
          <Outlook projects={projects} />
        </>
      )}
      <div className={library ? "" : "registry"}>
        <div className="row tools">
          <h2>
            {library
              ? "All projects"
              : query || filter !== "All statuses"
                ? "Matching projects"
                : "Recent projects"}{" "}
            <small>
              {!library &&
              !query &&
              filter === "All statuses" &&
              visible.length > 3
                ? "3 of "
                : ""}
              {visible.length}
            </small>
          </h2>
          <div className="flex gap-3">
            <label className="search">
              <Search />
              <input
                type="search"
                placeholder="Search projects..."
                aria-label="Search projects"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <label className="filter">
              <SlidersHorizontal />
              <select
                aria-label="Filter by status"
                value={filter}
                onChange={(e) => select(e.target.value)}
              >
                {["All statuses", ...statuses].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown />
            </label>
          </div>
        </div>
        {!library ? (
          <div className="projectScroll">
            <table>
              <thead>
                <tr>
                  <th>Project / Organization</th>
                  <th>Status</th>
                  <th>Readiness</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(query || filter !== "All statuses"
                  ? visible
                  : visible.slice(0, 3)
                ).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <button
                        title="Project overview"
                        onClick={() =>
                          change({ mode: "Project overview", project: p })
                        }
                      >
                        {p.name}
                      </button>
                      <small>
                        {p.organization || "Organization not provided"}
                        {p.id === "demo" ? " · Illustrative demo" : ""}
                      </small>
                      {!p.problem && (
                        <small>Business problem not provided</small>
                      )}
                    </td>
                    <td>
                      <span className={"status " + p.status}>{p.status}</span>
                    </td>
                    <td>
                      <Progress compact project={p} />
                    </td>
                    <td>
                      {new Date(p.updated).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div className="actionsDark">
                        <button className="link" onClick={() => open(p.id)}>
                          Open project <ArrowUpRight />
                        </button>
                        <button
                          aria-label={"Edit " + p.name}
                          title="Project Details"
                          onClick={() =>
                            change({ mode: "Project Details", project: p })
                          }
                        >
                          <Pencil />
                        </button>
                        <button
                          aria-label={"Delete " + p.name}
                          title="Delete project"
                          onClick={() =>
                            change({ mode: "Delete project", project: p })
                          }
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          (library || query || filter !== "All statuses"
            ? visible
            : visible.slice(0, 3)
          ).map((p) => (
            <article key={p.id} className="panel">
              <div className="details">
                <div className="row">
                  <div className="flex gap-3 items-center flex-wrap">
                    <span className={"status " + p.status}>{p.status}</span>
                    {p.id === "demo" && (
                      <span className="demo">Demo · Illustrative</span>
                    )}
                  </div>
                  <div className="flex">
                    <button
                      aria-label={"Edit " + p.name}
                      title="Project Details"
                      onClick={() =>
                        change({ mode: "Project Details", project: p })
                      }
                    >
                      <Pencil />
                    </button>
                    <button
                      aria-label={"Delete " + p.name}
                      title="Delete project"
                      onClick={() =>
                        change({ mode: "Delete project", project: p })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
                <h3>
                  <Workflow />
                  <button
                    className="project-title"
                    title="Project overview"
                    onClick={() =>
                      change({ mode: "Project overview", project: p })
                    }
                  >
                    {p.name}
                  </button>
                </h3>
                <p className="flex items-center gap-2">
                  <Building2 />
                  {p.organization || "Organization not provided"}
                </p>
                <p className="problem line-clamp-2">
                  {p.problem || "Business problem not provided"}
                </p>
                <Progress project={p} />
                <div className="row meta">
                  <span className="flex items-center gap-2">
                    <Clock3 />
                    Updated{" "}
                    {new Date(p.updated).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <button className="link" onClick={() => open(p.id)}>
                    Open project
                    <ArrowUpRight />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
        {!library && visible.length > 3 && (
          <a className="link" href="#projects">
            View all projects ↗
          </a>
        )}
        {!visible.length && (
          <div className="panel empty">
            <FolderOpen />
            <h2>
              {projects.length
                ? "No matching projects"
                : "Create your first project"}
            </h2>
            <p>
              {projects.length
                ? "Try another project name, organization, or status."
                : "Enter a project name to start mapping."}
            </p>
            <button onClick={projects.length ? reset : create}>
              {projects.length ? "Clear filters" : "New Project"}
            </button>
          </div>
        )}
      </div>
      <button
        className="link mt-4"
        onClick={() => {
          warn(false);
          change({ mode: "Restore invoice demo", project: demo });
        }}
      >
        Restore invoice demo
      </button>
      {dialog && (
        <ProjectDialog
          key={dialog.mode}
          failed={error}
          state={dialog}
          change={(d) => {
            warn(false);
            change(d);
          }}
          open={open}
          commit={commit}
        />
      )}
    </>
  );
}
const ScenarioWorkspace = lazy(() => import("./ScenarioWorkspace"));
const Comparison = lazy(() => import("./Comparison"));
const Analysis = lazy(() =>
  import("./AnalysisPage").then((m) => ({ default: m.Analysis })),
);
const Builder = lazy(() =>
  import("./Builder").then((m) => ({ default: m.Builder })),
);
function App() {
  const [settings, configure] = useState(false);
  const [small, toggle] = useState(window.innerWidth <= 1010);
  const [route, routeTo] = useState(location.hash);
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1010px)");
    const resize = () => toggle(narrow.matches);
    narrow.addEventListener("change", resize);
    return () => narrow.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    const update = () => {
      routeTo(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const [destination, pid, sid] = route.slice(1).split("/");
  const page = pages.findIndex(([name]) => slug(name) === destination);
  const current = page < 0 ? 0 : page;
  const [title] = pages[current];
  const conflict = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!pid) return;
    const watch = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) return;
      const key = event.key;
      if (key === "processiq.projects.v1") {
        const entry = (raw: string | null) =>
          JSON.parse(raw || "[]").find((p: Project) => p.id === pid);
        try {
          if (JSON.stringify(entry(event.oldValue)) === JSON.stringify(entry(event.newValue))) return;
        } catch {
          // An unreadable project index also requires a fresh load.
        }
      } else if (key && !(key.startsWith("processiq.") &&
        (key.endsWith(".v1." + pid) || key.startsWith("processiq.case.v1." + pid + ".")))) return;
      if (!conflict.current?.open) conflict.current?.showModal();
    };
    window.addEventListener("storage", watch);
    return () => window.removeEventListener("storage", watch);
  }, [pid]);
  const context = useRef({ project: "", scenarios: new Map<string, string>() });
  useEffect(() => {
    if (!pid) return;
    context.current.project = pid;
    if ([3, 4, 6].includes(current) && sid)
      context.current.scenarios.set(pid, sid);
  }, [route]);
  function go(i: number) {
    if (current === i && route.split("/")[3] !== "edit") return;
    const projects = loadProjects();
    const id =
      projects?.find((p) => p.id === context.current.project)?.id ??
      projects?.[0]?.id;
    const scenario = id && context.current.scenarios.get(id);
    location.hash =
      slug(pages[i][0]) +
      (![0, 5].includes(i) && id ? "/" + id : "") +
      ([3, 4, 6].includes(i) && scenario ? "/" + scenario : "");
  }
  function open(id: string) {
    location.hash = "process-builder/" + id;
  }
  if (!route) return <Landing open={open} />;
  return (
    <div className={"shell nightShell" + (small ? " compact" : "")}>
      <dialog ref={conflict} aria-labelledby="tab-title" onCancel={(e) => e.preventDefault()}>
        <h2 id="tab-title">Project updated in another tab</h2>
        <p>Reload the latest saved version before editing. Unsaved form entries in this tab will be cleared.</p>
        <button className="primary" onClick={() => location.reload()}>Reload project</button>
      </dialog>
      <aside>
        <a className="brand" href="#" title="Return to ProcessIQ home" aria-label="ProcessIQ home">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path fill="#8B5CF6" d="M2 7 14 1h8l-12 6v17l-8 5z" />
            <path
              fill="#E3E1EB"
              d="M13 9 25 3l5 3v10l-12 7-5-3 11-6v-4l-11 6z"
            />
            <path fill="#C4B5FD" d="M13 24l5 3v4l-5-3z" />
          </svg>
          <span>
            Process<span className="iq">IQ</span>
          </span>
        </a>
        {[
          [0, 5],
          [1, 2, 3, 6, 4],
        ].map((items, group) => (
          <nav
            key={group}
            aria-label={group ? "Process intelligence" : "Workspace"}
          >
            <small>{group ? "Process intelligence" : "Workspace"}</small>
            {items.map((i) => {
              const [name, Symbol] = pages[i];
              return (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-current={i === current ? "page" : undefined}
                  onClick={() => {
                    go(i);
                    if (window.innerWidth <= 1010) toggle(true);
                  }}
                >
                  <Symbol />
                  <span>{name}</span>
                </button>
              );
            })}
          </nav>
        ))}
        <button
          className="profile"
          aria-label="Local Workspace"
          title="Local Workspace · Backup and restore"
          onClick={() => configure(true)}
        >
          <Database />
          <span>
            Local Workspace<em>Stored in this browser</em>
          </span>
          <Settings2 />
        </button>
      </aside>
      {settings && <WorkspaceSettings close={() => configure(false)} />}
      <main>
        <header>
          <button
            aria-label="Toggle sidebar"
            aria-expanded={!small}
            onClick={() => toggle(!small)}
          >
            <PanelLeft />
          </button>
          <span>
            {current === 0 || current === 5
              ? "Workspace"
              : "Process intelligence"}
          </span>
          <ChevronRight />
          {title}
          <div>
            <CalendarDays />
            {new Date().toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </header>
        <Suspense fallback={<p className="content">Loading project…</p>}>
          {current === 3 ? (
            <Comparison
              key={route}
              projectId={route.split("/")[1]}
              selectedId={sid || context.current.scenarios.get(pid)}
              editing={route.split("/")[3] === "edit"}
            />
          ) : current === 1 ? (
            <Builder
              key={route}
              id={route.split("/")[1]}
              focusId={route.split("/")[2]}
              open={open}
              home={() => go(0)}
            />
          ) : (
            <div className="content">
              {current === 0 || current === 5 ? (
                <Dashboard open={open} library={current === 5} />
              ) : current === 2 ? (
                <Analysis key={route} id={route.split("/")[1]} />
              ) : (
                <ScenarioWorkspace
                  writing={current === 4}
                  key={route}
                  id={route.split("/")[1]}
                  sid={sid || context.current.scenarios.get(pid)}
                />
              )}
            </div>
          )}
        </Suspense>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

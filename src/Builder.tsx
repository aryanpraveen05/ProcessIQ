import { gapsFor, boundary } from "./workflow";
import { ProjectDetails } from "./ProjectDialog";
import { saveFuture, type Scenario } from "./scenarios";
import { useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  useReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  type NodeProps,
  type Connection,
  type Edge,
} from "@xyflow/react";
import {
  CirclePlay,
  SquareCheckBig,
  Diamond,
  CircleStop,
  Trash2,
  MousePointer2,
  GripVertical,
  CheckCheck,
  X,
  ArrowDown,
  Workflow as MapIcon,
} from "lucide-react";
import { loadProjects, type Project } from "./projects";
import {
  activity,
  kinds,
  loadWorkflow,
  workflowKey,
  total,
  type Activity,
  type Kind,
  type Step,
  type Workflow,
} from "./workflow";
import "@xyflow/react/dist/style.css";
import "./builder.css";

const symbols = {
  Start: CirclePlay,
  Task: SquareCheckBig,
  Decision: Diamond,
  End: CircleStop,
};
const tips = {
  Start: "Beginning of the process",
  Task: "Work performed by a person or system",
  Decision: "A question with alternative outcomes",
  End: "Final outcome of the process",
};
function Badge({ kind }: { kind: Kind }) {
  const Icon = symbols[kind];
  return (
    <span className={"kind " + kind}>
      <Icon />
    </span>
  );
}
function ActivityCard({ data, isConnectable }: NodeProps<Step>) {
  return (
    <div className="activity">
      {data.kind !== "Start" && (
        <Handle
          position={Position.Top}
          type="target"
          title="Incoming connection"
        />
      )}
      <Badge kind={data.kind} />
      <div>
        <strong>{data.name || "Untitled activity"}</strong>
        <small>
          {isConnectable ? (
            <>
              {data.department || data.kind}
              {data.processing && " · " + data.processing + " min"}
            </>
          ) : (
            <>
              Work {data.processing || "—"} · Wait {data.waiting || "—"} min
            </>
          )}
        </small>
      </div>
      {data.kind !== "End" && (
        <Handle
          position={Position.Bottom}
          type="source"
          title={
            isConnectable
              ? "Drag to the top dot of the next activity"
              : undefined
          }
        />
      )}
    </div>
  );
}
export const nodeTypes = { activity: ActivityCard };
const fit = { padding: "22px" as const, maxZoom: 1.1 };
export const edgeStyle = {
  type: "smoothstep",
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: "#c4b5fd",
    width: 17,
    height: 17,
  },
  labelStyle: { fill: "#eee9ff", fontWeight: 600, fontSize: 13 },
};
type Options = {
  focusId?: string;
  id?: string;
  open: (id: string) => void;
  home: () => void;
};
export function Builder({ id, open, home, focusId }: Options) {
  const [projects, setProjects] = useState(loadProjects);
  const project =
    projects?.find((p) => p.id === id) ?? (!id ? projects?.[0] : undefined);
  const [flow] = useState(() => (project ? loadWorkflow(project.id) : null));
  if (!project || !flow)
    return (
      <div className="content panel empty">
        <MapIcon />
        <h2>
          {project || !projects
            ? "Unable to read saved data"
            : id
              ? "Project unavailable"
              : "Create a project to begin"}
        </h2>
        <button onClick={home}>Back to dashboard</button>
      </div>
    );
  return (
    <ReactFlowProvider>
      <Workspace
        onDetails={setProjects}
        projects={projects!}
        project={project}
        initial={
          focusId
            ? {
                ...flow,
                nodes: flow.nodes.map((n) => ({
                  ...n,
                  selected: n.id === focusId,
                })),
              }
            : flow
        }
        open={open}
      />
    </ReactFlowProvider>
  );
}
export function FutureEditor({
  project,
  scenario,
  back,
}: {
  project: Project;
  scenario: Scenario;
  back: () => void;
}) {
  return (
    <ReactFlowProvider>
      <Workspace
        projects={[project]}
        project={project}
        initial={scenario.flow}
        scenario={scenario}
        open={back}
      />
    </ReactFlowProvider>
  );
}
function Workspace({
  onDetails,
  scenario,
  projects,
  project,
  initial,
  open,
}: {
  onDetails?: (list: Project[]) => void;
  scenario?: Scenario;
  projects: Project[];
  project: Project;
  initial: Workflow;
  open: Options["open"];
}) {
  const lastSaved = useRef(JSON.stringify(initial));
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);
  const [failed, warn] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow<Step>();
  const incomplete = nodes
    .map((n) => ({ n, gaps: gapsFor(n.data) }))
    .filter((x) => x.gaps.length);
  const selected = nodes.find((n) => n.selected);
  const edge = edges.find((e) => e.selected);
  useEffect(() => {
    if (nodes.some((n) => n.dragging)) return;
    try {
      const saved = {
        nodes: nodes.map(({ id, type, data, position }) => ({
          id,
          type,
          data,
          position,
        })),
        edges: edges.map(({ selected, ...rest }) => rest),
      };
      const serialized = JSON.stringify(saved);
      if (serialized === lastSaved.current) return;
      if (scenario) saveFuture(project.id, scenario.id, saved);
      else localStorage.setItem(workflowKey(project.id), serialized);
      lastSaved.current = serialized;
      warn(false);
    } catch {
      warn(true);
    }
  }, [nodes, edges, project.id, scenario]);
  function clear() {
    setNodes((ns) => ns.map((n) => ({ ...n, selected: false })));
    setEdges((es) => es.map((e) => ({ ...e, selected: false })));
  }
  function add(kind: Kind, point?: { x: number; y: number }) {
    const box = canvas.current!.getBoundingClientRect();
    const at = screenToFlowPosition(
      point ?? { x: box.left + box.width / 2, y: box.top + box.height / 2 },
    );
    let x = at.x - 116,
      y = at.y - 33;
    if (!point) {
      if (selected) {
        x = selected.position.x;
        y = selected.position.y + 118;
      }
      while (
        nodes.some(
          (n) =>
            Math.abs(n.position.x - x) < 248 && Math.abs(n.position.y - y) < 90,
        )
      )
        y += 118;
    }
    clear();
    setNodes((ns) => [...ns, { ...activity(kind, x, y), selected: true }]);
    if (!point) requestAnimationFrame(() => fitView({ ...fit, duration: 220 }));
  }
  function connect(c: Connection) {
    if (c.source !== c.target) setEdges((es) => addEdge(c, es));
  }
  function update(patch: Partial<Activity>) {
    setNodes((ns) =>
      ns.map((n) =>
        n.id === selected?.id ? { ...n, data: { ...n.data, ...patch } } : n,
      ),
    );
  }
  function remove() {
    if (selected) {
      setNodes((ns) => ns.filter((n) => n.id !== selected.id));
      setEdges((es) =>
        es.filter((e) => e.source !== selected.id && e.target !== selected.id),
      );
    } else setEdges((es) => es.filter((e) => e.id !== edge?.id));
  }
  const targets = nodes.filter(
    (n) =>
      n.data.kind !== "Start" &&
      n !== selected &&
      !edges.some((e) => e.source === selected?.id && e.target === n.id),
  );
  return (
    <div className="builder">
      <div className="builder-top">
        {scenario ? (
          <>
            <button className="link" onClick={() => open(project.id)}>
              ← Back to comparison
            </button>
            <span className="future-label">
              TO-BE{project.id === "demo" ? " · Illustrative demo" : ""}
            </span>
            <strong className="truncate">{scenario.name}</strong>
          </>
        ) : (
          <>
            <select
              aria-label="Current project"
              title="Switch project"
              value={project.id}
              onChange={(e) => open(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {onDetails && (
              <ProjectDetails project={project} onSave={onDetails} />
            )}
            {project.id === "demo" && (
              <span className="demo">Demo · Illustrative data</span>
            )}
            <button
              className="link"
              disabled={failed}
              onClick={() => (location.hash = "process-analysis/" + project.id)}
            >
              Analyze process
            </button>
            <button
              className="link"
              disabled={failed}
              onClick={() =>
                (location.hash = "scenario-comparison/" + project.id)
              }
            >
              Compare scenarios
            </button>
          </>
        )}
        {!!nodes.length && (
          <details className="data7">
            <summary>
              Activity data · {nodes.length - incomplete.length}/{nodes.length}{" "}
              complete
            </summary>
            <div>
              {!incomplete.length && <p>All operating fields are complete.</p>}
              {incomplete.map(({ n, gaps }) => (
                <button
                  key={n.id}
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    clear();
                    setNodes((ns) =>
                      ns.map((item) => ({
                        ...item,
                        selected: item.id === n.id,
                      })),
                    );
                    fitView({ ...fit, nodes: [n], duration: 250 });
                  }}
                >
                  {n.data.name || "Untitled activity"} · Missing{" "}
                  {gaps.join(", ")}
                </button>
              ))}
              <p>
                Start and End markers need no time or rate unless they perform
                work. Enter a department to track handoffs.
              </p>
            </div>
          </details>
        )}
        <span className="saved" role="status">
          {failed ? (
            "Not saved — check storage"
          ) : (
            <>
              <CheckCheck />
              Saved locally
            </>
          )}
        </span>
      </div>
      <div className="workarea">
        <section className="palette">
          <h2>Activities</h2>
          <p>Click or drag to add</p>
          {kinds.map((kind) => (
            <button
              key={kind}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("application/processiq", kind)
              }
              title={tips[kind]}
              aria-label={"Add " + kind}
              onClick={() => add(kind)}
            >
              <Badge kind={kind} />
              <span>{kind}</span>
              <GripVertical />
            </button>
          ))}
          <div className="hint">
            <ArrowDown />
            Connect steps
            <p>
              Drag from the bottom dot of one activity to the top dot of the
              next.
            </p>
          </div>
        </section>
        <div
          className="board"
          ref={canvas}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const kind = e.dataTransfer.getData(
              "application/processiq",
            ) as Kind;
            if (kinds.includes(kind)) add(kind, { x: e.clientX, y: e.clientY });
          }}
        >
          <ReactFlow<Step>
            className="dark"
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={edgeStyle}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={connect}
            fitView
            fitViewOptions={
              initial.nodes.some((n) => n.selected)
                ? { ...fit, nodes: initial.nodes.filter((n) => n.selected) }
                : fit
            }
            minZoom={0.12}
            maxZoom={2}
            multiSelectionKeyCode={null}
            deleteKeyCode={null}
            onPaneClick={clear}
          >
            <Background gap={20} size={1.25} color="#3b3947" />
            <Controls showInteractive={false} fitViewOptions={fit} />
          </ReactFlow>
          {!nodes.length && (
            <div className="first">
              <MapIcon />
              <h2>Map your workflow</h2>
              <p>Add a Start activity to begin.</p>
              <button className="primary" onClick={() => add("Start")}>
                Add start activity
              </button>
            </div>
          )}
        </div>
        <section className={"inspector " + (selected || edge ? "shown" : "")}>
          <div className="row">
            <h2>{edge ? "Connection" : "Activity properties"}</h2>
            {(selected || edge) && (
              <button onClick={clear} aria-label="Close properties">
                <X />
              </button>
            )}
          </div>
          {selected ? (
            <div key={selected.id}>
              <div className="type-name">
                <Badge kind={selected.data.kind} />
                {selected.data.kind}
              </div>
              <label>
                Activity name
                <input
                  maxLength={90}
                  value={selected.data.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  value={selected.data.description}
                  onChange={(e) => update({ description: e.target.value })}
                />
              </label>
              <label>
                Responsible department
                <input
                  value={selected.data.department}
                  onChange={(e) => update({ department: e.target.value })}
                />
              </label>
              {boundary(selected.data) && (
                <p>
                  Boundary only · No labor required. Choose a mode if work
                  occurs here.
                </p>
              )}
              {(["processing", "waiting", "cost"] as const).map((field, i) => (
                <label
                  key={field}
                  title={
                    [
                      "Time spent doing the work",
                      "Idle time before the work starts",
                      "Hourly rate in US dollars",
                    ][i]
                  }
                >
                  {
                    [
                      "Processing time (min)",
                      "Waiting time (min)",
                      "Hourly labor cost ($)",
                    ][i]
                  }
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={
                      boundary(selected.data) ? "0 · boundary" : "Not entered"
                    }
                    value={selected.data[field]}
                    onChange={(e) => {
                      if (!e.target.value || e.target.valueAsNumber >= 0)
                        update({ [field]: e.target.value });
                    }}
                  />
                </label>
              ))}
              <label>
                Activity mode
                <select
                  value={selected.data.mode}
                  onChange={(e) =>
                    update({ mode: e.target.value as Activity["mode"] })
                  }
                >
                  <option value="">Not specified</option>
                  <option>Manual</option>
                  <option>Automated</option>
                </select>
              </label>
              {selected.data.kind !== "End" && (
                <label>
                  Connect to
                  <select
                    value=""
                    onChange={(e) =>
                      connect({
                        source: selected.id,
                        target: e.target.value,
                        sourceHandle: null,
                        targetHandle: null,
                      })
                    }
                  >
                    <option value="" disabled>
                      {targets.length
                        ? "Choose next activity"
                        : "No other targets"}
                    </option>
                    {targets.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.data.name || "Untitled activity"}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button
                className="remove"
                onClick={remove}
                title="Also removes attached connections"
              >
                <Trash2 />
                Delete activity
              </button>
            </div>
          ) : edge ? (
            <>
              <label>
                Connection label
                <input
                  placeholder="e.g. Yes"
                  value={String(edge.label ?? "")}
                  onChange={(e) =>
                    setEdges((es) =>
                      es.map((item) =>
                        item.id === edge.id
                          ? { ...item, label: e.target.value }
                          : item,
                      ),
                    )
                  }
                />
              </label>
              <button className="remove" onClick={remove}>
                <Trash2 />
                Delete connection
              </button>
            </>
          ) : (
            <div className="choose">
              <MousePointer2 />
              <strong>Select an activity</strong>
              <p>
                View or edit its owner, timing and labor cost. Select a
                connection to label or remove it.
              </p>
            </div>
          )}
        </section>
      </div>
      <div className="totals">
        <span>
          Activities <b>{nodes.length}</b>
        </span>
        <span>
          Processing <b>{total(nodes, "processing")}</b>
        </span>
        <span>
          Waiting <b>{total(nodes, "waiting")}</b>
        </span>
        <p>All activities and branches combined. Cycle time varies by path.</p>
      </div>
    </div>
  );
}

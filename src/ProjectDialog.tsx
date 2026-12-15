import { createPortal } from "react-dom";
import { changeProject } from "./recovery";
import { useRef, useEffect, useState } from "react";
import { X, Pencil, Trash2 } from "lucide-react";
import { statuses, type Project } from "./projects";

export type DialogState =
  | { mode: "New Project" }
  | {
      mode:
        | "Restore invoice demo"
        | "Project overview"
        | "Project Details"
        | "Delete project";
      project: Project;
    };
const fields = {
  name: "Project name",
  organization: "Organization",
  problem: "Business problem",
  objective: "Improvement objective",
} as const;
export function ProjectDialog({
  failed,
  state,
  change,
  commit,
  open,
}: {
  failed: boolean;
  state: DialogState;
  change: (s: DialogState | null) => void;
  open?: (id: string) => void;
  commit: (p: Project, remove?: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const p = "project" in state ? state.project : undefined;
  const close = () => change(null);
  return createPortal(
    <dialog ref={ref} onCancel={close} aria-label={state.mode}>
      <div className="flex justify-between items-center mb-5">
        <h2>{state.mode}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {failed && (
        <p role="alert">Unable to save. Check browser storage and retry.</p>
      )}
      {p?.id === "demo" && state.mode !== "Restore invoice demo" && (
        <div className="note mb-4">
          Demo project · Illustrative figures only. Business Case uses the saved
          workflow and financial assumptions.
        </div>
      )}
      {state.mode === "Restore invoice demo" ? (
        <>
          <p>
            Replace the invoice demo with the original example? This removes all
            changes to the demo, including its scenarios, forecasts and business
            cases. Your other projects stay unchanged. This cannot be undone.
          </p>
          <footer>
            <button autoFocus onClick={close}>
              Cancel
            </button>
            <button className="danger" onClick={() => commit(state.project)}>
              Restore demo
            </button>
          </footer>
        </>
      ) : state.mode === "Delete project" ? (
        <>
          <p>
            Delete “{state.project.name}” and all its maps, scenarios, forecasts
            and business cases from this browser? This cannot be undone.
          </p>
          <footer>
            <button onClick={close}>Cancel</button>
            <button
              className="danger"
              onClick={() => commit(state.project, true)}
            >
              Delete project
            </button>
          </footer>
        </>
      ) : state.mode === "Project overview" ? (
        <>
          {Object.entries(fields).map(([key, label]) => (
            <div key={key} className="mb-4">
              <b>{label}</b>
              <p className="whitespace-pre-wrap">
                {state.project[key as keyof typeof fields] || "Not provided"}
              </p>
            </div>
          ))}
          <b>Status</b>
          <p>{state.project.status}</p>
          <button
            className="link mt-4"
            onClick={() =>
              (location.hash = "business-case/" + state.project.id)
            }
          >
            Open Business Case ↗
          </button>
          <button
            className="primary w-full mt-4"
            onClick={() => open?.(state.project.id)}
          >
            Open Process Builder
          </button>
          <footer>
            <button
              onClick={() => change({ ...state, mode: "Delete project" })}
            >
              <Trash2 />
              Delete
            </button>
            <button
              className="primary"
              onClick={() => change({ ...state, mode: "Project Details" })}
            >
              <Pencil />
              Project Details
            </button>
          </footer>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const read = (key: string) => String(form.get(key) ?? "").trim();
            if (!read("name")) {
              const input = e.currentTarget.elements.namedItem(
                "name",
              ) as HTMLInputElement;
              input.setCustomValidity("Please enter a value.");
              input.reportValidity();
              return;
            }
            commit({
              id: p?.id ?? crypto.randomUUID(),
              updated: Date.now(),
              status: p ? (read("status") as Project["status"]) : "Active",
              name: read("name"),
              organization: read("organization"),
              problem: read("problem"),
              objective: read("objective"),
            });
          }}
        >
          {Object.entries(fields).map(([key, label]) => {
            if (!p && (key === "problem" || key === "objective")) return null;
            const props = {
              name: key,
              required: key === "name",
              autoFocus: key === "name",
              defaultValue: p?.[key as keyof typeof fields],
              onInput: (
                e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>,
              ) => e.currentTarget.setCustomValidity(""),
            };
            return (
              <label key={key}>
                {label}
                {key !== "name" && (
                  <span className="optional"> (optional)</span>
                )}
                {key === "name" || key === "organization" ? (
                  <input {...props} maxLength={100} />
                ) : (
                  <textarea {...props} rows={3} maxLength={2000} />
                )}
              </label>
            );
          })}
          {p ? (
            <label>
              Status
              <select name="status" defaultValue={p?.status}>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="note">
              Your project starts as Active. Add the problem and objective later
              in Project Details.
            </p>
          )}
          <footer>
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button className="primary">
              {p ? "Save changes" : "Create project"}
            </button>
          </footer>
        </form>
      )}
    </dialog>,
    document.body,
  );
}

export function ProjectDetails({
  project,
  onSave,
}: {
  project: Project;
  onSave: (list: Project[]) => void;
}) {
  const [visible, show] = useState(false);
  const [failed, warn] = useState(false);
  return (
    <>
      <button
        className="link"
        onClick={() => {
          warn(false);
          show(true);
        }}
      >
        Project Details
      </button>
      {visible && (
        <ProjectDialog
          state={{ mode: "Project Details", project }}
          failed={failed}
          change={() => show(false)}
          commit={(next) => {
            const list = changeProject(next, "save");
            if (!list) {
              warn(true);
              return;
            }
            show(false);
            onSave(list);
          }}
        />
      )}
    </>
  );
}

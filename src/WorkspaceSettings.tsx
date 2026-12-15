import { useRef, useEffect, useState } from "react";
import { X, Download } from "lucide-react";
import { exportWorkspace, parseBackup, restore } from "./backup";
import { loadProjects } from "./projects";
export function WorkspaceSettings({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [rows, set] = useState<ReturnType<typeof parseBackup>>([]);
  const [message, status] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const existing = new Set(loadProjects()?.map((p) => p.id));
  const fresh = rows.filter((r) => !existing.has(r.project.id));
  function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([exportWorkspace()], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download =
        "ProcessIQ-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status("Download requested. Keep the unencrypted file private.");
    } catch {
      status("Backup unavailable. Check browser storage and project data.");
    }
  }
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label="Local Workspace"
      className="workspace-settings"
    >
      <div className="row">
        <h2>Local Workspace</h2>
        <button onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      <p>
        Projects stay in this browser profile at this address. Clearing site
        data removes them. There is no cloud sync. Back up before changing
        browsers or devices.
      </p>
      <button className="primary" onClick={download}>
        <Download />
        Export backup
      </button>
      <hr />
      <label>
        Import a ProcessIQ backup
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = "";
            set([]);
            status("");
            wait(true);
            try {
              if (file.size > 20000000) throw Error();
              set(parseBackup(await file.text()));
              status("Backup validated. Existing project IDs will be skipped.");
            } catch {
              status(
                "Invalid or unsupported backup. Choose a ProcessIQ JSON file up to 20 MB. No data was changed.",
              );
            } finally {
              wait(false);
            }
          }}
        />
      </label>
      <p role="status">{message}</p>
      {!!rows.length && (
        <p>
          {fresh.length} to import · {rows.length - fresh.length} already
          present. {fresh.map((r) => r.project.name).join(", ")}
        </p>
      )}
      <footer>
        <button onClick={close}>Cancel</button>
        {!!fresh.length && (
          <button
            className="primary"
            onClick={() => {
              try {
                restore(rows);
                location.reload();
              } catch {
                status(
                  "Could not import. Check available browser storage. Existing projects were preserved.",
                );
              }
            }}
          >
            Confirm import
          </button>
        )}
      </footer>
    </dialog>
  );
}

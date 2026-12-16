import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import {
  Plus,
  Trash2,
  Copy,
  RefreshCw,
  FileText,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import {
  linkedKpi,
  caseKey,
  fingerprint,
  generate,
  groupAt,
  groups,
  headings,
  starter,
  type Source,
  type Draft,
  type Group,
  type Entry,
} from "./caseModel";
const Preview = lazy(() => import("./DocumentPreview"));
import "./case.css";

function Entries({
  group,
  entries,
  save,
}: {
  group: Group;
  entries: Entry[];
  save: (rows: Entry[]) => void;
}) {
  const singular = { risks: "risk", phases: "phase", kpis: "KPI" }[group];
  function update(i: number, entry: Entry) {
    save(entries.map((v, j) => (i === j ? entry : v)));
  }
  return (
    <div className="case-list">
      {entries.map((entry, i) => (
        <div key={i} className="case-entry">
          <div className="row">
            <strong>
              {singular === "KPI"
                ? "KPI"
                : singular === "risk"
                  ? "Risk"
                  : "Phase"}{" "}
              {i + 1}
            </strong>
            {entry.suggested && (
              <span className="demo">Editable suggestion</span>
            )}
            <button
              aria-label={"Remove " + singular + " " + (i + 1)}
              onClick={() => save(entries.filter((_, j) => j !== i))}
            >
              <Trash2 />
            </button>
          </div>
          <div className="entry-grid">
            {groups[group].map((field, j) => {
              const props = {
                value: entry.cells[j],
                onChange: (
                  e: React.ChangeEvent<
                    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
                  >,
                ) =>
                  update(i, {
                    ...entry,
                    metric: undefined,
                    cells: entry.cells.map((v, k) =>
                      k === j ? e.target.value : v,
                    ),
                  }),
              };
              return (
                <label key={field}>
                  {field}
                  {group === "risks" && (j === 1 || j === 2) ? (
                    <select {...props}>
                      <option value="">Select rating</option>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  ) : group === "risks" && j === 3 ? (
                    <textarea rows={2} {...props} />
                  ) : (
                    <input {...props} />
                  )}
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <button
        className="link"
        onClick={() =>
          save([...entries, { cells: ["", "", "", ""], suggested: false }])
        }
      >
        <Plus />
        Add {singular}
      </button>
    </div>
  );
}
export default function BusinessCase({ source }: { source: Source }) {
  const { project, scenario } = source;
  const key = caseKey(project.id, scenario.id);
  const version = fingerprint(source);
  const [draft, setDraft] = useState(() => starter(key, source));
  const [section, select] = useState(0);
  const [preview, show] = useState(false);
  const [failed, warn] = useState(false);
  const [changed, flag] = useState(false);
  const [copyState, notify] = useState("");
  const [fallback, manual] = useState(false);
  const file = useMemo(
    () => (draft ? generate(source, draft) : null),
    [version, draft],
  );
  useEffect(() => {
    if (!draft) return;
    try {
      localStorage.setItem(key, JSON.stringify(draft));
      warn(false);
    } catch {
      warn(true);
    }
  }, [draft, key]);
  useEffect(() => {
    const onUpdate = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith("processiq.")) {
        flag(true);
        show(false);
      }
    };
    window.addEventListener("storage", onUpdate);
    return () => window.removeEventListener("storage", onUpdate);
  }, []);
  if (!draft || !file)
    return (
      <p role="alert">
        Saved document unavailable. Your previous data has been left untouched.
      </p>
    );
  const stale = changed || version !== draft.version;
  const current = file.sections[section],
    group = groupAt[section];
  const custom = section in draft.notes;
  function refresh() {
    if (changed) {
      location.reload();
      return;
    }
    setDraft({ ...draft!, version });
    notify(
      "Calculated figures refreshed. Review any figures in your own text.",
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(file!.text);
      notify("Business case copied");
    } catch {
      manual(true);
    }
  }
  return (
    <div className="case-editor">
      <div className="row case-top">
        <span>
          {failed
            ? "Unable to save changes"
            : stale
              ? "Source data changed"
              : "Saved locally · " + file.label}
        </span>
        <div className="case-actions">
          <button disabled={failed} onClick={refresh}>
            <RefreshCw />
            Refresh metrics
          </button>
          <button disabled={stale} onClick={copy}>
            <Copy />
            Copy text
          </button>
          <button
            className="primary"
            disabled={stale}
            onClick={() => show(!preview)}
          >
            <FileText />
            {preview ? "Edit document" : "Preview & export"}
          </button>
        </div>
      </div>
      {stale && (
        <p className="case-alert" role="alert">
          This draft is out of date.{" "}
          {changed
            ? "Reload the latest saved inputs, then refresh metrics."
            : "Refresh metrics before sharing. Your edits will be kept."}{" "}
          Check numbers in any manually written text.
        </p>
      )}
      {copyState && <p role="status">{copyState}</p>}
      {fallback && (
        <label>
          Copy this text manually
          <textarea
            readOnly
            value={file.text}
            onFocus={(e) => e.currentTarget.select()}
            rows={6}
          />
        </label>
      )}
      {file.gaps.length > 0 && (
        <div className="case-alert">
          Review before sharing · {file.gaps.join(" · ")}
          {!file.r && (
            <a
              className="link"
              href={"#financial-analysis/" + project.id + "/" + scenario.id}
            >
              Complete inputs in Financial Analysis ↗
            </a>
          )}
          {file.gaps.some((g) => g.includes("Scenario details")) && (
            <a
              className="link"
              href={"#scenario-comparison/" + project.id + "/" + scenario.id}
            >
              Review scenario ↗
            </a>
          )}
        </div>
      )}
      {preview && !stale ? (
        <Suspense fallback={<p>Loading PDF preview…</p>}>
          <Preview file={file} />
        </Suspense>
      ) : (
        <div className="case-work">
          <div className="panel contents">
            <h2>Document sections</h2>
            {headings.map((h, i) => (
              <button
                key={h}
                aria-current={i === section ? "step" : undefined}
                onClick={() => select(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {h}
              </button>
            ))}
          </div>
          <section className="panel chapter">
            <div className="row">
              <small>SECTION {section + 1} OF 13</small>
              <span>
                {custom ? "Manually edited" : "Generated from project data"}
              </span>
            </div>
            <h2>{current.title}</h2>
            <label>
              Narrative
              <textarea
                rows={5}
                value={draft.notes[section] ?? file.templates[section]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    notes: { ...draft.notes, [section]: e.target.value },
                  })
                }
              />
            </label>
            {custom && (
              <details>
                <summary>Review generated text</summary>
                <p>{file.templates[section]}</p>
                <button
                  className="link"
                  onClick={() => {
                    const notes = { ...draft.notes };
                    delete notes[section];
                    setDraft({ ...draft, notes });
                  }}
                >
                  Replace my text with this version
                </button>
              </details>
            )}
            {group ? (
              <Entries
                group={group}
                entries={draft[group].map((e) => linkedKpi(e, file.a, file.b))}
                save={(rows) => setDraft({ ...draft, [group]: rows })}
              />
            ) : (
              current.rows.length > 1 && (
                <div className="overflow-x-auto">
                  <table>
                    {
                      <tbody>
                        {current.rows.map((row, i) => (
                          <tr key={i}>
                            {row.map((cell, j) => (
                              <td key={j}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    }
                  </table>
                </div>
              )
            )}
            {current.map && (
              <div className="case-help">
                <strong>
                  {current.map.nodes.length} activities ·{" "}
                  {current.map.edges.length} connections
                </strong>
                <p>
                  Preview the document to inspect this diagram. Edit the source
                  workflow to update the map.
                </p>
              </div>
            )}
            {section === 0 && (
              <div className="case-help">
                <strong>{scenario.name}</strong>
                <p>
                  Templates use saved workflow and financial data. Edit any
                  narrative here. Calculated tables and diagrams follow the
                  source records. Use Preview &amp; export to check the finished
                  pages.
                </p>
              </div>
            )}
            <div className="row chapter-foot">
              <button disabled={!section} onClick={() => select(section - 1)}>
                <ArrowLeft />
                Previous
              </button>
              {section < 12 ? (
                <button className="link" onClick={() => select(section + 1)}>
                  Next section
                  <ArrowRight />
                </button>
              ) : (
                <button
                  disabled={stale}
                  className="link"
                  onClick={() => show(true)}
                >
                  Preview &amp; export
                  <ArrowRight />
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

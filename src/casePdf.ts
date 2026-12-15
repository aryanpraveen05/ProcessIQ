import pdfMake from "pdfmake/build/pdfmake.js";
import fonts from "pdfmake/build/vfs_fonts.js";
import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import type { Workflow } from "./workflow";
import type { CaseFile } from "./caseModel";
import { dollars, number } from "./analysis.ts";

const ink = "#141418",
  purple = "#6332BC",
  muted = "#555564",
  green = "#087A69";
const wrap = (s: string) =>
  s.replace(/ *→ */g, " to ").replace(/\S{15}/gu, "$&\u200b");
const xml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const svg = (w: number, h: number, body: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  w +
  '" height="' +
  h +
  '" font-family="Roboto">' +
  body +
  "</svg>";
const label = (
  x: number,
  y: number,
  s: string,
  size = 12,
  anchor = "start",
  color = ink,
) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  anchor +
  '" fill="' +
  color +
  '" font-size="' +
  size +
  '">' +
  xml(s) +
  "</text>";
function diagram(flow: Workflow): Content[] {
  const nodes = flow.nodes;
  if (!nodes.length) return [{ text: "No mapped activities.", color: muted }];
  const left = Math.min(...nodes.map((n) => n.position.x)),
    top = Math.min(...nodes.map((n) => n.position.y));
  const coords = new Map(
    nodes.map((n, i) => [
      n.id,
      { x: n.position.x - left + 135, y: n.position.y - top + 52, i },
    ]),
  );
  const w = Math.max(...[...coords.values()].map((n) => n.x)) + 135;
  const h = Math.max(...[...coords.values()].map((n) => n.y)) + 52;
  let body =
    '<rect width="' + w + '" height="' + h + '" rx="10" fill="#F8F7FC"/>';
  for (const edge of flow.edges) {
    const a = coords.get(edge.source),
      b = coords.get(edge.target);
    if (!a || !b) continue;
    const mid = (a.y + b.y) / 2,
      end = b.y - 32;
    const path =
      b.y - a.y > 80
        ? "M" + a.x + " " + (a.y + 32) + " V" + mid + " H" + b.x + " V" + end
        : "M" +
          a.x +
          " " +
          (a.y + 32) +
          " v15 H" +
          (b.x + 123) +
          " V" +
          (end - 14) +
          " H" +
          b.x +
          " V" +
          end;
    body +=
      '<path d="' +
      path +
      '" stroke="#796995" stroke-width="2.5" fill="none"/><path d="M' +
      (b.x - 6) +
      " " +
      (end - 10) +
      ' h12 l-6 10 Z" fill="#796995"/>';
    if (edge.label)
      body += label(
        (a.x + b.x) / 2,
        mid - 5,
        String(edge.label).slice(0, 14),
        15,
        "middle",
        purple,
      );
  }
  const fullKey =
    Math.min(492 / w, 258 / h) < 0.43 ||
    flow.edges.some((e) => String(e.label ?? "").length > 14);
  const longNames: string[] = [];
  for (const n of nodes) {
    const { x, y, i } = coords.get(n.id)!;
    const color =
      n.data.kind === "Decision"
        ? "#b26c12"
        : n.data.kind === "Start"
          ? green
          : n.data.kind === "End"
            ? "#af4656"
            : purple;
    const name = n.data.name || "Unnamed";
    const short = Array.from(name).slice(0, 18).join("");
    if (short !== name) longNames.push(i + 1 + ". " + name);
    body +=
      '<rect x="' +
      (x - 116) +
      '" y="' +
      (y - 32) +
      '" width="232" height="64" rx="10" fill="white" stroke="' +
      color +
      '" stroke-width="2"/>';
    body +=
      label(x, y - 8, i + 1 + "  /  " + n.data.kind, 14, "middle", color) +
      label(
        x,
        y + 15,
        short !== name ? short + "…" : name,
        Math.min(17, 205 / (Math.max(1, short.length + 1) * 0.83)),
        "middle",
      );
  }

  const width = Math.min(492, (258 * w) / h);
  const content: Content[] = [
    { svg: svg(w, h, body), width, alignment: "center", margin: [0, 7, 0, 4] },
  ];
  if (!fullKey)
    for (const name of longNames)
      content.push({
        text: wrap(name),
        color: muted,
        fontSize: 9,
        margin: [0, 2, 0, 2],
      });
  if (fullKey)
    content.push(
      table([
        ["Activity", "Next steps"],
        ...nodes.map((n, i) => [
          i + 1 + ". " + n.data.name,
          flow.edges
            .filter((e) => e.source === n.id)
            .map(
              (e) =>
                String(e.label || "") +
                " to " +
                (flow.nodes.findIndex((m) => m.id === e.target) + 1),
            )
            .join(", ") || "—",
        ]),
      ]),
    );
  return content;
}
function table(rows: string[][]): Content {
  const cols = rows[0].length;
  return {
    margin: [0, 6, 0, 5],
    table: {
      headerRows: 1,
      dontBreakRows: rows.every((row) =>
        row.every((cell) => cell.length < 350),
      ),
      widths:
        cols === 2
          ? ["53%", "47%"]
          : cols === 3 && rows[0][0] === "Activity"
            ? ["23%", "27%", "50%"]
            : cols === 3
              ? ["44%", "28%", "28%"]
              : "*",
      body: rows.map((row, i) =>
        row.map((cell, j) => ({
          alignment:
            j > 0 &&
            ["Measure", "Financial assumptions · USD"].includes(rows[0][0])
              ? "right"
              : "left",
          text: wrap(cell.replace(/^Editable suggestion · /, "")),
          bold: i === 0,
          color: i ? ink : "white",
          fillColor: i ? (i % 2 ? "#F1EFF8" : "#FCFBFE") : ink,
          fontSize: 9,
          lineHeight: 1.13,
          margin: [5, 3, 5, 3] as [number, number, number, number],
        })),
      ),
    },
    layout: "noBorders",
  };
}
function charts(f: CaseFile): Content[] {
  const r = f.r;
  if (!r) return [];
  const costs = [r.current, r.proposed + r.annual];
  let chart = label(5, 14, "Modeled annual costs before realization", 11);
  costs.forEach((v, i) => {
    const y = 37 + i * 29;
    chart +=
      label(5, y, i ? "Proposed" : "Current", 9) +
      '<rect x="55" y="' +
      (y - 10) +
      '" width="' +
      (100 * v) / Math.max(1, ...costs) +
      '" height="11" fill="' +
      (i ? purple : "#686876") +
      '"/>' +
      label(235, y, dollars(v), 9, "end");
  });
  chart += label(
    5,
    95,
    (costs[0] >= costs[1]
      ? "Theoretical reduction: "
      : "Theoretical increase: ") + dollars(Math.abs(costs[0] - costs[1])),
    9,
    "start",
    muted,
  );
  chart += label(262, 14, "Projected net impact after realization", 11);
  chart += label(
    262,
    28,
    "Projected net savings per year: " + dollars(r.net),
    9,
    "start",
    muted,
  );
  const y = (v: number) =>
    40 +
    (39 * (Math.max(0, r.impact) - v)) /
      Math.max(1, Math.max(0, r.impact) - Math.min(-r.setup, r.impact));
  chart +=
    '<path d="M270 ' +
    y(0) +
    ' H488" stroke="#AAA3B7"/><path d="M270 ' +
    y(-r.setup) +
    " L487 " +
    y(r.impact) +
    '" stroke="' +
    purple +
    '" stroke-width="2.5"/>';
  if (r.months !== null && r.months <= r.years * 12)
    chart +=
      '<circle cx="' +
      (270 + (217 * r.months) / (12 * r.years)) +
      '" cy="' +
      y(0) +
      '" r="4" fill="' +
      green +
      '"/>';
  chart +=
    label(270, 95, "Start  " + dollars(-r.setup), 8) +
    label(488, 95, "Year " + r.years + "  " + dollars(r.impact), 8, "end");
  return [{ svg: svg(500, 104, chart), width: 493, margin: [0, 12, 0, 6] }];
}
export function definition(f: CaseFile): TDocumentDefinitions {
  const content: Content[] = [
    {
      text: "BUSINESS CASE    /    " + f.label.toUpperCase(),
      color: purple,
      bold: true,
      characterSpacing: 1.2,
      fontSize: 9,
      margin: [0, 12, 0, 12],
    },
    {
      text: wrap(f.title),
      bold: true,
      fontSize: 28,
      lineHeight: 1.12,
      color: ink,
    },
    {
      text: wrap(f.subtitle),
      fontSize: 13,
      color: muted,
      margin: [0, 5, 0, 16],
    },
  ];
  if (f.r)
    content.push(
      table([
        ["Annual net savings", "First-year ROI", "Cumulative impact"],
        [
          dollars(f.r.net),
          f.r.firstROI === null
            ? "Undefined"
            : number(+f.r.firstROI.toFixed(2)) + "%",
          dollars(f.r.impact),
        ],
      ]),
    );
  if (f.gaps.length)
    content.push({
      text: "Review required · " + wrap(f.gaps.join(" • ")),
      color: "#914915",
      margin: [0, 6, 0, 5],
    });
  f.sections.forEach((sec, i) => {
    const start = [4, 6, 8, 9].includes(i);
    content.push({
      text: String(i + 1).padStart(2, "0") + "    " + sec.title,
      fontSize: 15,
      bold: true,
      color: purple,
      margin: [0, start ? 3 : 15, 0, 6],
      pageBreak: start ? "before" : undefined,
      headlineLevel: 1,
    });
    if (i === 9)
      content.push({
        text: "Proposed recommendations, risks, milestones and targets require stakeholder validation.",
        color: purple,
        fontSize: 9.5,
        bold: true,
        margin: [0, 0, 0, 8],
      });
    content.push({
      text: wrap(sec.note.replace(/^Editable suggestion · /, "")),
      margin: [0, 0, 0, 5],
    });
    if (
      i === 3 &&
      f.a.processing !== null &&
      f.a.waiting !== null &&
      f.b.processing !== null &&
      f.b.waiting !== null
    ) {
      let bars = label(0, 13, "Projected changes across mapped activities", 12);
      for (const [j, [name, current, future]] of (
        [
          ["Processing", f.a.processing, f.b.processing],
          ["Waiting", f.a.waiting, f.b.waiting],
        ] as const
      ).entries()) {
        const x = j * 253;
        bars += label(x, 36, name + " · minutes", 10);
        for (const [k, v] of [current, future].entries()) {
          const y = 57 + k * 20;
          bars +=
            label(x, y, k ? "TO-BE" : "AS-IS", 9) +
            '<rect x="' +
            (x + 40) +
            '" y="' +
            (y - 9) +
            '" width="' +
            (v * 115) / Math.max(1, current, future) +
            '" height="10" fill="' +
            (k ? purple : "#686876") +
            '"/>' +
            label(x + 161, y, number(v), 9);
        }
      }
      bars += label(
        0,
        100,
        "Each chart has its own scale. Totals include all branches and do not represent one transaction.",
        9,
        "start",
        muted,
      );
      content.push({
        svg: svg(500, 110, bars),
        margin: [0, 21, 0, 0],
        width: 488,
      });
    }
    if (sec.map) content.push(...diagram(sec.map));
    if (i === 5)
      content.push({
        text:
          "Review limits: " +
          f.rules.waiting +
          " min waiting, " +
          f.rules.processing +
          " min processing, " +
          dollars(f.rules.labor) +
          " labor. Manual tasks and department changes also trigger review.",
        fontSize: 9,
        color: muted,
      });
    if (sec.rows.length > 1) {
      // Long names appear in full under the numbered map. Refer to that key in narrow findings cells.
      const nodes = f.sections[4].map?.nodes ?? [];
      const rows =
        i === 5
          ? sec.rows.map((row) => {
              const name = row[0];
              if (Array.from(name).length <= 30) return row;
              const matches = nodes.flatMap((n, index) =>
                n.data.name.trim() === name ? [index + 1] : [],
              );
              if (matches.length !== 1) return row;
              return [
                "Step " +
                  matches[0] +
                  " · " +
                  Array.from(name).slice(0, 22).join("") +
                  "…",
                ...row.slice(1),
              ];
            })
          : sec.rows;
      content.push(table(rows));
    } else if (sec.rows.length)
      content.push({
        text: i === 5 ? "No items flagged." : "No entries recorded.",
        italics: true,
        color: muted,
      });
    if (i === 7)
      content.push({
        text: "Work counts exclude structural Start and End markers. Unavailable values reflect missing data or branching. Financial estimates use the route assumptions in Section 09.",
        fontSize: 9,
        color: muted,
        margin: [0, 5, 0, 0],
      });
    if (i === 8 && f.r) {
      content.push(...charts(f));
      content.push({
        text: "Proposed costs include recurring expenses and assume full labor savings. Projected annual net savings use realizable labor savings plus other benefits less recurring expenses. ROI divides net impact by upfront cost.",
        fontSize: 9,
        color: muted,
      });
    }
  });
  return {
    pageSize: "A4",
    pageMargins: [48, 63, 48, 58],
    defaultStyle: {
      font: "Roboto",
      fontSize: 10.5,
      lineHeight: 1.25,
      color: ink,
    },
    info: {
      title: "Business case · " + f.title + " · " + f.subtitle,
      author: "ProcessIQ",
    },
    header: {
      margin: [48, 25, 48, 0],
      columns: [
        {
          svg: svg(
            32,
            32,
            '<path fill="#7C3AED" d="M2 7 14 1h8l-12 6v17l-8 5z"/><path fill="#16161D" d="M13 9 25 3l5 3v10l-12 7-5-3 11-6v-4l-11 6z"/><path fill="#7C3AED" d="M13 24l5 3v4l-5-3z"/>',
          ),
          width: 19,
        },
        {
          text: [
            { text: "Process", color: ink },
            { text: "IQ", color: purple },
          ],
          margin: [4, 0, 0, 0],
          bold: true,
          fontSize: 13,
        },
        {
          text: "DECISION BRIEF",
          alignment: "right",
          fontSize: 9,
          color: muted,
        },
      ],
    },
    footer: (n, count) => ({
      margin: [48, 16, 48, 0],
      columns: [
        { text: f.label, color: muted, fontSize: 9 },
        { text: n + "  /  " + count, alignment: "right", fontSize: 9 },
      ],
    }),
    pageBreakBefore: (node, following) =>
      node.headlineLevel === 1 && following.length === 0,
    content,
  };
}
export function createDocument(f: CaseFile) {
  return pdfMake.createPdf(definition(f), undefined, undefined, fonts);
}

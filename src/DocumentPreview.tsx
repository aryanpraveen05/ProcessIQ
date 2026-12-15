import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Download, Printer } from "lucide-react";
import { createDocument } from "./casePdf";
import type { CaseFile } from "./caseModel";
GlobalWorkerOptions.workerSrc = worker;

export default function DocumentPreview({ file }: { file: CaseFile }) {
  const pages = useRef<HTMLDivElement>(null);
  const [url, setURL] = useState("");
  const [message, status] = useState("Preparing the PDF…");
  useEffect(() => {
    let disposed = false,
      href = "";
    let task: ReturnType<typeof getDocument> | undefined;
    const container = pages.current!;
    async function render() {
      const blob = await new Promise<Blob>((resolve) =>
        createDocument(file).getBlob(resolve),
      );
      if (disposed) return;
      href = URL.createObjectURL(blob);
      task = getDocument({
        data: await blob.arrayBuffer(),
      });
      const pdf = await task.promise;
      for (let i = 1; i <= pdf.numPages && !disposed; i++) {
        const page = await pdf.getPage(i);
        if (disposed) return;
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.setAttribute("aria-label", "Page " + i + " of " + pdf.numPages);
        await page.render({
          canvas,
          canvasContext: canvas.getContext("2d")!,
          viewport,
        }).promise;
        if (!disposed) container.appendChild(canvas);
      }
      if (!disposed) {
        status(pdf.numPages + " pages · A4");
        setURL(href);
      }
    }
    render().catch(() => {
      if (!disposed)
        status("Unable to render this document. Check the content and retry.");
    });
    return () => {
      disposed = true;
      container.replaceChildren();
      if (href) URL.revokeObjectURL(href);
      task?.destroy();
    };
  }, [file]);
  return (
    <div className="preview-wrap">
      <div className="row doc-tools">
        <span role="status">{message}</span>
        {url && (
          <div className="flex gap-2">
            <button onClick={() => window.print()}>
              <Printer />
              Print
            </button>
            <a
              className="primary"
              href={url}
              download={
                ("ProcessIQ - " + file.title + " - " + file.subtitle)
                  .replace(/[^a-z0-9 ._-]/gi, "")
                  .slice(0, 135) + ".pdf"
              }
            >
              <Download />
              Export PDF
            </a>
          </div>
        )}
      </div>
      <div className="paper-stack" ref={pages} />
    </div>
  );
}

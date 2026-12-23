import { simulate } from "./pxt-simulator";
import { off, type Output } from "./circuit";
import type { Inputs } from "./runtime";
import { useEffectEvent, useEffect, useRef, useState } from "react";
const origin = "https://makecode.microbit.org";

export default function MakeCode({
  sessionId,
  code,
  active,
  board,
  inputs,
  output,
}: {
  sessionId: string;
  code: string;
  active: boolean;
  board: number;
  inputs: Inputs;
  output: (o: Output) => void;
}) {
  const storage = "mindx-pxt-project-v1" + (sessionId ? "-" + sessionId : "");
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [message, report] = useState("Đang kết nối với MakeCode…");
  const [projectCode, source] = useState<string | null>(null);
  const [paused, pause] = useState(false);
  const read = useEffectEvent(() => inputs);
  const drive = useEffectEvent((o: Output) => output(o));
  useEffect(() => {
    if (!active || !ready || projectCode === null || !board) return;
    let cancel: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      drive(off);
      if (paused) return;
      if (!projectCode.trim()) {
        report("Kéo khối vào chương trình để bắt đầu.");
        return;
      }
      function unsupported(reason: string) {
        report(
          "Bàn 3D chưa hỗ trợ " +
            reason +
            ". Em vẫn có thể thử trong cửa sổ MakeCode.",
        );
      }
      try {
        cancel = simulate(projectCode, read, drive, unsupported);
        report("Đang chạy trực tiếp trên micro:bit #" + board);
      } catch (error) {
        unsupported(
          error instanceof SyntaxError
            ? "cú pháp này"
            : error instanceof Error
              ? error.message
              : "khối này",
        );
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      cancel?.();
    };
  }, [active, board, paused, projectCode, ready]);
  function send(action: string, extra = {}) {
    frame.current?.contentWindow?.postMessage(
      {
        type: "pxteditor",
        action,
        id: "lab-" + action,
        response: true,
        ...extra,
      },
      origin,
    );
  }
  function load(text: string) {
    const project = {
      text: {
        "main.ts": text,
        "main.blocks": "",
        "pxt.json": JSON.stringify({
          name: "MindX Lab",
          dependencies: { core: "*" },
          files: ["main.ts", "main.blocks"],
          preferredEditor: "tsprj",
        }),
      },
    };
    send("importproject", { project });
    report("Đang mở chương trình…");
  }
  const openInitial = useEffectEvent(() => load(code));
  useEffect(() => {
    let existing = false,
      loaded = false;
    let projectId: string | undefined;
    let settled = false;
    let startupTimer: number | undefined;
    function startProgram(text: string) {
      settled = true;
      source(text);
    }
    function receive(event: MessageEvent) {
      if (
        event.origin !== origin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      const d = event.data;
      if (d?.type === "pxteditor" && d.id === "lab-importproject") {
        if (d.success) {
          send("switchblocks");
          report("Đang tạo khối lệnh…");
        } else report("Không mở được chương trình. Hãy tải lại trang.");
      }
      if (d?.type !== "pxthost") return;
      let projects: unknown[] = [];
      if (d.action === "workspacesync") {
        try {
          const saved = JSON.parse(localStorage.getItem(storage) ?? "null");
          if (saved?.header && saved?.text) {
            projects = [saved];
            existing = true;
            projectId = saved.header.id;
            startProgram(saved.text["main.ts"] || "");
          }
        } catch {}
      }
      if (d.response)
        frame.current?.contentWindow?.postMessage(
          { type: "pxthost", id: d.id, success: true, projects },
          origin,
        );
      if (d.action === "workspaceloaded" && !loaded) {
        loaded = true;
        setReady(true);
        if (!existing) openInitial();
        else report("Đã mở bài MakeCode đã lưu.");
      }
      if (
        d.action === "workspacesave" &&
        loaded &&
        typeof d.project?.text?.["main.ts"] === "string"
      ) {
        // PXT saves a blank workspace alongside the import, then rewrites
        // main.ts after switching editors. Start only once conversion settles.
        const { header, text } = d.project;
        if (!header?.id || (projectId && projectId !== header.id)) return;
        if (!projectId && header.name !== "MindX Lab") return;
        projectId = header.id;
        if (settled) source(text["main.ts"]);
        else {
          window.clearTimeout(startupTimer);
          const blocks = header.editor === "blocksprj" && text["main.blocks"];
          startupTimer = window.setTimeout(
            () => startProgram(text["main.ts"]),
            blocks ? 1100 : 8000,
          );
        }
        try {
          localStorage.setItem(storage, JSON.stringify(d.project));
        } catch {
          report("Không lưu được MakeCode trên máy này.");
        }
      }
    }
    window.addEventListener("message", receive);
    return () => {
      window.clearTimeout(startupTimer);
      window.removeEventListener("message", receive);
    };
  }, [storage]);
  return (
    <div className="pxt">
      <div className="rack livecode">
        <span role="status">
          {!board
            ? "Thêm micro:bit vào bàn để chạy."
            : paused
              ? "Đã tạm dừng mô phỏng."
              : message}
        </span>
        <button disabled={!ready} onClick={() => pause(!paused)}>
          {paused ? "Chạy lại" : "Tạm dừng"}
        </button>
        <a href={origin} target="_blank" rel="noreferrer">
          Mở riêng ↗
        </a>
      </div>
      <iframe
        ref={frame}
        title="Microsoft MakeCode"
        src={origin + "/?controller=1&lang=vi#editor"}
      />
      <details>
        <summary>Khối chạy trên bàn 3D</summary>Chương trình cập nhật khi
        MakeCode lưu thay đổi. Dùng khi bắt đầu, lặp mãi, tạm dừng, nút A/B,
        lắc, đọc và ghi chân số, servo, độ mạnh từ trường, nhiệt độ, ánh sáng,
        điều kiện, biến số, LED và một số biểu tượng. Những khối khác dùng trình
        giả lập riêng của MakeCode.
      </details>
    </div>
  );
}

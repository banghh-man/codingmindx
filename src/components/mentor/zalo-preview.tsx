import { Fragment, type RefObject } from "react";

const headings =
  /^[1-5]\.\s+(?:Nội dung buổi học:|Mục tiêu:|Nhận xét chung:|Tài liệu và ôn tập:|Dặn dò:)/;
const commentHeading =
  /^(Tư duy\s*\/\s*Kiến thức|Thái độ học tập|Điểm mạnh của lớp|Điểm cần cải thiện|Lời khuyên|Giải pháp(?: của giáo viên)?|Slide buổi học|Tài liệu ôn lại kiến thức buổi học|Câu hỏi ôn tập cùng con)\s*:?$/i;

function LinkText({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>]+)/g).map((part, index) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: "#0755c8",
          textDecoration: "underline",
          overflowWrap: "anywhere",
        }}
      >
        {part}
      </a>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function ZaloPreview({
  message,
  previewRef,
}: {
  message: string;
  previewRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={previewRef}
      className="zalo-message-preview"
      role="region"
      aria-label="Tin nhắn Zalo xem trước"
      tabIndex={0}
      style={{
        background: "#d8eafd",
        color: "#17324f",
        fontFamily: "Arial, sans-serif",
        fontSize: 15,
        lineHeight: 1.58,
      }}
    >
      {message.split("\n").map((raw, index) => {
        const line = raw.trim();
        if (!line) return <br key={index} />;
        const heading = line.match(headings)?.[0];
        if (heading)
          return (
            <div key={index} className="zalo-message-section">
              <strong className="zalo-message-section-title">{heading}</strong>{" "}
              {heading.startsWith("1.") ? (
                <strong className="zalo-message-highlight">
                  <em>
                    <LinkText text={line.slice(heading.length).trim()} />
                  </em>
                </strong>
              ) : (
                <LinkText text={line.slice(heading.length).trim()} />
              )}
            </div>
          );
        const plain = line.replace(/\*\*/g, "").replace(/^[-•]\s*/, "");
        if (commentHeading.test(plain))
          return (
            <div key={index} className="zalo-message-subheading">
              {plain}
            </div>
          );
        if (index === 0)
          return (
            <div key={index} className="zalo-message-greeting">
              <strong>
                <LinkText text={line} />
              </strong>
            </div>
          );
        if (line.startsWith("Bài học tiếp theo:"))
          return (
            <div key={index} className="zalo-message-line">
              <strong>Bài học tiếp theo:</strong>{" "}
              <LinkText text={line.slice("Bài học tiếp theo:".length).trim()} />
            </div>
          );
        if (/^[-•]\s/.test(line))
          return (
            <div key={index} className="zalo-message-bullet">
              <LinkText text={"- " + line.replace(/^[-•]\s*/, "")} />
            </div>
          );
        return (
          <div
            key={index}
            className={
              index === message.split("\n").length - 1
                ? "zalo-message-closing"
                : "zalo-message-line"
            }
          >
            <LinkText text={line} />
          </div>
        );
      })}
    </div>
  );
}

export async function copyZaloMessage(
  message: string,
  element: HTMLDivElement | null,
) {
  const plainText = message.replace(/\*\*/g, "");
  if (
    element &&
    typeof ClipboardItem !== "undefined" &&
    navigator.clipboard?.write
  ) {
    const clone = element.cloneNode(true) as HTMLDivElement;
    const sourceNodes = element.querySelectorAll<HTMLElement>("*");
    const clonedNodes = clone.querySelectorAll<HTMLElement>("*");
    sourceNodes.forEach((node, index) => {
      const style = getComputedStyle(node);
      for (const property of [
        "color",
        "font-family",
        "font-size",
        "font-weight",
        "font-style",
        "line-height",
        "margin-top",
        "margin-bottom",
        "padding-top",
        "padding-bottom",
        "padding-left",
        "text-indent",
        "border-top",
        "display",
        "grid-template-columns",
        "gap",
        "align-items",
        "overflow-wrap",
      ]) {
        clonedNodes[index].style.setProperty(
          property,
          style.getPropertyValue(property),
        );
      }
    });
    const html =
      '<table border="0" cellpadding="10" cellspacing="0" style="border-collapse:collapse;"><tbody><tr><td bgcolor="#d8eafd" style="background:#d8eafd;color:#17324f;font-family:Arial,sans-serif;font-size:15px;line-height:1.58;white-space:normal;">' +
      clone.innerHTML +
      "</td></tr></tbody></table>";
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plainText], { type: "text/plain" }),
        }),
      ]);
      return "formatted";
    } catch {
      // Clipboard support varies; always retain the full plain-text message.
    }
  }
  await navigator.clipboard.writeText(plainText);
  return "plain";
}

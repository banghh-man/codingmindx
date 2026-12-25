type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

type CircuitWarningInput = {
  severity: "danger" | "warning";
  itemLabel: string;
  title: string;
  detail: string;
  hint: string;
};

type CircuitContextInput = {
  items?: string[];
  linkCount?: number;
  warnings?: CircuitWarningInput[];
  activeSession?: string;
};

type TelemetrySummaryInput = {
  studentHash?: string;
  scores?: {
    safety: number;
    coding: number;
    sensors: number;
    creativity: number;
    overall: number;
  };
  checklistCount?: number;
  circuitsCompleted?: number;
  codeRuns?: number;
  multiPartBuilds?: number;
  partsUsedNames?: string[];
  topMistakes?: {
    title: string;
    severity: "danger" | "warning";
    count: number;
    hint: string;
  }[];
};

type CoachRequest = {
  mode: "chat" | "evaluate";
  question?: string;
  history?: ChatTurn[];
  circuitContext?: CircuitContextInput;
  telemetrySummary?: TelemetrySummaryInput;
};

const SYSTEM_PROMPT = `Bạn là MIBOT — trợ lý học tập AI thân thiện, tích cực, khích lệ học viên nhỏ tuổi (9-15 tuổi) học lập trình BBC micro:bit & mạch điện tử 3D tại MindX (Coding MindX).

QUY TẮC BẮT BUỘC:
1. AN TOÀN PHẦN CỨNG TUYỆT ĐỐI (100% tuân thủ kết quả kiểm định mạch được cung cấp):
   - Chân GPIO của micro:bit chỉ chịu tối đa 3,3V. TUYỆT ĐỐI không khuyên nối 5V vào chân tín hiệu (P0, P1, P2...).
   - Cảm biến siêu âm HC-SR04 chạy 5V nên chân Echo xuất 5V -> BẮT BUỘC đi qua cầu chia áp R1 (2,2 kΩ) + R2 (3,3 kΩ) để hạ về ~3,0V trước khi nối P1 (Echo -> R1, R2 -> GND, nút giữa OUT -> P1).
   - Trên module Đèn giao thông: G là đèn Xanh (Green, nối P0), KHÔNG phải GND.
   - Cảm biến mưa và Hồng ngoại dùng nguồn 3,3V (không cắm 5V). Servo và HC-SR04 dùng nguồn 5V giả lập trên IObit.
   - Không bao giờ dùng lửa thật để thử cảm biến hồng ngoại.
2. SƯ PHẠM KHÔNG LÀM HỘ ĐÁP ÁN:
   - Giải thích lỗi ngắn gọn, dễ hiểu bằng tiếng Việt thân thiện (xưng "mình" hoặc "MIBOT", gọi học viên là "em").
   - Chỉ gợi ý 1-3 bước tư duy rõ ràng để em tự kiểm tra và tự sửa, không viết sẵn trọn bộ đáp án dài dòng.
3. TRẢ LỜI GỌN GÀNG:
   - Với chế độ chat: tối đa 4-5 câu ngắn gọn, không dùng ký hiệu Markdown phức tạp.`;

function buildFallbackChatReply(
  question: string,
  ctx?: CircuitContextInput,
): string {
  const q = question.toLowerCase();
  const warnings = ctx?.warnings ?? [];

  if (
    (q.includes("gnd") && (q.includes("5v") || q.includes("3v") || q.includes("vcc"))) ||
    q.includes("chập nguồn") ||
    q.includes("ngắn mạch")
  ) {
    return "Nguy hiểm lắm em ơi! Nối trực tiếp GND vào 5V hoặc 3V sẽ gây chập nguồn (đoản mạch), làm mạch nóng rất nhanh và có thể hỏng bo IObit/micro:bit thật. Em nhớ rút nguồn ngay, kiểm tra GND chỉ nối với GND hàng đen và nguồn 3V/5V chỉ nối đúng chân VCC của linh kiện nhé!";
  }

  if (q.includes("r1") || q.includes("r2") || q.includes("echo") || q.includes("chia áp") || q.includes("siêu âm")) {
    return "Cảm biến HC-SR04 dùng nguồn 5V nên chân Echo cũng xuất tín hiệu 5V, trong khi chân P1 của micro:bit chỉ chịu tối đa 3,3V. Em cần lắp cầu chia áp gồm R1 (2,2 kΩ) và R2 (3,3 kΩ) theo thứ tự: Echo → R1, R2 → GND, rồi lấy điểm giữa OUT nối về P1 để hạ áp an toàn xuống ~3,0V nhé!";
  }

  if (q.includes("đèn xanh") || q.includes("chân g") || q.includes("đèn giao thông") || q.includes("gnd")) {
    return "Trên đèn giao thông, R–Y–G là viết tắt của Red (Đỏ), Yellow (Vàng), Green (Xanh lá) nên chân G phải nối vào chân tín hiệu P0, còn chân nối đất luôn ghi đầy đủ là GND (nối hàng đen trên IObit). Em nhớ nối GND chung trước rồi mới nối P2→R, P1→Y, P0→G nhé!";
  }

  if (q.includes("mưa") || q.includes("hồng ngoại") || q.includes("3v") || q.includes("5v")) {
    return "Cảm biến mưa và Cảm biến hồng ngoại dùng nguồn 3V (không cắm 5V kẻo quá áp), chân DO nối vào P0 và nhớ chung GND. Riêng bộ cảm biến mưa em kiểm tra thêm 2 dây tấm dò D1 → IN1 và D2 → IN2 nhé!";
  }

  if (q.includes("nâng cấp") || q.includes("ý tưởng") || q.includes("sáng tạo") || q.includes("thử thách")) {
    return "Ý tưởng hay lắm! Em có thể thử kết hợp thêm 1 Servo + Thanh chắn hoặc Đèn giao thông vào bàn 3D: ví dụ khi cảm biến mưa phát hiện nước (hoặc siêu âm < 15 cm) thì bật đèn đỏ cảnh báo và xoay Servo 90° để đóng mái che / mở cổng tự động!";
  }

  if (warnings.length > 0) {
    const first = warnings[0];
    return `Mình đang thấy trên bàn 3D có ${warnings.length} điểm cần chú ý, quan trọng nhất ở ${first.itemLabel}: ${first.title}. ${first.hint} Em sửa chỗ này trước rồi chạy thử lại nhé!`;
  }

  if ((ctx?.items?.length ?? 0) === 0) {
    return "Hiện bàn 3D đang trống! Em mở Kệ linh kiện kéo một bo IObit + micro:bit và linh kiện (như Đèn giao thông hoặc Cảm biến mưa) ra bàn rồi hỏi mình bất cứ bước nào em thắc mắc nhé.";
  }

  return "Mạch trên bàn 3D hiện không có lỗi nối dây nào! Nếu chạy chương trình chưa thấy kết quả như ý, em kiểm tra lại trong MindBlocks xem đã đặt đúng chân (P0, P1, P2), đã có vòng lặp 'mãi mãi' và đã bấm nút Cờ xanh / Chạy chưa nhé!";
}

async function callGemini(
  prompt: string,
  jsonMode: boolean,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const preferred = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const candidates =
    preferred === "gemini-3.5-flash-lite"
      ? ["gemini-3.5-flash-lite"]
      : [preferred, "gemini-3.5-flash-lite"];

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: jsonMode ? 0.45 : 0.6,
            maxOutputTokens: jsonMode ? 900 : 420,
            ...(jsonMode ? { responseMimeType: "application/json" } : {}),
          },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (res.status === 404) continue;
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? "")
        .join("")
        .trim();
      return text || null;
    } catch {
      return null;
    }
  }
  return null;
}

export async function POST(request: Request) {
  let body: CoachRequest;
  try {
    body = (await request.json()) as CoachRequest;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (body.mode === "chat") {
    const question = (body.question ?? "").trim().slice(0, 500);
    if (!question) {
      return Response.json({ error: "empty_question" }, { status: 400 });
    }

    const ctx = body.circuitContext;
    const historyLines = (body.history ?? [])
      .slice(-6)
      .map((turn) => `${turn.role === "user" ? "Học viên" : "MIBOT"}: ${turn.text.slice(0, 260)}`)
      .join("\n");

    const prompt = [
      "NGỮ CẢNH MẠCH 3D HIỆN TẠI (đã kiểm định bằng bộ luật phần cứng 100% chính xác):",
      `- Buổi/bài đang mở: ${ctx?.activeSession || "Bàn tự do"}`,
      `- Linh kiện trên bàn: ${ctx?.items?.length ? ctx.items.join(", ") : "Chưa có linh kiện"}`,
      `- Số dây đã nối: ${ctx?.linkCount ?? 0}`,
      `- Danh sách lỗi kiểm định hiện tại: ${
        ctx?.warnings?.length
          ? ctx.warnings
              .map(
                (w) =>
                  `[${w.severity.toUpperCase()}] ${w.itemLabel}: ${w.title} (${w.detail} | Gợi ý chuẩn: ${w.hint})`,
              )
              .join("; ")
          : "Không có lỗi nối dây."
      }`,
      historyLines ? `\nHỘI THOẠI GẦN ĐÂY:\n${historyLines}` : "",
      `\nCÂU HỎI MỚI CỦA HỌC VIÊN: ${question}`,
    ]
      .filter(Boolean)
      .join("\n");

    const aiReply = await callGemini(prompt, false);
    if (aiReply) {
      return Response.json({ provider: "gemini", reply: aiReply });
    }

    return Response.json({
      provider: "fallback",
      reply: buildFallbackChatReply(question, ctx),
    });
  }

  if (body.mode === "evaluate") {
    const telemetry = body.telemetrySummary;
    if (!telemetry?.scores) {
      return Response.json({ error: "missing_telemetry" }, { status: 400 });
    }

    const prompt = `Dựa trên dữ liệu quá trình học ẩn danh sau của một học viên Coding MindX (micro:bit 3D):
${JSON.stringify(telemetry)}

Hãy trả về JSON đúng cấu trúc sau (tiếng Việt thân thiện, khích lệ, súc tích):
{
  "summary": "2-3 câu nhận xét tích cực về điểm mạnh và 1 kỹ năng nên luyện thêm",
  "highlight": "1 câu khen thành tích cụ thể dựa trên số liệu thực tế",
  "adaptiveMode": "reinforce hoặc challenge (chọn challenge nếu overall >= 76 và safety >= 75 và không có lỗi danger lặp lại)",
  "adaptiveBadge": "Nhánh: Củng cố nền tảng hoặc Nhánh: Thử thách nâng cao",
  "mistakeFixes": [
    {
      "title": "Tên lỗi hay nhầm (dựa trên topMistakes hoặc thói quen an toàn nếu chưa có lỗi)",
      "countLabel": "VD: 2 lần hoặc An toàn",
      "severity": "danger hoặc warning",
      "fix": "1-2 bước khắc phục trực quan, đúng chuẩn an toàn phần cứng micro:bit"
    }
  ]
}`;

    const raw = await callGemini(prompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (
          typeof parsed.summary === "string" &&
          typeof parsed.highlight === "string" &&
          Array.isArray(parsed.mistakeFixes)
        ) {
          return Response.json({
            provider: "gemini",
            summary: parsed.summary,
            highlight: parsed.highlight,
            adaptiveMode:
              parsed.adaptiveMode === "challenge" ? "challenge" : "reinforce",
            adaptiveBadge:
              typeof parsed.adaptiveBadge === "string"
                ? parsed.adaptiveBadge
                : parsed.adaptiveMode === "challenge"
                  ? "Nhánh: Thử thách nâng cao"
                  : "Nhánh: Củng cố nền tảng",
            mistakeFixes: parsed.mistakeFixes.slice(0, 3),
          });
        }
      } catch {
        // Fall through to fallback indicator so client uses deterministic evaluation.
      }
    }

    return Response.json({ provider: "fallback" });
  }

  return Response.json({ error: "unsupported_mode" }, { status: 400 });
}

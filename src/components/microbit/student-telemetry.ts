import { lessonSafetyChecklists, readCheckedSafetyItems } from "./safety-checklists";

const TELEMETRY_KEY = "mindx-student-telemetry-v1";

export type MistakeRecord = {
  key: string;
  title: string;
  severity: "danger" | "warning";
  count: number;
  hint: string;
  lastSeen: number;
};

export type StudentTelemetry = {
  studentHash: string;
  checklistCompleted: string[];
  wireMistakes: Record<string, MistakeRecord>;
  circuitsCompleted: number;
  codeRuns: number;
  partsUsed: number[];
  multiPartBuilds: number;
  aiQuestionsAsked: number;
  updatedAt: number;
};

export type SkillScores = {
  safety: number;
  coding: number;
  sensors: number;
  creativity: number;
  overall: number;
};

export type AdaptiveRecommendation = {
  tag: string;
  title: string;
  desc: string;
  actionLabel: string;
  target: { view?: string; lesson?: string; session?: string };
};

export type MistakeFixItem = {
  title: string;
  countLabel: string;
  severity: "danger" | "warning";
  fix: string;
};

export type CoachEvaluation = {
  provider: "gemini" | "fallback";
  summary: string;
  highlight: string;
  adaptiveMode: "reinforce" | "challenge";
  adaptiveBadge: string;
  recommendations: AdaptiveRecommendation[];
  mistakeFixes: MistakeFixItem[];
};

const PART_NAMES: Record<number, string> = {
  2: "Đèn giao thông",
  3: "Cảm biến mưa",
  4: "Cảm biến hồng ngoại",
  5: "Cảm biến khoảng cách HC-SR04",
  6: "Servo",
  7: "Nam châm",
  8: "Cánh cửa",
  9: "Thanh chắn",
};

function generateStudentHash(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `stu-${rand}`;
}

function defaultTelemetry(): StudentTelemetry {
  return {
    studentHash: generateStudentHash(),
    checklistCompleted: [],
    wireMistakes: {},
    circuitsCompleted: 0,
    codeRuns: 0,
    partsUsed: [],
    multiPartBuilds: 0,
    aiQuestionsAsked: 0,
    updatedAt: Date.now(),
  };
}

function syncChecklistsFromStorage(existing: string[]): string[] {
  const done = new Set(existing);
  for (const [lessonId, config] of Object.entries(lessonSafetyChecklists)) {
    const checked = readCheckedSafetyItems(lessonId);
    if (config.items.length > 0 && checked.length >= config.items.length) {
      done.add(lessonId);
    }
  }
  return [...done];
}

export function readTelemetry(): StudentTelemetry {
  if (typeof window === "undefined") return defaultTelemetry();
  try {
    const raw = window.localStorage.getItem(TELEMETRY_KEY);
    const base = raw ? { ...defaultTelemetry(), ...JSON.parse(raw) } : defaultTelemetry();
    const syncedChecklists = syncChecklistsFromStorage(
      Array.isArray(base.checklistCompleted) ? base.checklistCompleted : [],
    );
    return {
      ...base,
      studentHash:
        typeof base.studentHash === "string" && base.studentHash
          ? base.studentHash
          : generateStudentHash(),
      checklistCompleted: syncedChecklists,
      wireMistakes:
        base.wireMistakes && typeof base.wireMistakes === "object"
          ? base.wireMistakes
          : {},
      partsUsed: Array.isArray(base.partsUsed) ? base.partsUsed : [],
    };
  } catch {
    return defaultTelemetry();
  }
}

function saveTelemetry(data: StudentTelemetry): StudentTelemetry {
  const next = { ...data, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(TELEMETRY_KEY, JSON.stringify(next));
  } catch {
    // Ignore private-mode / quota errors.
  }
  return next;
}

export function recordChecklistCompleted(lessonId: string): void {
  if (typeof window === "undefined") return;
  const current = readTelemetry();
  if (current.checklistCompleted.includes(lessonId)) return;
  saveTelemetry({
    ...current,
    checklistCompleted: [...current.checklistCompleted, lessonId],
  });
}

function normalizeMistakeKey(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("nhầm chân g") || lower.includes("đèn xanh")) {
    return "lamp-g-vs-gnd";
  }
  if (lower.includes("echo") || lower.includes("cầu chia áp") || lower.includes("r2")) {
    return "sonar-divider";
  }
  if (lower.includes("quá áp 5v") || lower.includes("5v")) {
    return "overvoltage-5v";
  }
  if (lower.includes("chập nguồn")) {
    return "short-circuit";
  }
  if (lower.includes("ngược cực")) {
    return "reverse-polarity";
  }
  if (lower.includes("gnd")) {
    return "gnd-wiring";
  }
  if (lower.includes("tấm dò mưa") || lower.includes("d1")) {
    return "rain-probe";
  }
  return title.slice(0, 48);
}

export function recordWireMistake(warning: {
  severity: "danger" | "warning";
  title: string;
  hint: string;
}): void {
  if (typeof window === "undefined") return;
  const current = readTelemetry();
  const key = normalizeMistakeKey(warning.title);
  const prev = current.wireMistakes[key];
  saveTelemetry({
    ...current,
    wireMistakes: {
      ...current.wireMistakes,
      [key]: {
        key,
        title: warning.title,
        severity:
          prev?.severity === "danger" || warning.severity === "danger"
            ? "danger"
            : "warning",
        count: (prev?.count ?? 0) + 1,
        hint: warning.hint,
        lastSeen: Date.now(),
      },
    },
  });
}

export function recordCircuitReady(partKinds: number[]): void {
  if (typeof window === "undefined") return;
  const functional = partKinds.filter((k) => k >= 2 && k <= 9);
  if (functional.length === 0) return;
  const current = readTelemetry();
  const mergedParts = [...new Set([...current.partsUsed, ...functional])];
  const isMulti = functional.filter((k) => k >= 2 && k <= 7).length >= 2;
  saveTelemetry({
    ...current,
    circuitsCompleted: current.circuitsCompleted + 1,
    partsUsed: mergedParts,
    multiPartBuilds: current.multiPartBuilds + (isMulti ? 1 : 0),
  });
}

export function recordCodeRun(): void {
  if (typeof window === "undefined") return;
  const current = readTelemetry();
  saveTelemetry({
    ...current,
    codeRuns: current.codeRuns + 1,
  });
}

export function recordAiQuestion(): void {
  if (typeof window === "undefined") return;
  const current = readTelemetry();
  saveTelemetry({
    ...current,
    aiQuestionsAsked: current.aiQuestionsAsked + 1,
  });
}

export function resetTelemetry(): StudentTelemetry {
  const fresh = defaultTelemetry();
  return saveTelemetry(fresh);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function computeSkillScores(t: StudentTelemetry): SkillScores {
  const mistakes = Object.values(t.wireMistakes);
  const dangerMistakes = mistakes
    .filter((m) => m.severity === "danger")
    .reduce((sum, m) => sum + m.count, 0);
  const minorMistakes = mistakes
    .filter((m) => m.severity === "warning")
    .reduce((sum, m) => sum + m.count, 0);

  const safety = clamp(
    50 +
      Math.min(40, t.checklistCompleted.length * 8) +
      Math.min(20, t.circuitsCompleted * 5) -
      Math.min(28, dangerMistakes * 4) -
      Math.min(12, minorMistakes * 1.5),
    25,
    100,
  );

  const coding = clamp(
    42 +
      Math.min(34, t.codeRuns * 6) +
      Math.min(14, t.circuitsCompleted * 4) +
      Math.min(10, t.aiQuestionsAsked * 2.5),
    28,
    100,
  );

  const sensorKinds = t.partsUsed.filter((k) => k >= 2 && k <= 7);
  const sensors = clamp(
    36 +
      Math.min(54, sensorKinds.length * 10) +
      Math.min(10, t.checklistCompleted.length * 2),
    28,
    100,
  );

  const creativity = clamp(
    38 +
      Math.min(36, t.multiPartBuilds * 12) +
      Math.min(16, t.partsUsed.length * 3) +
      Math.min(10, t.aiQuestionsAsked * 2),
    28,
    100,
  );

  const overall = Math.round((safety + coding + sensors + creativity) / 4);
  return { safety, coding, sensors, creativity, overall };
}

export function getTopMistakes(t: StudentTelemetry, limit = 3): MistakeRecord[] {
  return Object.values(t.wireMistakes)
    .sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === "danger" ? -1 : 1;
      return b.count - a.count;
    })
    .slice(0, limit);
}

export function summarizeTelemetryForAi(t: StudentTelemetry) {
  const scores = computeSkillScores(t);
  const topMistakes = getTopMistakes(t, 4).map((m) => ({
    title: m.title,
    severity: m.severity,
    count: m.count,
    hint: m.hint,
  }));
  return {
    studentHash: t.studentHash,
    scores,
    checklistCount: t.checklistCompleted.length,
    checklistLessons: t.checklistCompleted,
    circuitsCompleted: t.circuitsCompleted,
    codeRuns: t.codeRuns,
    multiPartBuilds: t.multiPartBuilds,
    partsUsedNames: t.partsUsed
      .map((k) => PART_NAMES[k])
      .filter((name): name is string => Boolean(name)),
    topMistakes,
  };
}

export function buildFallbackEvaluation(t: StudentTelemetry): CoachEvaluation {
  const scores = computeSkillScores(t);
  const topMistakes = getTopMistakes(t, 3);
  const hasDangerMistakes = topMistakes.some((m) => m.severity === "danger");
  const isStrong =
    scores.overall >= 76 && scores.safety >= 75 && !hasDangerMistakes;

  const skillPairs = [
    { label: "Lắp mạch & An toàn", score: scores.safety },
    { label: "Tư duy Lập trình", score: scores.coding },
    { label: "Xử lý Cảm biến", score: scores.sensors },
    { label: "Sáng tạo", score: scores.creativity },
  ];
  const strongest = [...skillPairs].sort((a, b) => b.score - a.score)[0];
  const weakest = [...skillPairs].sort((a, b) => a.score - b.score)[0];

  const summary = isStrong
    ? `Tuyệt vời lắm! Em đang làm rất chắc tay ở kỹ năng ${strongest.label} (${strongest.score}/100) và giữ an toàn mạch tốt. MIBOT đã mở sẵn các thử thách nâng cao kết hợp nhiều cảm biến để em chinh phục thêm nhé!`
    : `Em đang có thế mạnh ở ${strongest.label} (${strongest.score}/100) — rất đáng khen! Nếu luyện thêm một chút phần ${weakest.label} (${weakest.score}/100) và rà soát kỹ dây nối trước khi cấp điện, em sẽ tiến bộ cực nhanh đó.`;

  const highlight =
    t.checklistCompleted.length > 0 || t.circuitsCompleted > 0
      ? `Điểm sáng: Em đã hoàn thành Checklist an toàn ${t.checklistCompleted.length}/5 bài, lắp hoàn chỉnh ${t.circuitsCompleted} mạch 3D và chạy thử ${t.codeRuns} lần lập trình.`
      : "Điểm bắt đầu tuyệt vời: Hãy thử lắp mạch đầu tiên trên MicroLAB 3D hoặc hoàn thành Checklist an toàn ở Bài 01–05 để MIBOT ghi nhận tiến bộ của em!";

  const recommendations: AdaptiveRecommendation[] = [];

  if (isStrong) {
    recommendations.push(
      {
        tag: "Thử thách mở khóa",
        title: "Mái che thông minh (Cảm biến mưa + Servo + Đèn cảnh báo)",
        desc: "Kết hợp cảm biến mưa ở P0, Servo đóng mái che ở P2 và đèn đỏ báo mưa trên cùng một bàn MicroLAB 3D.",
        actionLabel: "Mở Xưởng sáng tạo",
        target: { view: "studio" },
      },
      {
        tag: "Dự án nâng cao",
        title: "Cổng bãi đỗ xe tự động (HC-SR04 + Thanh chắn)",
        desc: "Dùng cảm biến siêu âm đo khoảng cách < 15 cm để tự động nâng thanh chắn Servo lên 90°.",
        actionLabel: "Mở Buổi 07",
        target: { view: "studio", session: "07" },
      },
    );
  } else {
    if (topMistakes.some((m) => m.key === "sonar-divider") || !t.checklistCompleted.includes("sieum")) {
      recommendations.push({
        tag: "Củng cố an toàn",
        title: "Ôn lại Bài 05 · Cầu chia áp R1/R2 cho HC-SR04",
        desc: "Kiểm tra lại sơ đồ Echo → R1 (2,2 kΩ), R2 (3,3 kΩ) → GND và hoàn thành 6 mục Checklist an toàn.",
        actionLabel: "Mở Bài 05",
        target: { lesson: "sieum" },
      });
    }
    if (topMistakes.some((m) => m.key === "lamp-g-vs-gnd") || !t.checklistCompleted.includes("den")) {
      recommendations.push({
        tag: "Ôn lại 3 phút",
        title: "Bài 02 · Phân biệt chân G (đèn xanh) & GND",
        desc: "Nắm chắc thứ tự chân GND / R / Y / G để không bao giờ cắm nhầm đèn xanh vào hàng đen GND.",
        actionLabel: "Mở Bài 02",
        target: { lesson: "den" },
      });
    }
    if (recommendations.length < 2) {
      recommendations.push({
        tag: "Thực hành củng cố",
        title: "Luyện tập bài mạch & lập trình 3D tại Bài tập về nhà",
        desc: "Chọn 1 bài mức 'Bài chính' hoặc 'Luyện thêm' cùng MIBOT để tăng điểm Tư duy Lập trình & Xử lý Cảm biến.",
        actionLabel: "Mở Bài tập về nhà",
        target: { view: "homework" },
      });
    }
  }

  const mistakeFixes: MistakeFixItem[] =
    topMistakes.length > 0
      ? topMistakes.map((m) => ({
          title: m.title,
          countLabel: `${m.count} lần`,
          severity: m.severity,
          fix: m.hint,
        }))
      : [
          {
            title: "Chưa ghi nhận lỗi nối dây lặp lại",
            countLabel: "An toàn",
            severity: "warning",
            fix: "Hãy tiếp tục giữ thói quen: luôn cắm dây GND chung trước, đọc đúng chữ in trên mạch thật và kiểm tra điện áp 3V / 5V trước khi chạy.",
          },
        ];

  return {
    provider: "fallback",
    summary,
    highlight,
    adaptiveMode: isStrong ? "challenge" : "reinforce",
    adaptiveBadge: isStrong
      ? "Nhánh: Thử thách nâng cao"
      : "Nhánh: Củng cố nền tảng",
    recommendations: recommendations.slice(0, 2),
    mistakeFixes,
  };
}

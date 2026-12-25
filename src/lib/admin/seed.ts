import { tracks } from "@/app/roadmap/curriculum";
import { homework, taskTypes } from "@/components/microbit/homework";
import type { AdminData, Fields } from "./model";
import { additionalPractice } from "./curriculum-practice";
const entry = (id: string, fields: Fields) => ({ id, version: 1, fields });
const practiceRevision = 1;
export function withAdditionalPractice(data: AdminData): AdminData {
  if ((data.practiceRevision ?? 0) >= practiceRevision) return data;
  const knownIds = new Set(data.exercises.map((item) => item.id));
  const additionalEntries = Object.entries(additionalPractice).flatMap(
    ([session, items]) =>
      items.map(({ id, ...fields }) =>
        entry("si-" + session + "-" + id, { session, ...fields }),
      ),
  );
  return {
    ...data,
    practiceRevision,
    exercises: [
      ...data.exercises,
      ...additionalEntries.filter((item) => !knownIds.has(item.id)),
    ],
  };
}

export function initialData(): AdminData {
  return withAdditionalPractice({
    accounts: [],
    exercises: Object.entries(homework).flatMap(([session, items]) =>
      items.map((item, i) =>
        entry(session + "-" + i, {
          title: item.title,
          session,
          kit: item.kit,
          category: taskTypes[i],
          goal: item.steps[0],
          solution: item.steps[1],
          test: item.steps[2],
        }),
      ),
    ),
    slides: [
      ["board", "micro:bit V2", "hero-ribbon-5x5-soft-v3.png"],
      ["rain", "Cảm biến mưa", "hero-rain-v1.png"],
      ["ultrasonic", "Cảm biến siêu âm", "hero-ultrasonic-v1.png"],
      ["traffic", "Đèn giao thông", "hero-traffic-v1.png"],
      ["infrared", "Cảm biến hồng ngoại", "hero-infrared-v1.png"],
    ].map(([id, title, image], i) =>
      entry(id, { title, image: "/microbit/" + image, order: String(i + 1) }),
    ),
    tracks: tracks.map((t) =>
      entry(t.slug, {
        title: t.name,
        slug: t.slug,
        program: t.title,
        age: t.age,
        tools: t.tools,
        outcome: t.outcome,
        ...Object.fromEntries(
          t.steps.flatMap(([name, body], i) => [
            ["step" + i, name],
            ["body" + i, body],
          ]),
        ),
      }),
    ),
  });
}

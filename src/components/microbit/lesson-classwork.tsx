"use client";

import dynamic from "next/dynamic";

const CreativeWorkshop = dynamic(() => import("../creative-workshop"), {
  ssr: false,
  loading: () => (
    <div className="lab-stage loading" role="status">
      Đang mở bài thực hành…
    </div>
  ),
});

export function LessonClasswork({
  lessonId,
  number,
}: {
  lessonId: string;
  number: string;
}) {
  return (
    <section
      className="lesson-classwork lesson-classwork-interactive"
      aria-label={`Bài tập trên lớp · Bài ${number}`}
    >
      <h1 className="sr-only">Bài tập trên lớp · Bài {number}</h1>
      <CreativeWorkshop
        sessionId={number}
        activityId={lessonId}
        onSession={() => {}}
        embedded
      />
    </section>
  );
}

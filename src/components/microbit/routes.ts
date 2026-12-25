export const courseRoot = "/forstudent/scratch/microbit";
const lessonIds = ["ketnoi", "den", "mua", "hongngoai", "sieum"];
const pages = ["projects", "homework", "studio", "ai-coach"];
export type CourseLocation = {
  view?: string;
  lesson?: string;
  session?: string;
};

export function courseUrl({ view, lesson, session }: CourseLocation = {}) {
  const suffix =
    view && pages.includes(view)
      ? view
      : "lesson" + (lessonIds.indexOf(lesson ?? "") + 1);
  const query =
    suffix === "studio" && session
      ? "?" + new URLSearchParams({ session })
      : "";
  return courseRoot + "/" + suffix + query;
}

export function readSection(section = "lesson0"): CourseLocation | null {
  if (section === "lesson0") return { view: "catalog" };
  if (pages.includes(section)) return { view: section };
  const index = lessonIds.findIndex((_, i) => section === "lesson" + (i + 1));
  return index < 0 ? null : { lesson: lessonIds[index] };
}

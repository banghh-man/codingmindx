import { notFound } from "next/navigation";
import { upcoming } from "@/components/coding-courses";
import { Roadmap } from "@/app/roadmap/roadmap";
export default async function Preview({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course } = await params;
  if (!upcoming.some((c) => c.slug === course)) notFound();
  return <Roadmap course={course} />;
}

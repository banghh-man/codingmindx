import { notFound } from "next/navigation";
import {getTracks} from "@/lib/admin/public-content";
import { Roadmap } from "@/app/roadmap/roadmap";
export default async function Preview({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course } = await params;
  if (!(await getTracks()).some((c) => c.slug === course)) notFound();
  return <Roadmap course={course} />;
}

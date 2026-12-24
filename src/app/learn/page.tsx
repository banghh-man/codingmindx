import { redirect } from "next/navigation";
import {
  courseRoot,
  courseUrl,
  type CourseLocation,
} from "@/components/microbit/routes";
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<CourseLocation>;
}) {
  const params = await searchParams;
  redirect(params.view === "catalog" ? courseRoot : courseUrl(params));
}

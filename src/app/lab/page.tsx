import { redirect } from "next/navigation";
import { courseUrl } from "@/components/microbit/routes";
export default async function Lab({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  redirect(
    courseUrl({ view: "studio", session: (await searchParams).session }),
  );
}

import { redirect } from "next/navigation";
import { courseRoot } from "@/components/microbit/routes";
export default async function Legacy({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { section = [] } = await params;
  const { session } = await searchParams;
  redirect(
    [courseRoot, ...section.map(encodeURIComponent)].join("/") +
      (session ? "?" + new URLSearchParams({ session }) : ""),
  );
}

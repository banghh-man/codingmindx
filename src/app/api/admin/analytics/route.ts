import { currentUser } from "@/lib/auth-session";
import { getAnalyticsReport, parseFilters } from "@/lib/admin/analytics-report";

export async function GET(request: Request) {
  const user = await currentUser();
  if (user?.role !== "admin") return new Response(null, { status: 403 });
  const report = await getAnalyticsReport(
    parseFilters(new URL(request.url).searchParams),
  );
  return Response.json(report, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

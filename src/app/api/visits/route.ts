import { currentUser, sameOrigin } from "@/lib/auth-session";
import { recordActivity, validateActivity } from "@/lib/admin/activity";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 8192) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const user = await currentUser();
  const activity = validateActivity(body, request, user?.id);
  if (!activity) return new Response(null, { status: 400 });
  await recordActivity(activity);
  if (activity.kind === "page")
    return Response.json(
      { country: activity.country },
      { headers: { "Cache-Control": "no-store" } },
    );
  return new Response(null, { status: 204 });
}

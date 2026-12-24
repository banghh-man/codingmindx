function duration(value: string) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value);
  if (!m) return;
  const [, d, h, min, sec] = m.map((v) => Number(v) || 0);
  const hours = d * 24 + h;
  if (!hours && !min && !sec) return;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (hours ? hours + ":" + pad(min) : String(min)) + ":" + pad(sec);
}

export async function GET(request: Request) {
  const key = process.env.YOUTUBE_API_KEY;
  const ids = new URL(request.url).searchParams.get("ids")?.split(",");
  if (!ids || ids.length > 50 || ids.some((id) => !/^[-\w]{11}$/.test(id)))
    return Response.json({}, { status: 400 });
  if (!key) return Response.json({});
  try {
    const query = new URLSearchParams({
      part: "contentDetails",
      id: ids.join(","),
      fields: "items(id,contentDetails/duration)",
    });
    const res = await fetch(
      "https://www.googleapis.com/youtube/v3/videos?" + query,
      {
        headers: { "X-Goog-Api-Key": key },
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!res.ok) return Response.json({});
    const { items } = await res.json();
    const times: Record<string, string> = {};
    for (const item of items) {
      const label = duration(item.contentDetails.duration);
      if (label) times[item.id] = label;
    }
    return Response.json(times);
  } catch {
    return Response.json({});
  }
}

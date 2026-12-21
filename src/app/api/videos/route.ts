type Hit = {
  id: { videoId: string };
  snippet: { title: string; description: string; channelTitle: string };
};
const decode = (s: string) =>
  s
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

export async function GET(request: Request) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return Response.json({ error: "unconfigured" }, { status: 503 });
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "")
    .replace(/[^\p{L}\p{N}\p{M} +]/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
  const pageToken = params.get("page") ?? "";
  if (q.length > 160 || !/^[\w=-]{0,200}$/.test(pageToken))
    return new Response(null, { status: 400 });
  const search = new URLSearchParams({
    part: "snippet",
    type: "video",
    safeSearch: "strict",
    videoEmbeddable: "true",
    relevanceLanguage: "vi",
    maxResults: "24",
    q: "microbit " + q,
  });
  if (pageToken) search.set("pageToken", pageToken);
  try {
    const res = await fetch(
      "https://www.googleapis.com/youtube/v3/search?" + search,
      {
        headers: { "X-Goog-Api-Key": key },
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(9000),
      },
    );
    if (!res.ok)
      return Response.json(
        { error: "youtube" },
        { status: res.status === 403 ? 503 : 502 },
      );
    const data = await res.json();
    const items = (data.items as Hit[])
      .filter(
        ({ id, snippet }) =>
          /^[\w-]{11}$/.test(id.videoId) &&
          /\bmicro[\s:.-]*bit\b/i.test(
            snippet.title + " " + snippet.description,
          ),
      )
      .map(({ id, snippet }) => [
        id.videoId,
        decode(snippet.title),
        decode(snippet.channelTitle),
        "YouTube",
        "micro:bit",
      ]);
    return Response.json({ items, next: data.nextPageToken ?? "" });
  } catch {
    return Response.json({ error: "connection" }, { status: 502 });
  }
}

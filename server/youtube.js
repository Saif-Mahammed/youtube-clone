const HOST = "https://youtube-v31.p.rapidapi.com";
const VIDEO = /^[a-zA-Z0-9_-]{11}$/;
const CHANNEL = /^UC[a-zA-Z0-9_-]{22}$/;
export function buildProviderUrl(resource, params = {}) {
  if (!["search", "videos", "channels"].includes(resource))
    throw new Error("Unsupported resource");
  const url = new URL("/" + resource, HOST);
  url.searchParams.set(
    "part",
    resource === "search" ? "snippet" : "snippet,statistics",
  );
  url.searchParams.set("maxResults", "24");
  if (resource === "search") {
    if (params.channelId) {
      if (!CHANNEL.test(params.channelId)) throw new Error("Invalid channel");
      url.searchParams.set("channelId", params.channelId);
      url.searchParams.set("order", "date");
    } else {
      const query = String(params.q || "").trim();
      if (!query || query.length > 150) throw new Error("Invalid query");
      url.searchParams.set("q", query);
    }
    url.searchParams.set("type", "video");
  } else {
    if (!(resource === "videos" ? VIDEO : CHANNEL).test(params.id || ""))
      throw new Error("Invalid ID");
    url.searchParams.set("id", params.id);
  }
  return url;
}
export async function requestYoutube(resource, params, fetcher = fetch) {
  let url;
  try {
    url = buildProviderUrl(resource, params);
  } catch {
    return { status: 400, body: { error: "This video request is invalid." } };
  }
  const key = process.env.RAPID_API_KEY || process.env.REACT_APP_RAPID_API_KEY;
  if (!key)
    return {
      status: 503,
      body: {
        error: "The video library is unavailable. Please try again later.",
      },
    };
  try {
    const response = await fetcher(url, {
      headers: {
        "X-RapidAPI-Key": key,
        "X-RapidAPI-Host": "youtube-v31.p.rapidapi.com",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Provider unavailable");
    const body = await response.json();
    if (!Array.isArray(body.items))
      throw new Error("Invalid provider response");
    return { status: 200, body: { items: body.items } };
  } catch {
    return {
      status: 502,
      body: {
        error: "The video library could not be reached. Please try again.",
      },
    };
  }
}

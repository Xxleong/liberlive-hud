const MAGIC_API = "https://magic-chords.dev/api/v1";
const MB_API = "https://musicbrainz.org/ws/2";

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((v) => v.trim()).filter(Boolean);
  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  });
  if (allowed.includes(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

function json(data, status, headers) {
  const h = new Headers(headers);
  h.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(data), { status, headers: h });
}

function error(message, status, headers) {
  return json({ error: message }, status, headers);
}

function escapeLucene(value) {
  return value.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g, "\\$1");
}

async function searchRecordings(url) {
  const title = (url.searchParams.get("title") || "").trim();
  const artist = (url.searchParams.get("artist") || "").trim();
  if (!title) return { error: "Enter a song title." };
  const query = `recording:"${escapeLucene(title)}"` + (artist ? ` AND artist:"${escapeLucene(artist)}"` : "");
  const endpoint = new URL(`${MB_API}/recording/`);
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("fmt", "json");
  endpoint.searchParams.set("limit", "12");
  const response = await fetch(endpoint, {
    headers: { "User-Agent": "LiberLiveHUD/0.1.0 (https://github.com/Xxleong/liberlive-hud)" },
  });
  if (!response.ok) throw new Error(`Song catalogue search failed (${response.status}). Please try again later.`);
  const payload = await response.json();
  return {
    source: "MusicBrainz",
    notice: "These are recording metadata matches only; they do not provide audio or grant rights to analyse a recording.",
    results: (payload.recordings || []).map((item) => ({
      id: item.id,
      title: item.title,
      artist: (item["artist-credit"] || []).map((credit) => typeof credit === "string" ? credit : (credit.name || credit.artist?.name || "")).join(""),
      durationMs: item.length || null,
      firstReleaseDate: item["first-release-date"] || null,
      disambiguation: item.disambiguation || "",
      score: item.score ?? null,
    })),
  };
}

async function proxyMagic(request, path, headers) {
  const upstream = await fetch(`${MAGIC_API}${path}`, {
    method: request.method,
    headers: request.headers.get("Content-Type") ? { "Content-Type": request.headers.get("Content-Type") } : {},
    body: request.method === "GET" ? undefined : request.body,
  });
  const body = await upstream.arrayBuffer();
  const outHeaders = new Headers(headers);
  outHeaders.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
  for (const name of ["Retry-After", "X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset"]) {
    const value = upstream.headers.get(name);
    if (value) outHeaders.set(name, value);
  }
  return new Response(body, { status: upstream.status, headers: outHeaders });
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((v) => v.trim()).filter(Boolean);
    if (origin && !allowed.includes(origin)) return error("Origin not allowed.", 403, headers);
    if (!env.APP_ACCESS_TOKEN) return error("Backend access token is not configured.", 503, headers);
    const suppliedToken = request.headers.get("Authorization") || "";
    if (suppliedToken !== "Bearer " + env.APP_ACCESS_TOKEN) return error("Authentication required.", 401, headers);

    const url = new URL(request.url);
    try {
      if (request.method === "GET" && url.pathname === "/api/search") {
        const result = await searchRecordings(url);
        if (result.error) return error(result.error, 400, headers);
        return json(result, 200, headers);
      }

      if (request.method === "POST" && url.pathname === "/api/analyze/audio") {
        const contentType = request.headers.get("Content-Type") || "";
        if (!contentType.toLowerCase().startsWith("multipart/form-data;")) return error("Upload an audio file using multipart form data.", 415, headers);
        const length = Number(request.headers.get("Content-Length") || 0);
        if (length && length > 25 * 1024 * 1024) return error("Audio upload is limited to 25 MB in this prototype.", 413, headers);
        return proxyMagic(request, "/analyze", headers);
      }

      if (request.method === "POST" && url.pathname === "/api/transcribe/audio") {
        const contentType = request.headers.get("Content-Type") || "";
        if (!contentType.toLowerCase().startsWith("multipart/form-data;")) return error("Upload an audio file using multipart form data.", 415, headers);
        const length = Number(request.headers.get("Content-Length") || 0);
        if (length && length > 25 * 1024 * 1024) return error("Audio upload is limited to 25 MB in this prototype.", 413, headers);
        return proxyMagic(request, "/transcribe", headers);
      }

      const jobMatch = url.pathname.match(/^\/api\/jobs\/([A-Za-z0-9_-]+)(\/result)?$/);
      if (request.method === "GET" && jobMatch) {
        const suffix = jobMatch[2] || "";
        return proxyMagic(request, `/jobs/${jobMatch[1]}${suffix}`, headers);
      }

      return error("Not found.", 404, headers);
    } catch (err) {
      return error(err instanceof Error ? err.message : "Unexpected server error.", 502, headers);
    }
  },
};

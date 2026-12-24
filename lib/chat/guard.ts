/** Why a POST is refused before it can touch the rate limiter or the provider. */
export function refusalFor(headers: Headers): "cross-origin" | "content-type" | null {
  if (!isSameOrigin(headers)) return "cross-origin";
  const mediaType = (headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  return mediaType === "application/json" ? null : "content-type";
}

function isSameOrigin(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  if (site !== null) return site === "same-origin";

  const origin = headers.get("origin");
  // Browsers always send Origin on a cross-origin POST, so its absence means a non-browser caller.
  if (origin === null) return true;

  const host = headers.get("host");
  if (host === null) return false;
  try {
    return new URL(origin).host === host.trim().toLowerCase();
  } catch {
    return false;
  }
}

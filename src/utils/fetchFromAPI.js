// Compatibility helper for historical components. Provider credentials stay on the server.
export async function fetchFromAPI(path) {
  const parsed = new URL(path, "https://local.invalid/");
  const params = new URLSearchParams(parsed.search);
  params.set("resource", parsed.pathname.replace(/^\//, ""));
  const response = await fetch("/api/youtube?" + params);
  if (!response.ok) throw new Error("Video library unavailable.");
  return response.json();
}

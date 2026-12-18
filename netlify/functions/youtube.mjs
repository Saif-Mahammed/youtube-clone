import { requestYoutube } from "../../server/youtube.js";
export async function handler(event) {
  if (event.httpMethod !== "GET")
    return {
      statusCode: 405,
      headers: { Allow: "GET" },
      body: JSON.stringify({ error: "Use GET." }),
    };
  const { resource, ...params } = event.queryStringParameters || {};
  const result = await requestYoutube(resource, params);
  return {
    statusCode: result.status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result.body),
  };
}

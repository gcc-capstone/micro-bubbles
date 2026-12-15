// Neon Auth uses the static factory for cached sessions. React Native's
// whatwg-fetch provides response.json() but lacks Response.json().
if (typeof Response.json !== "function") {
  Response.json = (data: unknown, init: ResponseInit = {}) => {
    const body = JSON.stringify(data);
    if (body === undefined) throw new TypeError("Value is not JSON serializable.");

    const headers = new Headers(init.headers);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    return new Response(body, { ...init, headers });
  };
}

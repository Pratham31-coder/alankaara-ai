export const config = { path: "/*" };

export default function maintenance(request) {
  const message = "Alankaara.ai is temporarily unavailable for maintenance. Please try again later.\n";

  return new Response(request.method === "HEAD" ? null : message, {
    status: 503,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "600",
    },
  });
}

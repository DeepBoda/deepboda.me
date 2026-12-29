/* GET /api/geo: the visitor's country from Cloudflare, so the shop can show
   rupees in India and Gumroad dollars everywhere else. Nothing is stored. */
export function onRequestGet({ request }) {
  const country = (request.cf && request.cf.country) || request.headers.get("cf-ipcountry") || "";
  return new Response(JSON.stringify({ country }), {
    headers: { "content-type": "application/json", "cache-control": "private, no-store" },
  });
}

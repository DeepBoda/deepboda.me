// Tell Bing (and other IndexNow engines) which pages changed.
// usage: node scripts/indexnow.mjs            -> every URL in the live sitemap
//        node scripts/indexnow.mjs /writing/x  -> just these paths
const KEY = "9cc632af5b972ff19b9d60b528664c7a";
const HOST = "deepboda.in";
const args = process.argv.slice(2);
let urls = args.map((p) => `https://${HOST}${p.startsWith("/") ? p : "/" + p}`);
if (!urls.length) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(res.status, res.statusText, `${urls.length} urls`);

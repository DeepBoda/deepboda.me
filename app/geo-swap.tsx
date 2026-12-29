/* India sees the rupee checkout, everyone else the dollar one. Both are in
   the HTML and app/geo.css hides one, so nothing jumps after the page loads
   and the dollar version stays if the lookup fails. */
export default function GeoSwap({ india, world }: { india: React.ReactNode; world: React.ReactNode }) {
  return (
    <>
      <span className="geo-usd">{world}</span>
      <span className="geo-inr">{india}</span>
    </>
  );
}

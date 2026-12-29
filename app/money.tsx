import { Price } from "@/app/winter";
import { INR, PAY_INR, rupees } from "@/lib/inr";

/* A price that is dollars everywhere and rupees in India (app/geo.css picks).
   id is the shop item id; team: the team license price instead. */
export default function Money({
  id,
  price,
  className = "shop-price",
  inrClassName,
  pack = false,
  team = false,
}: {
  id: string;
  price: string;
  className?: string;
  inrClassName?: string;
  pack?: boolean;
  team?: boolean;
}) {
  const usd = <Price price={price} className={className} pack={pack} />;
  const inr = PAY_INR ? INR[team ? `${id}-team` : id] : undefined;
  if (!inr) return usd;
  return (
    <>
      <span className="geo-usd">{usd}</span>
      <span className="geo-inr">
        <span className={inrClassName ?? className}>{rupees(inr.inr)}</span>
      </span>
    </>
  );
}

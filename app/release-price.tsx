import GeoSwap from "./geo-swap";
import { PAY_INR, RELEASE, rupees } from "@/lib/inr";

/* The release check price: rupees in India, $49 everywhere else. */
export default function ReleasePrice() {
  return PAY_INR ? <GeoSwap world="$49" india={rupees(RELEASE.inr)} /> : <>$49</>;
}

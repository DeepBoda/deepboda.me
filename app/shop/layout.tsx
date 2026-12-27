import { ShopMusic } from "../winter-music";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ShopMusic />
    </>
  );
}

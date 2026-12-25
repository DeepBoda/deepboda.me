import { ShopMusic } from "../xmas-music";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ShopMusic />
    </>
  );
}

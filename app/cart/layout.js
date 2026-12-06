import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: "Cart & Checkout",
  robots: NOINDEX_ROBOTS,
};

export default function CartLayout({ children }) {
  return children;
}

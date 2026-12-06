import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: "Payment",
  robots: NOINDEX_ROBOTS,
};

export default function PayLayout({ children }) {
  return children;
}

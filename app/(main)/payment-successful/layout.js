import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: "Payment Successful",
  robots: NOINDEX_ROBOTS,
};

export default function PaymentSuccessfulLayout({ children }) {
  return children;
}

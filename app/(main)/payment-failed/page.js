import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: "Payment Failed",
  robots: NOINDEX_ROBOTS,
};

const PaymentFailedPage = () => {
  return (
    <main className="container mx-auto py-8 min-h-[calc(100dvh-80px)] flex items-center justify-center">
      <h1 className="text-5xl sm:text-8xl font-semibold text-center">
        Payment Failed
      </h1>
    </main>
  );
};

export default PaymentFailedPage;

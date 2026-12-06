import { SITE_URL } from "@/lib/seo";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/cart",
          "/cart/",
          "/pay",
          "/pay/",
          "/payment-successful",
          "/payment-failed",
          "/payment-cancelled",
          "/login",
          "/register",
          "/forget-password",
          "/verify-email",
          "/verification-status",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

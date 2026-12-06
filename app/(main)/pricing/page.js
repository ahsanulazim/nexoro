import Plans from "@/components/pricing/Plans";
import JsonLd from "@/components/seo/JsonLd";
import TitleBanner from "@/components/ui/TitleBanner";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { getPlansServer, getServicesServer } from "@/lib/serverApi";

export const metadata = buildPageMetadata({
  title: "Pricing & Packages",
  description:
    "Compare transparent pricing packages for Nexoro Solution's digital marketing, branding, social media, graphic design, and web development services.",
  path: "/pricing",
});

const Pricing = async () => {
  const services = await getServicesServer();
  const defaultSlug = services?.[0]?.slug || "";
  const initialPlans = defaultSlug ? await getPlansServer(defaultSlug) : [];

  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ])}
      />
      <TitleBanner>Pricing</TitleBanner>
      <Plans
        initialServices={services}
        initialSlug={defaultSlug}
        initialPlans={Array.isArray(initialPlans) ? initialPlans : []}
      />
    </main>
  );
};

export default Pricing;

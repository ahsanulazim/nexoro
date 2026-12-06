import JsonLd from "@/components/seo/JsonLd";
import ServicesGrid from "@/components/services/ServicesGrid";
import GradText from "@/components/ui/GradText";
import TitleBanner from "@/components/ui/TitleBanner";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { getServicesServer } from "@/lib/serverApi";

export const metadata = buildPageMetadata({
  title: "Digital Services",
  description:
    "Explore Nexoro Solution's full suite of digital services including social media marketing, paid advertising, branding, graphic design, SEO, and web development.",
  path: "/services",
});

const ServicesPage = async () => {
  const services = await getServicesServer();

  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <TitleBanner>Services</TitleBanner>
      <section className="bg-base-300" id="services">
        <div className="max-w-[1426px] px-5 py-20 mx-auto z-10">
          <div className="max-w-4xl mx-auto mb-10">
            <h2 className="text-center text-3xl sm:text-4xl md:text-5xl font-semibold text-balance">
              Nexoro Solution Offers a Full Suite of{" "}
              <GradText>Digital Services</GradText>
            </h2>
          </div>
          <ServicesGrid initialServices={services} />
        </div>
      </section>
    </main>
  );
};

export default ServicesPage;

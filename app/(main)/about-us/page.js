import CompanyDetails from "@/components/about/CompanyDetails";
import PartnerShip from "@/components/about/PartnerShip";
import JsonLd from "@/components/seo/JsonLd";
import TitleBanner from "@/components/ui/TitleBanner";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { getClientsServer } from "@/lib/serverApi";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Learn about Nexoro Solution — a creative digital marketing, branding, graphic design, and web development agency driving measurable business growth.",
  path: "/about-us",
  image: "/assets/nexoro-team.jpg",
  imageAlt: "Nexoro Solution Creative & Marketing Team",
});

const About = async () => {
  const clients = await getClientsServer();

  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about-us" },
        ])}
      />
      <TitleBanner>About Us</TitleBanner>
      <CompanyDetails />
      <PartnerShip initialClients={clients} />
    </main>
  );
};

export default About;

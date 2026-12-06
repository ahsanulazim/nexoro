import PrivacyContent from "@/components/privacy/PrivacyContent";
import PrivacyNav from "@/components/privacy/PrivacyNav";
import JsonLd from "@/components/seo/JsonLd";
import TitleBanner from "@/components/ui/TitleBanner";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Read the Nexoro Solution Privacy Policy to understand how we collect, use, and safeguard your personal information when you use our website and services.",
  path: "/privacy-policy",
});

const PrivacyPolicy = () => {
  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
      <TitleBanner>Privacy Policy</TitleBanner>
      <section>
        <div className="max-w-[1426px] mx-auto p-5 md:py-10 lg:py-20 grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-10 relative items-start">
          <PrivacyNav />
          <PrivacyContent />
        </div>
      </section>
    </main>
  );
};

export default PrivacyPolicy;

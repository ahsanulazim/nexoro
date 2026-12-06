import JsonLd from "@/components/seo/JsonLd";
import GradText from "@/components/ui/GradText";
import PricingCard from "@/components/ui/PricingCard";
import TitleBanner from "@/components/ui/TitleBanner";
import {
  buildPageMetadata,
  getBreadcrumbSchema,
  getServiceSchema,
  truncateDescription,
} from "@/lib/seo";
import { getPlansServer, getServiceServer } from "@/lib/serverApi";
import { LuHeadset, LuRefreshCw, LuShieldCheck } from "react-icons/lu";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }) {
  const { prices } = await params;
  const service = await getServiceServer(prices);

  if (!service) {
    return {
      title: "Service Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    title: `${service.title} Pricing & Packages`,
    description: truncateDescription(
      service.longDes ||
        service.shortDes ||
        `Explore affordable ${service.title} packages and pricing plans from Nexoro Solution with 24/7 support and a 30-day money-back guarantee.`,
      160,
    ),
    path: `/${service.slug || prices}`,
    image: service.coverImage,
    imageAlt: `${service.title} — Nexoro Solution`,
  });
}

const ServicePricingPage = async ({ params }) => {
  const { prices } = await params;

  const [service, plans] = await Promise.all([
    getServiceServer(prices),
    getPlansServer(prices),
  ]);

  if (!service || !plans) {
    return notFound();
  }

  return (
    <main>
      <JsonLd data={getServiceSchema(service, plans)} />
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/${service.slug || prices}` },
        ])}
      />
      <TitleBanner subtitle="Services">{service.title}</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="mb-10">
          <h2 className="text-3xl lg:text-5xl font-semibold text-center mb-3">
            {service.title} <GradText>Pricing</GradText>
          </h2>
          {service.shortDes && (
            <p className="text-center text-gray-400 max-w-2xl mx-auto mb-4">
              {service.shortDes}
            </p>
          )}
          <ul className="flex justify-center gap-y-2 gap-x-3 max-md:text-sm md:gap-x-8 md:gap-y-5 *:flex *:items-center *:gap-2 flex-wrap">
            <li>
              <LuHeadset aria-hidden="true" />
              24/7 support
            </li>
            <li>
              <LuShieldCheck aria-hidden="true" />
              30-day money-back guarantee
            </li>
            <li>
              <LuRefreshCw aria-hidden="true" />
              Cancel anytime
            </li>
          </ul>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <PricingCard
              key={plan.id}
              title={plan.planName}
              price={plan.price}
              id={plan.id}
              serviceTitle={service.title}
              slug={prices}
              benefits={plan.benefits.map((b) => b.value)}
            />
          ))}
        </div>
      </div>
    </main>
  );
};

export default ServicePricingPage;

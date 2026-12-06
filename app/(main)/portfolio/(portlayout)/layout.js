import { Suspense } from "react";
import PortfolioCategory from "@/components/portfolio/PortfolioCategory";
import JsonLd from "@/components/seo/JsonLd";
import GradText from "@/components/ui/GradText";
import TitleBanner from "@/components/ui/TitleBanner";
import { getBreadcrumbSchema } from "@/lib/seo";
import { getPortfolioCategoriesServer } from "@/lib/serverApi";

const PortfolioListLayout = async ({ children }) => {
  const initialCategories = await getPortfolioCategoriesServer();

  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Portfolio", path: "/portfolio" },
        ])}
      />
      <TitleBanner>Portfolio</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="mb-8 sm:mb-10 flex flex-col gap-3 items-center text-center">
          <h2 className="text-3xl lg:text-5xl font-semibold">
            Nexoro Solution <GradText>Portfolio</GradText>
          </h2>
          <p className="text-base-content/75 max-w-2xl">
            Explore our featured branding, digital marketing, creative design,
            and web development projects crafted to drive measurable growth.
          </p>
        </div>

        {/* Mobile / Tablet quick category pills */}
        <div className="lg:hidden mb-6">
          <Suspense fallback={null}>
            <PortfolioCategory
              initialCategories={initialCategories}
              variant="pills"
            />
          </Suspense>
        </div>

        <section aria-label="Portfolio showcase">
          <div className="grid lg:grid-cols-4 gap-6 items-start">
            <Suspense fallback={null}>
              <PortfolioCategory
                initialCategories={initialCategories}
                className="col-span-1 w-full sticky top-28 max-lg:hidden"
              />
            </Suspense>
            <div className="lg:col-span-3 w-full">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default PortfolioListLayout;

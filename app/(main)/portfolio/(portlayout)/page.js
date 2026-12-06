import { Suspense } from "react";
import AllPortfolios from "@/components/portfolio/AllPortfolios";
import PortfolioSkeleton from "@/components/portfolio/PortfolioSkeleton";
import { buildPageMetadata } from "@/lib/seo";
import {
  getPortfolioCategoriesServer,
  getPortfoliosServer,
} from "@/lib/serverApi";

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const rawPage = Number(params?.page);
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const category =
    typeof params?.category === "string" ? params.category.trim() : "";
  const search = typeof params?.search === "string" ? params.search.trim() : "";

  let categoryTitle = "";
  if (category) {
    const categoriesData = await getPortfolioCategoriesServer();
    const matched = (categoriesData?.allServices || []).find(
      (cat) => cat._id === category,
    );
    categoryTitle = matched?.serviceTitle || "";
  }

  const baseTitle = categoryTitle
    ? `${categoryTitle} Portfolio`
    : "Portfolio & Case Studies";
  const title = page > 1 ? `${baseTitle} — Page ${page}` : baseTitle;

  const urlParams = new URLSearchParams();
  if (category) urlParams.set("category", category);
  if (page > 1 && !search) urlParams.set("page", String(page));
  const queryString = urlParams.toString();
  const canonicalPath = queryString ? `/portfolio?${queryString}` : "/portfolio";

  return buildPageMetadata({
    title,
    description: categoryTitle
      ? `Explore Nexoro Solution's ${categoryTitle} portfolio projects and case studies.`
      : "Explore Nexoro Solution's portfolio of digital marketing campaigns, branding, graphic design, social media creatives, and web development projects.",
    path: canonicalPath,
    noIndex: Boolean(search),
  });
}

const PortfolioFallback = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
    {Array.from({ length: 6 }).map((_, index) => (
      <PortfolioSkeleton key={index} />
    ))}
  </div>
);

const PortfolioPage = async ({ searchParams }) => {
  const params = await searchParams;
  const rawPage = Number(params?.page);
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const category =
    typeof params?.category === "string" ? params.category.trim() : "";
  const search = typeof params?.search === "string" ? params.search.trim() : "";

  const [initialData, initialCategories] = await Promise.all([
    getPortfoliosServer({ page, category, search, limit: 12 }),
    getPortfolioCategoriesServer(),
  ]);

  return (
    <Suspense fallback={<PortfolioFallback />}>
      <AllPortfolios
        initialData={initialData}
        initialPage={page}
        initialCategory={category}
        initialSearch={search}
        initialCategories={initialCategories}
      />
    </Suspense>
  );
};

export default PortfolioPage;

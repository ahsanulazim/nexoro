import { Suspense } from "react";
import AllBlogs from "@/components/blog/AllBlogs";
import AllBlogSkeleton from "@/components/blog/AllBlogSkeleton";
import JsonLd from "@/components/seo/JsonLd";
import GradText from "@/components/ui/GradText";
import TitleBanner from "@/components/ui/TitleBanner";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { getBlogsServer, getCategoriesServer } from "@/lib/serverApi";

export async function generateMetadata({ searchParams }) {
  const params = (await searchParams) || {};
  const rawPage = Number(params?.page);
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const search = typeof params?.search === "string" ? params.search.trim() : "";

  return buildPageMetadata({
    title: page > 1 ? `Articles — Page ${page}` : "Articles & Insights",
    description:
      "Read expert articles on digital marketing, SEO, branding, social media growth, graphic design, and web development from the Nexoro Solution team.",
    path: page > 1 ? `/articles?page=${page}` : "/articles",
    noIndex: Boolean(search),
  });
}

const ArticlesFallback = () => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
    {Array.from({ length: 8 }).map((_, i) => (
      <AllBlogSkeleton key={i} />
    ))}
  </div>
);

const Articles = async ({ searchParams }) => {
  const params = (await searchParams) || {};
  const rawPage = Number(params?.page);
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const search = typeof params?.search === "string" ? params.search : "";
  const category = typeof params?.category === "string" ? params.category : "";

  const [initialData, initialCategories] = await Promise.all([
    getBlogsServer({ page, limit: 8, search, category }),
    getCategoriesServer(),
  ]);

  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
        ])}
      />
      <TitleBanner>Articles</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-16">
        <div className="mb-10 text-center space-y-2">
          <h2 className="text-3xl lg:text-5xl font-semibold">
            Nexoro Solution <GradText>Articles</GradText>
          </h2>
          <p className="text-base-content/75 max-w-2xl mx-auto">
            Read the latest tech and digital marketing articles by industry
            experts.
          </p>
        </div>
        <section aria-label="Blog articles">
          <Suspense fallback={<ArticlesFallback />}>
            <AllBlogs
              initialData={initialData}
              initialCategories={initialCategories}
              initialParams={{ page, search, category }}
            />
          </Suspense>
        </section>
      </div>
    </main>
  );
};

export default Articles;

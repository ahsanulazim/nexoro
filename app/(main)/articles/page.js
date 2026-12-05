import { Suspense } from "react";
import AllBlogs from "@/components/blog/AllBlogs";
import AllBlogSkeleton from "@/components/blog/AllBlogSkeleton";
import GradText from "@/components/ui/GradText";
import TitleBanner from "@/components/ui/TitleBanner";

const ArticlesFallback = () => (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
    {Array.from({ length: 8 }).map((_, i) => (
      <AllBlogSkeleton key={i} />
    ))}
  </div>
);

const Articles = () => {
  return (
    <main>
      <TitleBanner>Articles</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="mb-10">
          <h2 className="text-3xl lg:text-5xl font-semibold text-center mb-3">
            Nexoro Solutions <GradText>Articles</GradText>
          </h2>
          <p className="text-center">
            Read the latest tech articles by the industry experts!
          </p>
        </div>
        <section>
          <Suspense fallback={<ArticlesFallback />}>
            <AllBlogs />
          </Suspense>
        </section>
      </div>
    </main>
  );
};

export default Articles;

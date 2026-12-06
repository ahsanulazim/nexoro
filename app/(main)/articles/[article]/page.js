import Link from "next/link";
import { notFound } from "next/navigation";
import parse from "html-react-parser";
import DOMPurify from "isomorphic-dompurify";
import {
  LuArrowLeft,
  LuCalendar,
  LuClock,
  LuRefreshCw,
  LuUser,
} from "react-icons/lu";
import TitleBanner from "@/components/ui/TitleBanner";
import JsonLd from "@/components/seo/JsonLd";
import LatestBlogs from "@/components/blog/LatestBlogs";
import ReadingProgress from "@/components/blog/ReadingProgress";
import ArticleShareBar from "@/components/blog/ArticleShareBar";
import ArticleCoverImage from "@/components/blog/ArticleCoverImage";
import {
  buildPageMetadata,
  getBlogPostingSchema,
  getBreadcrumbSchema,
  truncateDescription,
} from "@/lib/seo";
import {
  getBlogBySlugResultServer,
  getBlogBySlugServer,
  getLatestBlogsServer,
} from "@/lib/serverApi";
import {
  decodeRouteParam,
  estimateReadingTime,
  formatArticleDate,
} from "@/lib/articleUtils";

const sanitizeArticleHtml = (rawHtml = "") => {
  const normalized = (rawHtml || "").replace(/\u00A0/g, " ");
  const clean = DOMPurify.sanitize(normalized, {
    ADD_ATTR: ["target", "data-list"],
  });
  return clean.replace(
    /<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi,
    (match, attrs) =>
      /\brel=/i.test(attrs)
        ? match
        : `<a${attrs} rel="noopener noreferrer">`,
  );
};

const toValidIso = (dateInput) => {
  if (!dateInput) return undefined;
  const d = new Date(dateInput);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

export async function generateMetadata({ params }) {
  const { article } = await params;
  const decodedSlug = decodeRouteParam(article);
  const blogData = await getBlogBySlugServer(decodedSlug);

  if (!blogData) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const description = truncateDescription(
    blogData.description || blogData.content,
    160,
  );
  const categoryName =
    typeof blogData.category === "string"
      ? blogData.category
      : blogData.category?.category;

  const modifiedRaw = blogData.updatedOn || blogData.updatedAt;

  return buildPageMetadata({
    title: blogData.title,
    description,
    path: `/articles/${blogData.slug || decodedSlug}`,
    image: blogData.image,
    imageAlt: blogData.title,
    type: "article",
    openGraph: {
      publishedTime: toValidIso(blogData.added),
      modifiedTime: toValidIso(modifiedRaw),
      authors: [blogData.author || "Nexoro Solution Team"],
      section: categoryName || "Digital Marketing",
    },
  });
}

const ArticlePage = async ({ params }) => {
  const { article } = await params;
  const decodedSlug = decodeRouteParam(article);

  const [blogResult, latestBlogs] = await Promise.all([
    getBlogBySlugResultServer(decodedSlug),
    getLatestBlogsServer(decodedSlug),
  ]);

  const blogData = blogResult?.data;

  if (!blogData) {
    notFound();
  }

  const safeContent = sanitizeArticleHtml(blogData.content);
  const readingMinutes = estimateReadingTime(blogData.content);

  const categoryName =
    typeof blogData.category === "string"
      ? blogData.category
      : blogData.category?.category || "Uncategorized";

  const categoryHref = blogData.categoryId
    ? `/articles?category=${encodeURIComponent(String(blogData.categoryId))}`
    : "/articles";

  const publishedIso = toValidIso(blogData.added);
  const publishedDate = formatArticleDate(blogData.added);

  const modifiedRaw = blogData.updatedOn || blogData.updatedAt;
  const updatedIso = toValidIso(modifiedRaw);
  const updatedDate = modifiedRaw ? formatArticleDate(modifiedRaw) : null;
  const showUpdated =
    Boolean(updatedDate) && updatedDate !== "—" && updatedDate !== publishedDate;

  return (
    <main>
      <ReadingProgress />
      <JsonLd data={getBlogPostingSchema(blogData)} />
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          {
            name: blogData.title,
            path: `/articles/${blogData.slug || decodedSlug}`,
          },
        ])}
      />

      <TitleBanner
        headingAs="p"
        subtitle="Articles"
        subtitleHref="/articles"
        breadcrumbLabel={blogData.title}
      >
        {categoryName}
      </TitleBanner>

      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-16">
        <div className="grid lg:grid-cols-4 gap-6 lg:gap-8 items-start">
          <article className="lg:col-span-3 bg-base-300 border border-base-content/10 rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-8 lg:p-10">
              {/* Category + Reading Time */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <Link
                  href={categoryHref}
                  className="badge badge-success badge-md font-medium hover:opacity-85 transition-opacity"
                >
                  {categoryName}
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-base-content/65">
                  <LuClock className="size-3.5" aria-hidden="true" />
                  {readingMinutes} min read
                </span>
              </div>

              {/* Single semantic H1 for the article */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mb-4">
                {blogData.title}
              </h1>

              {/* Author & Dates Metadata */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-base-content/70">
                <span className="inline-flex items-center gap-1.5 font-medium text-base-content/90">
                  <LuUser
                    className="size-4 text-main-light"
                    aria-hidden="true"
                  />
                  {blogData.author || "Nexoro Solution Team"}
                </span>

                {publishedIso && (
                  <span className="inline-flex items-center gap-1.5">
                    <LuCalendar
                      className="size-4 opacity-70"
                      aria-hidden="true"
                    />
                    <time dateTime={publishedIso}>{publishedDate}</time>
                  </span>
                )}

                {showUpdated && updatedIso && (
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm opacity-75">
                    <LuRefreshCw className="size-3.5" aria-hidden="true" />
                    Updated <time dateTime={updatedIso}>{updatedDate}</time>
                  </span>
                )}
              </div>

              <div className="divider my-6" />

              {/* Featured Cover Image */}
              {blogData.image && (
                <ArticleCoverImage src={blogData.image} alt={blogData.title} />
              )}

              {/* Conditional Summary Callout */}
              {blogData.description?.trim() && (
                <div className="p-5 sm:p-6 bg-base-100/80 border border-base-content/10 border-l-4 border-l-main rounded-xl mb-8">
                  <p className="text-xs uppercase tracking-wider font-semibold text-main-light mb-1.5">
                    Summary
                  </p>
                  <p className="text-sm sm:text-base text-base-content/85 leading-relaxed">
                    {blogData.description}
                  </p>
                </div>
              )}

              {/* Article Rich Content */}
              <div className="blog-content">{parse(safeContent)}</div>

              <div className="divider my-8" />

              {/* Footer Share & Navigation */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <ArticleShareBar title={blogData.title} />
                <Link
                  href="/articles"
                  className="btn btn-sm btn-outline border-base-content/20 hover:border-main hover:bg-main hover:text-white gap-1.5"
                >
                  <LuArrowLeft className="size-4" aria-hidden="true" />
                  Back to All Articles
                </Link>
              </div>
            </div>
          </article>

          <aside
            aria-label="Latest articles"
            className="lg:col-span-1 lg:sticky lg:top-24"
          >
            <LatestBlogs
              initialBlogs={latestBlogs}
              currentSlug={blogData.slug}
            />
          </aside>
        </div>
      </div>
    </main>
  );
};

export default ArticlePage;

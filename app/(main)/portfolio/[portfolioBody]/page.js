import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import TitleBanner from "@/components/ui/TitleBanner";
import PublicPortfolioCard from "@/components/portfolio/PublicPortfolioCard";
import parse from "html-react-parser";
import DOMPurify from "isomorphic-dompurify";
import { notFound } from "next/navigation";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCalendar,
  LuLayers,
  LuSparkles,
  LuUser,
} from "react-icons/lu";
import { formatArticleDate } from "@/lib/articleUtils";
import {
  buildPageMetadata,
  getBreadcrumbSchema,
  getCreativeWorkSchema,
  truncateDescription,
} from "@/lib/seo";
import {
  getPortfolioBySlugResultServer,
  getPortfolioBySlugServer,
  getRelatedPortfoliosServer,
} from "@/lib/serverApi";

export async function generateMetadata({ params }) {
  const { portfolioBody } = await params;
  const portfolioData = await getPortfolioBySlugServer(portfolioBody);

  if (!portfolioData) {
    return {
      title: "Portfolio Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    title: portfolioData.title,
    description: truncateDescription(
      portfolioData.description || portfolioData.content,
      160,
    ),
    path: `/portfolio/${encodeURIComponent(portfolioData.slug || portfolioBody)}`,
    image: portfolioData.image,
    imageAlt: portfolioData.title,
  });
}

const PortfolioDetailPage = async ({ params }) => {
  const { portfolioBody } = await params;
  const { status, data: portfolioData } =
    await getPortfolioBySlugResultServer(portfolioBody);

  if (status === 404 || !portfolioData) {
    notFound();
  }

  const serviceIdString = portfolioData.serviceId
    ? String(portfolioData.serviceId)
    : "";

  const relatedPortfolios = await getRelatedPortfoliosServer({
    category: serviceIdString,
    exclude: portfolioData.slug || portfolioBody,
    limit: 3,
  });

  const safeContent = DOMPurify.sanitize(
    (portfolioData.content || "").replace(/&nbsp;|\u00A0/g, " "),
  );

  const publishedDate = portfolioData.added
    ? new Date(portfolioData.added)
    : null;
  const publishedIso =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toISOString()
      : undefined;

  const serviceName =
    typeof portfolioData.service === "string"
      ? portfolioData.service
      : portfolioData.service?.title || "";

  const subServiceName =
    typeof portfolioData.subService === "string"
      ? portfolioData.subService
      : portfolioData.subService?.subService || "";

  const serviceSlug = portfolioData.serviceSlug || "";

  return (
    <main>
      <JsonLd data={getCreativeWorkSchema(portfolioData)} />
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Portfolio", path: "/portfolio" },
          {
            name: portfolioData.title,
            path: `/portfolio/${encodeURIComponent(portfolioData.slug || portfolioBody)}`,
          },
        ])}
      />
      <TitleBanner
        subtitle="Portfolio"
        subtitleHref="/portfolio"
        headingAs="p"
      >
        {portfolioData.title}
      </TitleBanner>

      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-16 space-y-12">
        <div>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-sm font-medium text-base-content/75 hover:text-main-light transition-colors"
          >
            <LuArrowLeft className="size-4" aria-hidden="true" />
            Back to All Portfolio Projects
          </Link>
        </div>

        <article className="bg-base-300 border border-base-content/10 rounded-2xl overflow-hidden">
          {portfolioData.image && (
            <div className="relative w-full aspect-video bg-base-200 overflow-hidden">
              <Image
                src={portfolioData.image}
                alt={portfolioData.title}
                fill
                preload
                sizes="(max-width: 1426px) 100vw, 1426px"
                className="object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 lg:p-12 max-w-5xl mx-auto">
            {/* Project Meta Badges */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              {serviceName &&
                (serviceIdString ? (
                  <Link
                    href={`/portfolio?category=${encodeURIComponent(serviceIdString)}`}
                    className="badge bg-main text-white border-none hover:bg-main-dark transition-colors py-3 px-3 font-medium"
                  >
                    {serviceName}
                  </Link>
                ) : (
                  <span className="badge bg-main text-white border-none py-3 px-3 font-medium">
                    {serviceName}
                  </span>
                ))}

              {subServiceName && (
                <span className="badge badge-outline border-main/40 text-main-light gap-1.5 py-3 px-3">
                  <LuLayers className="size-3.5" aria-hidden="true" />
                  {subServiceName}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-semibold leading-tight mb-4">
              {portfolioData.title}
            </h1>

            {/* Date & Author Row */}
            {(publishedIso || portfolioData.author) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-base-content/65 mb-6">
                {publishedIso && (
                  <span className="inline-flex items-center gap-1.5">
                    <LuCalendar className="size-4 shrink-0" aria-hidden="true" />
                    <time dateTime={publishedIso}>
                      {formatArticleDate(portfolioData.added)}
                    </time>
                  </span>
                )}
                {portfolioData.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <LuUser className="size-4 shrink-0" aria-hidden="true" />
                    <span>By {portfolioData.author}</span>
                  </span>
                )}
              </div>
            )}

            {portfolioData.description && (
              <p className="p-5 sm:p-6 bg-base-100/70 border border-base-content/10 rounded-xl text-base sm:text-lg text-base-content/85 leading-relaxed mb-6">
                {portfolioData.description}
              </p>
            )}

            <div className="divider my-6" />

            <div className="blog-content">{parse(safeContent)}</div>
          </div>
        </article>

        {/* Conversion CTA Banner */}
        <section
          aria-label="Start a project"
          className="bg-base-300 border border-main/30 rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-main-light">
              <LuSparkles className="size-3.5" aria-hidden="true" />
              Ready to build something impactful?
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold">
              Want similar results for your brand?
            </h2>
            <p className="text-base-content/75">
              Talk to our creative and strategy team to craft a tailored
              solution for your business goals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/#contact"
              className="btn btn-primary btn-nexoro-primary rounded-full px-6"
            >
              Start a Project
              <LuArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={serviceSlug ? `/${encodeURIComponent(serviceSlug)}` : "/services"}
              className="btn btn-outline border-base-content/20 hover:border-main hover:bg-main hover:text-white rounded-full px-6"
            >
              {serviceSlug && serviceName
                ? `Explore ${serviceName}`
                : "Explore Services"}
            </Link>
          </div>
        </section>

        {/* Related Projects */}
        {relatedPortfolios.length > 0 && (
          <section aria-label="Related portfolio projects" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl font-semibold">
                More Projects You May Like
              </h2>
              <Link
                href={
                  serviceIdString
                    ? `/portfolio?category=${encodeURIComponent(serviceIdString)}`
                    : "/portfolio"
                }
                className="inline-flex items-center gap-1.5 text-sm font-medium text-main-light hover:text-main transition-colors"
              >
                View All Projects
                <LuArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPortfolios.map((item) => (
                <PublicPortfolioCard key={item._id} portfolio={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default PortfolioDetailPage;

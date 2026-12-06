"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCalendar, LuLayers } from "react-icons/lu";
import { FALLBACK_ARTICLE_IMAGE, formatArticleDate } from "@/lib/articleUtils";

const isOptimizedHost = (url = "") =>
  url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

const PublicPortfolioCard = ({ portfolio }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const serviceTitle =
    typeof portfolio?.service === "string"
      ? portfolio.service
      : portfolio?.service?.title || "Portfolio";

  const subServiceTitle =
    typeof portfolio?.subService === "string"
      ? portfolio.subService
      : portfolio?.subService?.subService || "";

  const imageSrc =
    !imgFailed && portfolio?.image ? portfolio.image : FALLBACK_ARTICLE_IMAGE;

  const portfolioHref = `/portfolio/${encodeURIComponent(portfolio?.slug || "")}`;

  const publishedDate = portfolio?.added ? new Date(portfolio.added) : null;
  const publishedIso =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toISOString()
      : null;

  return (
    <article className="group card bg-base-300 border border-base-content/10 hover:border-main/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden h-full flex flex-col">
      <Link href={portfolioHref} className="w-full block overflow-hidden">
        <figure className="relative aspect-video w-full bg-base-200 overflow-hidden">
          <span className="badge badge-sm bg-main text-white border-none absolute top-2.5 right-2.5 z-10 max-w-[70%] truncate shadow-sm font-medium">
            {serviceTitle}
          </span>
          <Image
            fill
            unoptimized={!isOptimizedHost(imageSrc)}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            src={imageSrc}
            alt={portfolio?.title || "Portfolio project thumbnail"}
            onError={() => setImgFailed(true)}
          />
        </figure>
      </Link>

      <div className="card-body p-5 flex flex-col justify-between gap-3 flex-1">
        <div className="space-y-2.5">
          <Link
            href={portfolioHref}
            className="block group-hover:text-main-light transition-colors"
          >
            <h3 className="card-title text-lg leading-snug line-clamp-2">
              {portfolio?.title}
            </h3>
          </Link>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-base-content/60">
            {publishedIso && (
              <span className="inline-flex items-center gap-1">
                <LuCalendar className="size-3.5 shrink-0" aria-hidden="true" />
                <time dateTime={publishedIso}>
                  {formatArticleDate(portfolio.added)}
                </time>
              </span>
            )}
            {publishedIso && subServiceTitle && <span aria-hidden="true">•</span>}
            {subServiceTitle && (
              <span className="inline-flex items-center gap-1 text-base-content/80 font-medium truncate max-w-44">
                <LuLayers
                  className="size-3.5 shrink-0 opacity-70"
                  aria-hidden="true"
                />
                {subServiceTitle}
              </span>
            )}
          </div>

          {portfolio?.description && (
            <Link href={portfolioHref} className="block">
              <p className="line-clamp-2 text-sm text-base-content/75 leading-relaxed">
                {portfolio.description}
              </p>
            </Link>
          )}
        </div>

        <div className="pt-3 border-t border-base-content/10">
          <Link
            href={portfolioHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-main-light group-hover:text-main transition-colors"
          >
            View Case Study
            <LuArrowRight
              className="size-4 group-hover:translate-x-1 transition-transform"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PublicPortfolioCard;

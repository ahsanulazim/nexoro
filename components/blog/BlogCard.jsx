"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCalendar, LuUser } from "react-icons/lu";
import { FALLBACK_ARTICLE_IMAGE, formatArticleDate } from "@/lib/articleUtils";

const isOptimizedHost = (url = "") =>
  url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

const BlogCard = ({ blog }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const categoryName = blog.category?.category || "Uncategorized";
  const imageSrc =
    !imgFailed && blog.image ? blog.image : FALLBACK_ARTICLE_IMAGE;
  const articleHref = `/articles/${encodeURIComponent(blog.slug)}`;
  const publishedDate = blog.added ? new Date(blog.added) : null;
  const publishedIso =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toISOString()
      : null;

  return (
    <article className="group card bg-base-300 border border-base-content/10 hover:border-main/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden h-full flex flex-col">
      <Link href={articleHref} className="w-full block overflow-hidden">
        <figure className="relative aspect-video w-full bg-base-200 overflow-hidden">
          <span className="badge badge-success badge-sm absolute top-2.5 right-2.5 z-10 max-w-[65%] truncate shadow-sm font-medium">
            {categoryName}
          </span>
          <Image
            fill
            unoptimized={!isOptimizedHost(imageSrc)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
            src={imageSrc}
            alt={blog.title || "Article thumbnail"}
            onError={() => setImgFailed(true)}
          />
        </figure>
      </Link>

      <div className="card-body p-5 flex flex-col justify-between gap-3 flex-1">
        <div className="space-y-2.5">
          <Link
            href={articleHref}
            className="block group-hover:text-main-light transition-colors"
          >
            <h3 className="card-title text-lg leading-snug line-clamp-2">
              {blog.title}
            </h3>
          </Link>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-base-content/60">
            <span className="inline-flex items-center gap-1">
              <LuCalendar className="size-3.5 shrink-0" aria-hidden="true" />
              {publishedIso ? (
                <time dateTime={publishedIso}>
                  {formatArticleDate(blog.added)}
                </time>
              ) : (
                <span>—</span>
              )}
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1 text-base-content/80 font-medium truncate max-w-40">
              <LuUser
                className="size-3.5 shrink-0 opacity-70"
                aria-hidden="true"
              />
              {blog.author || "Nexoro Solution Team"}
            </span>
          </div>

          {blog.description && (
            <Link href={articleHref} className="block">
              <p className="line-clamp-2 text-sm text-base-content/75 leading-relaxed">
                {blog.description}
              </p>
            </Link>
          )}
        </div>

        <div className="pt-3 border-t border-base-content/10">
          <Link
            href={articleHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-main-light group-hover:text-main transition-colors"
          >
            Read Article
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

export default BlogCard;

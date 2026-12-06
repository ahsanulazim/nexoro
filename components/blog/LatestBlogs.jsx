"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCalendar, LuRotateCcw } from "react-icons/lu";
import { fetchLatestBlogs } from "@/api/fetchBlogs";
import { FALLBACK_ARTICLE_IMAGE, formatArticleDate } from "@/lib/articleUtils";

const isOptimizedHost = (url = "") =>
  url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

const SidebarThumbnail = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = !failed && src ? src : FALLBACK_ARTICLE_IMAGE;

  return (
    <div className="relative w-20 aspect-video rounded-lg overflow-hidden shrink-0 bg-base-200">
      <Image
        src={resolvedSrc}
        alt={alt || "Article thumbnail"}
        fill
        unoptimized={!isOptimizedHost(resolvedSrc)}
        sizes="80px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
};

const LatestBlogs = ({ initialBlogs, currentSlug = "" }) => {
  const {
    data: latestBlogs,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["latestBlogs", currentSlug],
    queryFn: fetchLatestBlogs,
    initialData:
      Array.isArray(initialBlogs) && initialBlogs.length > 0
        ? initialBlogs
        : undefined,
    staleTime: 60 * 1000,
  });

  const filteredBlogs = Array.isArray(latestBlogs)
    ? latestBlogs.filter((blog) => blog.slug !== currentSlug).slice(0, 5)
    : [];

  return (
    <div className="bg-base-300 border border-base-content/10 p-5 sm:p-6 rounded-2xl">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Latest Articles</h2>
        <Link
          href="/articles"
          className="text-xs font-medium text-main-light hover:text-main inline-flex items-center gap-1 transition-colors"
        >
          View all
          <LuArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="divider my-3" />

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex gap-3 items-start">
              <div className="skeleton bg-base-200 w-20 aspect-video rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton bg-base-200 h-4 w-16" />
                <div className="skeleton bg-base-200 h-4 w-full" />
                <div className="skeleton bg-base-200 h-3 w-24" />
              </div>
            </div>
          ))
        ) : isError ? (
          <div className="text-center py-4 space-y-2">
            <p className="text-sm text-error">
              Failed to load latest articles.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn btn-xs btn-outline gap-1"
            >
              <LuRotateCcw className="size-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <p className="opacity-70 text-sm">No other articles yet.</p>
        ) : (
          filteredBlogs.map((blog) => {
            const href = `/articles/${encodeURIComponent(blog.slug)}`;
            const publishedDate = blog.added ? new Date(blog.added) : null;
            const publishedIso =
              publishedDate && !Number.isNaN(publishedDate.getTime())
                ? publishedDate.toISOString()
                : null;

            return (
              <article key={blog._id}>
                <Link
                  href={href}
                  className="group flex gap-3 items-start p-2 -mx-2 rounded-xl hover:bg-base-200/70 transition-colors"
                >
                  <SidebarThumbnail src={blog.image} alt={blog.title} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="badge badge-success badge-xs max-w-full truncate">
                      {blog.category?.category || "Uncategorized"}
                    </span>
                    <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-main-light transition-colors">
                      {blog.title}
                    </h3>
                    <p className="text-xs text-base-content/55 flex items-center gap-1.5">
                      <LuCalendar
                        className="size-3 shrink-0"
                        aria-hidden="true"
                      />
                      {publishedIso ? (
                        <time dateTime={publishedIso}>
                          {formatArticleDate(blog.added)}
                        </time>
                      ) : (
                        <span>—</span>
                      )}
                    </p>
                  </div>
                </Link>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LatestBlogs;

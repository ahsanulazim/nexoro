"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LuRotateCcw, LuSearch, LuX } from "react-icons/lu";
import { fetchBlogsFrontend } from "@/api/fetchBlogs";
import { fetchCategories } from "@/api/fetchCategory";
import BlogCard from "./BlogCard";
import AllBlogSkeleton from "./AllBlogSkeleton";

const PAGE_LIMIT = 8;

const AllBlogs = ({
  initialData = null,
  initialCategories = [],
  initialParams = { page: 1, search: "", category: "" },
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sectionTopRef = useRef(null);

  const rawPage = Number(searchParams.get("page"));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const urlSearch = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  // Sync local search box when URL changes externally (e.g. browser back/forward)
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  const buildArticlesHref = useCallback(
    (updates = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || (key === "page" && Number(val) <= 1)) {
          params.delete(key);
        } else {
          params.set(key, String(val));
        }
      });
      const qs = params.toString();
      return qs ? `/articles?${qs}` : "/articles";
    },
    [searchParams],
  );

  const scrollToGridTop = useCallback(() => {
    if (sectionTopRef.current) {
      const top =
        sectionTopRef.current.getBoundingClientRect().top +
        window.scrollY -
        110;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, []);

  const updateQueryParams = useCallback(
    (updates, { scrollToTop = false } = {}) => {
      router.push(buildArticlesHref(updates), { scroll: false });
      if (scrollToTop) {
        scrollToGridTop();
      }
    },
    [router, buildArticlesHref, scrollToGridTop],
  );

  // Debounce search input updates to URL
  useEffect(() => {
    if (searchInput === urlSearch) return;
    const timer = setTimeout(() => {
      updateQueryParams({ search: searchInput.trim(), page: 1 });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateQueryParams]);

  const { data: categories = initialCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    initialData: initialCategories.length > 0 ? initialCategories : undefined,
    staleTime: 60 * 1000,
  });

  const isInitialView =
    Boolean(initialData) &&
    page === initialParams.page &&
    urlSearch === initialParams.search &&
    category === initialParams.category;

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: [
      "blogs",
      { page, limit: PAGE_LIMIT, search: urlSearch, category },
    ],
    queryFn: fetchBlogsFrontend,
    placeholderData: keepPreviousData,
    initialData: isInitialView ? initialData : undefined,
    staleTime: 30 * 1000,
  });

  // Auto-recover if URL points past the last available page (e.g. /articles?page=99)
  useEffect(() => {
    if (!isLoading && !isFetching && data && page > 1) {
      if (
        data.blogs?.length === 0 &&
        data.totalPages > 0 &&
        page > data.totalPages
      ) {
        updateQueryParams({ page: data.totalPages });
      }
    }
  }, [data, isLoading, isFetching, page, updateQueryParams]);

  const blogs = data?.blogs || [];
  const totalPages = Math.max(0, data?.totalPages || 0);
  const totalBlogs = data?.totalBlogs || 0;
  const hasActiveFilters = Boolean(urlSearch || category);

  const visibleCategories = categories.filter((cat) =>
    typeof cat.publishedBlogCount === "number"
      ? cat.publishedBlogCount > 0 || cat._id === category
      : true,
  );

  const clearFilters = () => {
    setSearchInput("");
    router.push("/articles", { scroll: false });
  };

  const visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1),
  );

  return (
    <div ref={sectionTopRef} className="space-y-8">
      {/* Search & Category Filter Bar */}
      <div className="bg-base-300/70 border border-base-content/10 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <label className="input w-full sm:max-w-md bg-base-100 border-base-content/15 focus-within:border-main">
            <LuSearch className="size-4 opacity-50 shrink-0" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search articles by title, topic, or author..."
              aria-label="Search articles"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="btn btn-ghost btn-xs btn-circle"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput("");
                  updateQueryParams({ search: "", page: 1 });
                }}
              >
                <LuX className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </label>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            {isFetching && !isLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-base-content/70">
                <span className="loading loading-spinner loading-xs" />
                Updating...
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-sm btn-ghost gap-1.5"
              >
                <LuRotateCcw className="size-3.5" aria-hidden="true" />
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        {visibleCategories.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter articles by category"
          >
            <button
              type="button"
              onClick={() => updateQueryParams({ category: "", page: 1 })}
              className={`btn btn-xs sm:btn-sm rounded-full ${
                !category
                  ? "btn-nexoro-primary"
                  : "btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50"
              }`}
            >
              All Articles
            </button>
            {visibleCategories.map((cat) => {
              const isSelected = category === cat._id;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() =>
                    updateQueryParams({
                      category: isSelected ? "" : cat._id,
                      page: 1,
                    })
                  }
                  className={`btn btn-xs sm:btn-sm rounded-full gap-1.5 ${
                    isSelected
                      ? "btn-nexoro-primary"
                      : "btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50"
                  }`}
                >
                  <span>{cat.category}</span>
                  {typeof cat.publishedBlogCount === "number" && (
                    <span className="text-[11px] opacity-70">
                      ({cat.publishedBlogCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Articles Grid */}
      <div
        className={`grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-200 ${
          isFetching && !isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        {isLoading ? (
          Array.from({ length: PAGE_LIMIT }).map((_, i) => (
            <AllBlogSkeleton key={i} />
          ))
        ) : isError ? (
          <div className="col-span-full bg-base-300/60 border border-base-content/10 rounded-2xl text-center py-12 px-5 space-y-3">
            <p className="text-error font-medium">
              Failed to load articles. Please check your connection and try
              again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn btn-sm btn-primary btn-nexoro-primary"
            >
              Try Again
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <div className="col-span-full bg-base-300/60 border border-base-content/10 rounded-2xl text-center py-12 px-5 space-y-4">
            <p className="text-base-content/75">
              {hasActiveFilters
                ? "No articles match your current search or category filter."
                : page > 1
                  ? "No articles found on this page."
                  : "No articles have been published yet."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-sm btn-outline"
                >
                  Clear Filters
                </button>
              )}
              {page > 1 && (
                <Link
                  href={buildArticlesHref({ page: 1 })}
                  scroll={false}
                  onClick={scrollToGridTop}
                  className="btn btn-sm btn-primary btn-nexoro-primary"
                >
                  Go to Page 1
                </Link>
              )}
            </div>
          </div>
        ) : (
          blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)
        )}
      </div>

      {/* Crawlable SEO Pagination Footer */}
      {!isLoading && !isError && totalBlogs > 0 && blogs.length > 0 && (
        <>
          <div className="divider my-0" />
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            {totalPages > 1 ? (
              <nav
                aria-label="Articles pagination"
                className="join flex-wrap justify-center"
              >
                {data?.hasPrev ? (
                  <Link
                    href={buildArticlesHref({ page: page - 1 })}
                    scroll={false}
                    onClick={scrollToGridTop}
                    className="join-item btn btn-sm sm:btn-md"
                    aria-label="Previous page"
                    rel="prev"
                  >
                    «
                  </Link>
                ) : (
                  <span
                    className="join-item btn btn-sm sm:btn-md btn-disabled"
                    aria-disabled="true"
                  >
                    «
                  </span>
                )}

                {visiblePages.map((pageNum, idx) => {
                  const prevPage = visiblePages[idx - 1];
                  const isCurrent = page === pageNum;
                  return (
                    <Fragment key={pageNum}>
                      {prevPage && pageNum - prevPage > 1 && (
                        <span
                          className="join-item btn btn-sm sm:btn-md btn-disabled"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      )}
                      <Link
                        href={buildArticlesHref({ page: pageNum })}
                        scroll={false}
                        onClick={scrollToGridTop}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`join-item btn btn-sm sm:btn-md ${
                          isCurrent ? "btn-active btn-nexoro-primary" : ""
                        }`}
                      >
                        {pageNum}
                      </Link>
                    </Fragment>
                  );
                })}

                {data?.hasNext ? (
                  <Link
                    href={buildArticlesHref({ page: page + 1 })}
                    scroll={false}
                    onClick={scrollToGridTop}
                    className="join-item btn btn-sm sm:btn-md"
                    aria-label="Next page"
                    rel="next"
                  >
                    »
                  </Link>
                ) : (
                  <span
                    className="join-item btn btn-sm sm:btn-md btn-disabled"
                    aria-disabled="true"
                  >
                    »
                  </span>
                )}
              </nav>
            ) : (
              <div />
            )}

            <p className="text-sm text-base-content/70">
              Showing {data?.start || 0}–{data?.end || 0} of {totalBlogs}{" "}
              {totalBlogs === 1 ? "Article" : "Articles"}
              {totalPages > 1 ? ` (${totalPages} Pages)` : ""}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default AllBlogs;

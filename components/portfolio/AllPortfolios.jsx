"use client";

import { useEffect, useRef, useState } from "react";
import { fetchCategories, fetchPortfolioFrontend } from "@/api/fetchPortfolios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LuFolderOpen,
  LuRotateCcw,
  LuSearch,
  LuTriangleAlert,
  LuX,
} from "react-icons/lu";
import PublicPortfolioCard from "./PublicPortfolioCard";
import PortfolioSkeleton from "./PortfolioSkeleton";

const getPortfolioHref = (pageNum, category, search) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  if (pageNum > 1) params.set("page", String(pageNum));
  const query = params.toString();
  return query ? `/portfolio?${query}` : "/portfolio";
};

const getPaginationRange = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis-start");
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis-end");
  pages.push(totalPages);

  return pages;
};

const AllPortfolios = ({
  initialData = null,
  initialPage = 1,
  initialCategory = "",
  initialSearch = "",
  initialCategories = null,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const topRef = useRef(null);
  const isFirstRender = useRef(true);

  const rawPage = Number(searchParams.get("page"));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const category = searchParams.get("category") || "";
  const search = (searchParams.get("search") || "").trim();

  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);

  if (prevSearch !== search) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (topRef.current) {
      const top =
        topRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, [page, category, search]);

  const isInitialMatch =
    page === initialPage &&
    category === initialCategory &&
    search === initialSearch &&
    Boolean(initialData);

  const {
    data: portfolios,
    isLoading,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useQuery({
    queryKey: ["portfolios", page, category, search],
    queryFn: fetchPortfolioFrontend,
    placeholderData: keepPreviousData,
    initialData: isInitialMatch ? initialData : undefined,
    staleTime: 60 * 1000,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    initialData: initialCategories || undefined,
    staleTime: 60 * 1000,
  });

  const activeCategoryObj = (categoriesData?.allServices || []).find(
    (cat) => cat._id === category,
  );

  const items = portfolios?.portfolios || [];
  const totalPages = portfolios?.totalPages || 0;
  const totalPortfolios = portfolios?.totalPortfolios || 0;
  const isTransitioning = isFetching && isPlaceholderData;
  const hasFilters = Boolean(category || search);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    router.push(getPortfolioHref(1, category, trimmed), { scroll: false });
  };

  const handleClearSearch = () => {
    setSearchInput("");
    router.push(getPortfolioHref(1, category, ""), { scroll: false });
  };

  const pageItems = getPaginationRange(page, totalPages);

  return (
    <div ref={topRef} className="space-y-6">
      {/* Toolbar: Results summary, active filter chips & search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-base-300/60 border border-base-content/10 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {isLoading ? (
            <div className="skeleton h-5 w-44" />
          ) : isError ? (
            <span className="text-error">Could not load projects</span>
          ) : (
            <span className="text-base-content/75">
              {totalPortfolios === 0 ? (
                "No projects found"
              ) : (
                <>
                  Showing{" "}
                  <strong className="text-base-content">
                    {portfolios?.start || 0}–{portfolios?.end || 0}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-base-content">
                    {totalPortfolios}
                  </strong>{" "}
                  {totalPortfolios === 1 ? "project" : "projects"}
                </>
              )}
            </span>
          )}

          {category && (
            <Link
              href={getPortfolioHref(1, "", search)}
              className="badge badge-sm bg-main/20 text-main-light border border-main/40 gap-1 hover:bg-main/30 transition-colors py-2.5 px-2.5"
              title="Clear category filter"
            >
              <span>{activeCategoryObj?.serviceTitle || "Category"}</span>
              <LuX className="size-3" aria-hidden="true" />
            </Link>
          )}

          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="badge badge-sm bg-base-200 border border-base-content/20 gap-1 hover:border-main/50 transition-colors py-2.5 px-2.5 cursor-pointer"
              title="Clear search"
            >
              <span>&ldquo;{search}&rdquo;</span>
              <LuX className="size-3" aria-hidden="true" />
            </button>
          )}

          {isTransitioning && (
            <span className="inline-flex items-center gap-1.5 text-xs text-main-light">
              <span className="loading loading-spinner loading-xs" />
              Updating...
            </span>
          )}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="relative flex items-center w-full sm:w-72"
          role="search"
        >
          <label className="input border-base-content/15 focus:border-main rounded-full">
            <LuSearch
              className="opacity-50 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search portfolio projects"
              className=""
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search input"
                className="btn btn-ghost btn-xs btn-circle text-base-content/60"
              >
                <LuX className="size-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Submit search"
              className="btn btn-sm bg-main border-main text-white hover:bg-main-dark rounded-full absolute right-1.5"
            >
              Go
            </button>
          </label>
        </form>
      </div>

      {/* Portfolio Grid */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity duration-200 ${
          isTransitioning ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <PortfolioSkeleton key={index} />
          ))
        ) : isError ? (
          <div className="col-span-full bg-base-300 border border-base-content/10 rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-error/15 text-error flex items-center justify-center mx-auto">
              <LuTriangleAlert className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">
                Failed to load portfolio items
              </h3>
              <p className="text-sm text-base-content/70 max-w-md mx-auto">
                We ran into a problem fetching our latest projects. Please try
                again in a moment.
              </p>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn btn-sm btn-primary btn-nexoro-primary rounded-full gap-1.5"
            >
              <LuRotateCcw className="size-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="col-span-full bg-base-300 border border-base-content/10 rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-main/15 text-main-light flex items-center justify-center mx-auto">
              <LuFolderOpen className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">
                {hasFilters
                  ? "No matching projects found"
                  : "No portfolio items yet"}
              </h3>
              <p className="text-sm text-base-content/70 max-w-md mx-auto">
                {hasFilters
                  ? "Try clearing your active category or search term to explore all our work."
                  : "New case studies and projects will be showcased here soon."}
              </p>
            </div>
            {hasFilters && (
              <Link
                href="/portfolio"
                className="btn btn-sm btn-primary btn-nexoro-primary rounded-full"
              >
                View All Projects
              </Link>
            )}
          </div>
        ) : (
          items.map((port) => (
            <PublicPortfolioCard key={port._id} portfolio={port} />
          ))
        )}
      </div>

      {/* Pagination */}
      {!isLoading && !isError && items.length > 0 && totalPages > 1 && (
        <>
          <div className="divider" />
          <nav
            aria-label="Portfolio pagination"
            className="flex flex-col sm:flex-row justify-between items-center gap-4"
          >
            <div className="join flex-wrap justify-center">
              {portfolios.hasPrev ? (
                <Link
                  href={getPortfolioHref(page - 1, category, search)}
                  className="join-item btn btn-sm sm:btn-md bg-base-300 border-base-content/10 hover:border-main/50"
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

              {pageItems.map((item) => {
                if (typeof item !== "number") {
                  return (
                    <span
                      key={item}
                      className="join-item btn btn-sm sm:btn-md btn-disabled bg-base-300/50"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  );
                }
                const isCurrent = page === item;
                return (
                  <Link
                    key={item}
                    href={getPortfolioHref(item, category, search)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`join-item btn btn-sm sm:btn-md ${
                      isCurrent
                        ? "bg-main border-main text-white hover:bg-main-dark"
                        : "bg-base-300 border-base-content/10 hover:border-main/50"
                    }`}
                  >
                    {item}
                  </Link>
                );
              })}

              {portfolios.hasNext ? (
                <Link
                  href={getPortfolioHref(page + 1, category, search)}
                  className="join-item btn btn-sm sm:btn-md bg-base-300 border-base-content/10 hover:border-main/50"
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
            </div>

            <p className="text-sm text-base-content/70">
              Page {page} of {totalPages} ({totalPortfolios}{" "}
              {totalPortfolios === 1 ? "project" : "projects"})
            </p>
          </nav>
        </>
      )}
    </div>
  );
};

export default AllPortfolios;

"use client";

import { fetchCategories } from "@/api/fetchPortfolios";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const buildCategoryHref = (categoryId, currentSearch) => {
  const params = new URLSearchParams();
  if (categoryId) params.set("category", categoryId);
  if (currentSearch) params.set("search", currentSearch);
  const query = params.toString();
  return query ? `/portfolio?${query}` : "/portfolio";
};

const PortfolioCategory = ({
  className = "",
  initialCategories,
  variant = "sidebar",
  onSelect,
}) => {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const activeSearch = searchParams.get("search") || "";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    initialData: initialCategories || undefined,
    staleTime: 60 * 1000,
  });

  const categories = data?.allServices || [];
  const totalPortfolios = data?.totalPortfolios;

  if (variant === "pills") {
    return (
      <nav aria-label="Portfolio categories" className={className}>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="skeleton h-9 w-28 rounded-full shrink-0"
              />
            ))
          ) : isError ? (
            <span className="text-sm text-base-content/60">
              Unable to load categories
            </span>
          ) : (
            <>
              <Link
                href={buildCategoryHref("", activeSearch)}
                onClick={onSelect}
                className={`btn btn-sm rounded-full shrink-0 border transition-colors ${
                  activeCategory === ""
                    ? "bg-main border-main text-white hover:bg-main-dark"
                    : "bg-base-300 border-base-content/10 hover:border-main/50"
                }`}
              >
                All Projects
                {typeof totalPortfolios === "number" && (
                  <span
                    className={`badge badge-xs border-none ${
                      activeCategory === ""
                        ? "bg-white/20 text-white"
                        : "bg-base-content/10 text-base-content/75"
                    }`}
                  >
                    {totalPortfolios}
                  </span>
                )}
              </Link>
              {categories.map((cat) => {
                const isActive = activeCategory === cat._id;
                return (
                  <Link
                    key={cat._id || cat.serviceTitle}
                    href={buildCategoryHref(cat._id, activeSearch)}
                    onClick={onSelect}
                    className={`btn btn-sm rounded-full shrink-0 border transition-colors ${
                      isActive
                        ? "bg-main border-main text-white hover:bg-main-dark"
                        : "bg-base-300 border-base-content/10 hover:border-main/50"
                    }`}
                  >
                    {cat.serviceTitle}
                    {typeof cat.count === "number" && (
                      <span
                        className={`badge badge-xs border-none ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-base-content/10 text-base-content/75"
                        }`}
                      >
                        {cat.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </>
          )}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label="Portfolio categories" className={className}>
      <div className="bg-base-300 border border-base-content/10 rounded-2xl p-4 w-full">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/60 px-2 mb-3">
          Categories
        </h3>
        <ul className="menu p-0 gap-1 w-full">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <li key={index} className="pointer-events-none">
                <div className="skeleton bg-base-200 h-9 w-full rounded-lg" />
              </li>
            ))
          ) : isError ? (
            <li className="px-2 py-2 text-sm text-base-content/60">
              Unable to load categories.
            </li>
          ) : categories.length === 0 ? (
            <li className="px-2 py-2 text-sm text-base-content/60">
              No categories available.
            </li>
          ) : (
            <>
              <li>
                <Link
                  href={buildCategoryHref("", activeSearch)}
                  onClick={onSelect}
                  className={`flex items-center justify-between gap-2 rounded-lg transition-colors ${
                    activeCategory === ""
                      ? "bg-main text-white hover:bg-main-dark font-medium"
                      : "hover:bg-base-200"
                  }`}
                >
                  <span className="truncate">All Categories</span>
                  {typeof totalPortfolios === "number" && (
                    <span
                      className={`badge badge-sm border-none shrink-0 ${
                        activeCategory === ""
                          ? "bg-white/20 text-white"
                          : "bg-base-content/10 text-base-content/75"
                      }`}
                    >
                      {totalPortfolios}
                    </span>
                  )}
                </Link>
              </li>
              {categories.map((cat) => {
                const isActive = activeCategory === cat._id;
                return (
                  <li key={cat._id || cat.serviceTitle}>
                    <Link
                      href={buildCategoryHref(cat._id, activeSearch)}
                      onClick={onSelect}
                      className={`flex items-center justify-between gap-2 rounded-lg transition-colors ${
                        isActive
                          ? "bg-main text-white hover:bg-main-dark font-medium"
                          : "hover:bg-base-200"
                      }`}
                    >
                      <span className="truncate">{cat.serviceTitle}</span>
                      {typeof cat.count === "number" && (
                        <span
                          className={`badge badge-sm border-none shrink-0 ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-base-content/10 text-base-content/75"
                          }`}
                        >
                          {cat.count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default PortfolioCategory;

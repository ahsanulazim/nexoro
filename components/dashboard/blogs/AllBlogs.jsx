"use client";

import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { LuFolderCog, LuRotateCcw, LuSearch, LuX } from "react-icons/lu";
import BlogCard from "./BlogCard";
import CatModal from "./CatModal";
import { fetchDashboardBlogs } from "@/api/fetchBlogs";
import { fetchCategories } from "@/api/fetchCategory";
import AllBlogSkeleton from "@/components/blog/AllBlogSkeleton";

const PAGE_LIMIT = 8;

const AllBlogs = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const catModalRef = useRef(null);

  const rawPage = Number(searchParams.get("page"));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const urlSearch = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const visibility = searchParams.get("visibility") || "all";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  // Sync local input when URL changes externally (e.g. browser back/forward)
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  const updateQueryParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all" || (key === "page" && Number(val) <= 1)) {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });
    const qs = params.toString();
    router.push(qs ? `/dashboard/blogs?${qs}` : "/dashboard/blogs");
  };

  // Debounce search input updates to URL
  useEffect(() => {
    if (searchInput === urlSearch) return;
    const timer = setTimeout(() => {
      updateQueryParams({ search: searchInput.trim(), page: 1 });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [
      "dashboard-blogs",
      { page, limit: PAGE_LIMIT, search: urlSearch, category, visibility },
    ],
    queryFn: fetchDashboardBlogs,
    placeholderData: keepPreviousData,
  });

  // If deleting the last blog on a page > 1 leaves an empty page, bounce back to last valid page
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isLoading, isFetching, page]);

  const hasActiveFilters = Boolean(
    urlSearch || category || (visibility && visibility !== "all"),
  );

  const clearFilters = () => {
    setSearchInput("");
    router.push("/dashboard/blogs");
  };

  const blogs = data?.blogs || [];
  const totalPages = data?.totalPages || 0;
  const totalBlogs = data?.totalBlogs || 0;

  return (
    <>
      <CatModal ref={catModalRef} closeOnCreate={false} />

      {/* Search & Filter Toolbar */}
      <div className="bg-base-200 border border-base-300 p-4 rounded-xl mb-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <label className="input input-sm sm:input-md flex-1 max-w-md">
            <LuSearch className="size-4 opacity-50" />
            <input
              type="text"
              placeholder="Search by title, description, author, or slug..."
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
                <LuX className="size-3.5" />
              </button>
            )}
          </label>

          <select
            className="select select-sm sm:select-md w-full sm:w-48"
            value={category}
            onChange={(e) =>
              updateQueryParams({ category: e.target.value, page: 1 })
            }
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.category}
              </option>
            ))}
          </select>

          <select
            className="select select-sm sm:select-md w-full sm:w-40"
            value={visibility}
            onChange={(e) =>
              updateQueryParams({ visibility: e.target.value, page: 1 })
            }
            aria-label="Filter by visibility"
          >
            <option value="all">All Visibility</option>
            <option value="visible">Visible Only</option>
            <option value="hidden">Hidden Only</option>
          </select>
        </div>

        <div className="flex items-center gap-2 justify-between sm:justify-end">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-sm btn-ghost gap-1"
            >
              <LuRotateCcw className="size-3.5" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => catModalRef.current?.showModal()}
            className="btn btn-outline"
          >
            <LuFolderCog />
            Manage Categories
          </button>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="bg-base-200 border border-base-300 p-5 rounded-xl flex flex-col gap-5">
        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 text-xs opacity-70">
            <span className="loading loading-spinner loading-xs" />
            Updating results...
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: PAGE_LIMIT }).map((_, i) => (
              <AllBlogSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-10 space-y-3">
            <p className="text-error font-medium">
              {error?.message || "Failed to load blogs."}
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
          <div className="text-center py-10 space-y-3">
            <p className="opacity-70">
              {hasActiveFilters
                ? "No blogs match your current search or filter criteria."
                : "No blogs have been posted yet."}
            </p>
            <div className="flex items-center justify-center gap-2">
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
                <button
                  type="button"
                  onClick={() => updateQueryParams({ page: 1 })}
                  className="btn btn-sm btn-primary btn-nexoro-primary"
                >
                  Go to Page 1
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {!isLoading && !isError && totalBlogs > 0 && (
        <>
          <div className="divider my-2" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {totalPages > 1 ? (
              <div className="join">
                <button
                  type="button"
                  className="join-item btn btn-sm"
                  disabled={!data?.hasPrev}
                  onClick={() => updateQueryParams({ page: page - 1 })}
                >
                  «
                </button>
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      type="button"
                      key={pageNum}
                      className={`join-item btn btn-sm ${
                        page === pageNum ? "btn-active btn-success" : ""
                      }`}
                      onClick={() => updateQueryParams({ page: pageNum })}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="join-item btn btn-sm"
                  disabled={!data?.hasNext}
                  onClick={() => updateQueryParams({ page: page + 1 })}
                >
                  »
                </button>
              </div>
            ) : (
              <div />
            )}

            <p className="text-sm opacity-70">
              Showing {data?.start || 0} to {data?.end || 0} of {totalBlogs}{" "}
              {totalBlogs === 1 ? "blog" : "blogs"}
              {totalPages > 1 ? ` (${totalPages} pages)` : ""}
            </p>
          </div>
        </>
      )}
    </>
  );
};

export default AllBlogs;

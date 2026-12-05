"use client";

import { fetchBlogsFrontend } from "@/api/fetchBlogs";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import BlogCard from "./BlogCard";
import AllBlogSkeleton from "./AllBlogSkeleton";

const AllBlogs = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["blogs", page],
    queryFn: fetchBlogsFrontend,
    placeholderData: keepPreviousData,
  });

  const goToPage = (pageNum) => {
    router.push(`/articles?page=${pageNum}`);
  };

  const blogs = data?.blogs || [];
  const totalPages = data?.totalPages || 0;

  return (
    <>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <AllBlogSkeleton key={i} />)
        ) : isError ? (
          <div className="col-span-full text-center py-8 space-y-3">
            <p className="text-error">Failed to load articles.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn btn-sm btn-primary btn-nexoro-primary"
            >
              Try Again
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <p className="col-span-full text-center opacity-70">
            No articles have been posted yet.
          </p>
        ) : (
          blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)
        )}
      </div>

      {!isLoading && !isError && blogs.length > 0 && (
        <>
          <div className="divider"></div>
          <div className="flex justify-between items-center">
            <div className="join">
              <button
                type="button"
                className="join-item btn"
                disabled={!data?.hasPrev}
                onClick={() => goToPage(page - 1)}
              >
                «
              </button>
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    type="button"
                    key={pageNum}
                    className={`join-item btn ${
                      page === pageNum ? "btn-active btn-success" : ""
                    }`}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                type="button"
                className="join-item btn"
                disabled={!data?.hasNext}
                onClick={() => goToPage(page + 1)}
              >
                »
              </button>
            </div>
            <p className="text-sm hidden md:block">
              Showing {data?.start || 0} to {data?.end || 0} of{" "}
              {data?.totalBlogs || 0} Blogs ({totalPages} Pages)
            </p>
          </div>
        </>
      )}
    </>
  );
};

export default AllBlogs;

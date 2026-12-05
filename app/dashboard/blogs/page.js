import { Suspense } from "react";
import AllBlogs from "@/components/dashboard/blogs/AllBlogs";
import AllBlogSkeleton from "@/components/blog/AllBlogSkeleton";
import DashBread from "@/components/dashboard/DashBread";
import Link from "next/link";
import { LuPlus } from "react-icons/lu";

const BlogsFallback = () => (
  <div className="bg-base-200 border border-base-300 p-5 rounded-xl">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <AllBlogSkeleton key={i} />
      ))}
    </div>
  </div>
);

const Blogs = () => {
  return (
    <main className="flex flex-col gap-4">
      <section>
        <DashBread title="Blogs" />
        <div className="flex items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold">Blogs</h1>
          <Link
            href="/dashboard/blogs/add-blog"
            className="btn btn-primary btn-nexoro-primary"
          >
            <LuPlus /> Post Blog
          </Link>
        </div>
      </section>
      <section>
        <Suspense fallback={<BlogsFallback />}>
          <AllBlogs />
        </Suspense>
      </section>
    </main>
  );
};

export default Blogs;

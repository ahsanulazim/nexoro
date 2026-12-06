import EditBlog from "@/components/dashboard/blogs/EditBlog";
import DashBread from "@/components/dashboard/DashBread";
import { decodeRouteParam } from "@/lib/articleUtils";

const Blog = async ({ params }) => {
  const { blog } = await params;
  const decodedSlug = decodeRouteParam(blog);

  return (
    <main className="flex flex-col gap-4">
      <section>
        <DashBread title="Blogs" subtitle="Edit Blog" />
        <div className="flex items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold">Edit Blog</h1>
        </div>
      </section>
      <section>
        <EditBlog slug={decodedSlug} />
      </section>
    </main>
  );
};

export default Blog;

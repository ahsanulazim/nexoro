import EditBlog from "@/components/dashboard/blogs/EditBlog";
import DashBread from "@/components/dashboard/DashBread";

const Blog = async ({ params }) => {
  const { blog } = await params;

  return (
    <main className="flex flex-col gap-4">
      <section>
        <DashBread title="Blogs" subtitle="Edit Blog" />
        <div className="flex items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold">Edit Blog</h1>
        </div>
      </section>
      <section>
        <EditBlog slug={blog} />
      </section>
    </main>
  );
};

export default Blog;

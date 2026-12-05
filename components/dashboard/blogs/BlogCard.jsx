import { LuCalendar, LuHeart, LuMessageCircle, LuTrash2 } from "react-icons/lu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { deleteBlog } from "@/api/fetchBlogs";
import Link from "next/link";
import Image from "next/image";

const BlogCard = ({ blog }) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: deleteBlog,
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ["blogs"] });
      const previousBlogs = queryClient.getQueryData(["blogs"]);
      queryClient.setQueryData(["blogs"], (oldBlogs = []) =>
        oldBlogs.filter((blog) => blog._id !== id),
      );
      return { previousBlogs };
    },
    onError: (err, context) => {
      toast.error(err.message);
      queryClient.setQueryData(["blogs"], context.previousBlogs);
    },
    onSettled: () => {
      toast.success("Blog deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });

  return (
    <div className="card bg-base-100 overflow-hidden">
      <Link href={`/dashboard/blogs/${blog.slug}`} className="">
        <figure className="relative">
          <div className="badge badge-success badge-sm absolute top-2 right-2">
            {blog.category.category}
          </div>
          <Image
            width={1920}
            height={1080}
            className="aspect-video w-full"
            src={blog.image}
            alt={blog.title}
          />
        </figure>
      </Link>
      <div className="card-body">
        <div>
          <Link
            href={`/dashboard/blogs/${blog.slug}`}
            className="card-body p-0 mt-1"
          >
            <h2 className="card-title line-clamp-2">{blog.title}</h2>
          </Link>
          <p className="flex gap-2 text-xs flex-wrap">
            <span className="opacity-50">
              {new Date(blog.added).toLocaleString("en-BD", {
                timeZone: "Asia/Dhaka",
                dateStyle: "medium",
              })}
            </span>
            •<span className="link link-hover link-info">{blog.author}</span>
          </p>
          <Link
            href={`/dashboard/blogs/${blog.slug}`}
            className="card-body p-0 mt-3"
          >
            <p className="line-clamp-2 text-sm opacity-80">
              {blog.description}
            </p>
          </Link>
        </div>
        <div>
          <button
            className="btn btn-sm btn-error"
            onClick={() =>
              mutation.mutate({ id: blog._id, public_id: blog.public_id })
            }
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <span className="loading loading-spinner"></span> Deleting
              </>
            ) : (
              <>
                <LuTrash2 /> Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;

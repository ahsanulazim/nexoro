import Link from "next/link";

const FALLBACK_IMAGE = "/assets/No_Image_Available.jpg";

const BlogCard = ({ blog }) => {
  return (
    <div className="card bg-base-300 shadow-sm overflow-hidden">
      <Link href={`/articles/${blog.slug}`} className="w-full">
        <figure className="relative">
          <div className="badge badge-success badge-sm absolute top-2 right-2">
            {blog.category?.category || "Uncategorized"}
          </div>
          <img
            className="object-cover aspect-video w-full"
            src={blog.image || FALLBACK_IMAGE}
            alt={blog.title || "Article thumbnail"}
          />
        </figure>
      </Link>
      <div className="card-body justify-between">
        <div>
          <Link href={`/articles/${blog.slug}`} className="block">
            <h2 className="card-title line-clamp-2">{blog.title}</h2>
          </Link>
          <p className="flex gap-2 text-xs mt-1">
            <span className="opacity-50">
              {blog.added
                ? new Date(blog.added).toLocaleString("en-BD", {
                    timeZone: "Asia/Dhaka",
                    dateStyle: "medium",
                  })
                : "—"}
            </span>
            •
            <span className="link link-hover link-info">
              {blog.author || "Nexoro Team"}
            </span>
          </p>
          <Link href={`/articles/${blog.slug}`} className="block mt-3">
            <p className="line-clamp-2 text-sm opacity-80">
              {blog.description}
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;

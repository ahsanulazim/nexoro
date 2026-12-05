import Link from "next/link";

const BlogCard = ({ blog }) => {
  return (
    <div className="card bg-base-300 shadow-sm overflow-hidden">
      <Link href={`/articles/${blog.slug}`} className="w-full">
        <figure className="relative">
          <div className="badge badge-success badge-sm absolute top-2 right-2">
            {blog.category.category}
          </div>
          <img
            className="object-cover aspect-video"
            src={blog.image}
            alt={blog.title}
          />
        </figure>
      </Link>
      <div className="card-body justify-between">
        <div>
          <Link href={`/articles/${blog.slug}`} className="card-body p-0 mt-1">
            <h2 className="card-title line-clamp-2">{blog.title}</h2>
          </Link>
          <p className="flex gap-2 text-xs">
            <span className="opacity-50">
              {new Date(blog.added).toLocaleString("en-BD", {
                timeZone: "Asia/Dhaka",
                dateStyle: "medium",
              })}
            </span>
            •<span className="link link-hover link-info">{blog.author}</span>
          </p>
          <Link href={`/articles/${blog.slug}`} className="card-body p-0 mt-3">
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

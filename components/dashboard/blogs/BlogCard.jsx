"use client";

import { useRef } from "react";
import {
  LuExternalLink,
  LuEye,
  LuEyeOff,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { deleteBlog, toggleBlogVisibility } from "@/api/fetchBlogs";
import Link from "next/link";
import Image from "next/image";
import BlogDeleteModal from "./BlogDeleteModal";

const FALLBACK_IMAGE = "/assets/No_Image_Available.jpg";

const BlogCard = ({ blog }) => {
  const queryClient = useQueryClient();
  const deleteDialogRef = useRef(null);

  const isVisible =
    typeof blog.visibility === "boolean"
      ? blog.visibility
      : Boolean(blog.visible);

  const categoryName = blog.category?.category || "Uncategorized";
  const imageSrc = blog.image || FALLBACK_IMAGE;

  const invalidateBlogQueries = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard-blogs"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-blog", blog.slug] });
    queryClient.invalidateQueries({ queryKey: ["blogs"] });
    queryClient.invalidateQueries({ queryKey: ["latestBlogs"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const visibilityMutation = useMutation({
    mutationFn: toggleBlogVisibility,
    onSuccess: (res) => {
      toast.success(
        res?.visibility ? "Blog is now visible" : "Blog is now hidden",
      );
      invalidateBlogQueries();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update visibility");
    },
  });

  return (
    <>
      <div className="card bg-base-100 border border-base-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
        <div>
          <Link href={`/dashboard/blogs/${blog.slug}`} className="block">
            <figure className="relative aspect-video w-full bg-base-200 overflow-hidden">
              <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5">
                <span
                  className={`badge badge-sm font-medium ${
                    isVisible ? "badge-success" : "badge-warning"
                  }`}
                >
                  {isVisible ? "Visible" : "Hidden"}
                </span>
              </div>
              <div className="badge badge-neutral/90 badge-sm absolute top-2 right-2 z-10 max-w-[55%] truncate">
                {categoryName}
              </div>
              <Image
                width={640}
                height={360}
                className="aspect-video w-full h-full object-cover"
                src={imageSrc}
                alt={blog.title || "Blog thumbnail"}
              />
            </figure>
          </Link>

          <div className="p-4 flex flex-col gap-2">
            <Link
              href={`/dashboard/blogs/${blog.slug}`}
              className="hover:text-primary transition-colors"
            >
              <h2 className="card-title text-base line-clamp-2 leading-snug">
                {blog.title}
              </h2>
            </Link>

            <p className="flex items-center gap-1.5 text-xs flex-wrap opacity-70">
              <span>
                {blog.added
                  ? new Date(blog.added).toLocaleString("en-BD", {
                      timeZone: "Asia/Dhaka",
                      dateStyle: "medium",
                    })
                  : "—"}
              </span>
              <span>•</span>
              <span className="text-info font-medium truncate max-w-40">
                {blog.author || "Unknown Author"}
              </span>
            </p>

            <p className="line-clamp-2 text-sm opacity-75">
              {blog.description}
            </p>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-4 pb-4 pt-2 border-t border-base-200 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/dashboard/blogs/${blog.slug}`}
              className="btn btn-xs btn-primary btn-outline gap-1"
            >
              <LuPencil className="size-3.5" />
              Edit
            </Link>

            {isVisible ? (
              <Link
                href={`/articles/${blog.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-xs btn-ghost gap-1"
                title="View live article"
              >
                <LuExternalLink className="size-3.5" />
                Live
              </Link>
            ) : (
              <span
                className="tooltip tooltip-top"
                data-tip="Hidden blogs are not publicly visible"
              >
                <button
                  type="button"
                  disabled
                  className="btn btn-xs btn-ghost gap-1 opacity-40"
                >
                  <LuExternalLink className="size-3.5" />
                  Live
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className={`btn btn-xs btn-square btn-ghost ${
                isVisible ? "text-warning" : "text-success"
              }`}
              title={isVisible ? "Hide blog" : "Make blog visible"}
              disabled={visibilityMutation.isPending}
              onClick={() =>
                visibilityMutation.mutate({
                  id: blog._id,
                  visibility: !isVisible,
                })
              }
            >
              {visibilityMutation.isPending ? (
                <span className="loading loading-spinner loading-xs" />
              ) : isVisible ? (
                <LuEyeOff className="size-3.5" />
              ) : (
                <LuEye className="size-3.5" />
              )}
            </button>

            <button
              type="button"
              className="btn btn-xs btn-error btn-square"
              title="Delete blog"
              onClick={() => deleteDialogRef.current?.showModal()}
            >
              <LuTrash2 />
            </button>
          </div>
        </div>
      </div>
      <BlogDeleteModal
        blog={blog}
        ref={deleteDialogRef}
        invalidateBlogQueries={invalidateBlogQueries}
      />
    </>
  );
};

export default BlogCard;

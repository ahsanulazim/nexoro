"use client";

import { deleteBlog } from "@/api/fetchBlogs";
import { useMutation } from "@tanstack/react-query";
import { LuTrash2 } from "react-icons/lu";
import { toast } from "react-toastify";

const BlogDeleteModal = ({ ref, invalidateBlogQueries, blog }) => {
  const deleteMutation = useMutation({
    mutationFn: deleteBlog,
    onSuccess: () => {
      ref.current?.close();
      toast.success("Blog deleted successfully");
      invalidateBlogQueries();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete blog");
    },
  });

  return (
    <dialog ref={ref} className="modal">
      <div className="modal-box max-w-md">
        <h3 className="font-bold text-lg text-error">Delete Blog Post?</h3>
        <p className="py-3 text-sm opacity-80">
          Are you sure you want to permanently delete{" "}
          <span className="font-semibold text-base-content">
            &ldquo;{blog.title}&rdquo;
          </span>
          ? This will also remove its thumbnail from Cloudinary and cannot be
          undone.
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            disabled={deleteMutation.isPending}
            onClick={() => ref.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-sm btn-error"
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate({ id: blog._id })}
          >
            {deleteMutation.isPending ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Deleting...
              </>
            ) : (
              <>
                <LuTrash2 className="size-4" />
                Delete Permanently
              </>
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};

export default BlogDeleteModal;

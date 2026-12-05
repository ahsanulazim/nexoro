"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  LuArrowLeft,
  LuCirclePlus,
  LuExternalLink,
  LuLock,
  LuRefreshCw,
  LuX,
} from "react-icons/lu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { fetchCategories } from "@/api/fetchCategory";
import { fetchDashboardBlog, updateBlog } from "@/api/fetchBlogs";
import CatModal from "./CatModal";
import BlogRichEditor from "./BlogRichEditor";
import {
  extractFirstFile,
  isRichTextEmpty,
  slugify,
  validateThumbnailFile,
} from "./blogUtils";

const FALLBACK_IMAGE = "/assets/No_Image_Available.jpg";

const EditBlog = ({ slug }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const catRef = useRef(null);

  const {
    data: blog,
    isLoading: isBlogLoading,
    isError: isBlogError,
    error: blogError,
    refetch: refetchBlog,
  } = useQuery({
    queryKey: ["dashboard-blog", slug],
    queryFn: () => fetchDashboardBlog(slug),
    enabled: Boolean(slug),
    retry: false,
  });

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      blogTitle: "",
      slug: "",
      blogDescription: "",
      content: "",
      category: "",
      visibility: "true",
      image: null,
      author: "",
    },
  });

  // Populate form once blog data is fetched
  useEffect(() => {
    if (!blog) return;
    const resolvedVisibility =
      typeof blog.visibility === "boolean"
        ? blog.visibility
        : Boolean(blog.visible);

    reset({
      blogTitle: blog.title || "",
      slug: blog.slug || "",
      blogDescription: blog.description || "",
      content: blog.content || "",
      category: blog.categoryId ? String(blog.categoryId) : "",
      visibility: String(resolvedVisibility),
      image: null,
      author: blog.author || "",
    });
  }, [blog, reset]);

  const watchedTitle = useWatch({ control, name: "blogTitle" });
  const watchedImage = useWatch({ control, name: "image" });
  const watchedVisibility = useWatch({ control, name: "visibility" });

  // Manage live preview when user picks a replacement thumbnail (SSR-safe)
  const selectedFile = extractFirstFile(watchedImage);
  const previewUrl = useMemo(
    () =>
      typeof File !== "undefined" && selectedFile instanceof File
        ? URL.createObjectURL(selectedFile)
        : null,
    [selectedFile],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const mutation = useMutation({
    mutationFn: ({ id, blogData }) => updateBlog(id, blogData),
    onSuccess: (res, variables) => {
      const nextSlug = res?.slug || variables.blogData.slug;
      queryClient.invalidateQueries({ queryKey: ["dashboard-blogs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-blog", slug] });
      if (nextSlug && nextSlug !== slug) {
        queryClient.invalidateQueries({
          queryKey: ["dashboard-blog", nextSlug],
        });
      }
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.invalidateQueries({ queryKey: ["latestBlogs"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });

      toast.success("Blog updated successfully");

      reset({
        ...variables.blogData,
        slug: nextSlug,
        image: null,
      });

      if (nextSlug && nextSlug !== slug) {
        router.replace(`/dashboard/blogs/${nextSlug}`);
      } else {
        refetchBlog();
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update blog");
    },
  });

  if (isBlogLoading) {
    return (
      <div className="grid lg:grid-cols-4 gap-5 items-start">
        <div className="lg:col-span-3 bg-base-200 border border-base-300 rounded-box p-5 space-y-4">
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-64 w-full" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-28 w-full rounded-box" />
          <div className="skeleton h-36 w-full rounded-box" />
          <div className="skeleton h-52 w-full rounded-box" />
        </div>
      </div>
    );
  }

  if (isBlogError || !blog) {
    const isNotFound = blogError?.status === 404;
    return (
      <div className="bg-base-200 border border-base-300 rounded-box p-10 text-center space-y-4">
        <h2 className="text-2xl font-semibold">
          {isNotFound ? "Blog Not Found" : "Unable to Load Blog"}
        </h2>
        <p className="opacity-70 text-sm">
          {isNotFound
            ? "This blog post may have been deleted or its slug has changed."
            : blogError?.message || "Something went wrong while fetching this blog."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/dashboard/blogs"
            className="btn btn-sm btn-primary btn-nexoro-primary"
          >
            <LuArrowLeft /> Back to Blogs
          </Link>
          {!isNotFound && (
            <button
              type="button"
              onClick={() => refetchBlog()}
              className="btn btn-sm btn-outline"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  const onSubmit = (data) => {
    mutation.mutate({
      id: blog._id,
      blogData: {
        ...data,
        author: blog.author,
        slug: slugify(data.slug || data.blogTitle),
      },
    });
  };

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4 flex-wrap">
        <Link
          href="/dashboard/blogs"
          className="text-lg flex items-center gap-3 font-bold hover:text-primary transition-colors"
        >
          <LuArrowLeft />
          Back to Blogs
        </Link>

        {watchedVisibility === "true" && (
          <Link
            href={`/articles/${blog.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline gap-1.5"
          >
            <LuExternalLink className="size-4" />
            View Live Article
          </Link>
        )}
      </div>

      <CatModal
        ref={catRef}
        onCategoryCreated={(created) => {
          if (created?._id) {
            setValue("category", created._id, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }
        }}
      />

      <form
        className="grid lg:grid-cols-4 gap-5 items-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        {/* Main Content Column */}
        <div className="fieldset lg:col-span-3 bg-base-200 border-base-300 rounded-box border p-5 max-lg:order-2">
          <label htmlFor="edit-blog-title" className="label">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-blog-title"
            type="text"
            className="input w-full"
            placeholder="e.g. This Blog is about the services."
            {...register("blogTitle", {
              required: "Blog title is required",
              validate: (v) => v.trim().length > 0 || "Blog title cannot be empty",
            })}
          />
          {errors.blogTitle && (
            <p className="text-red-600 text-xs">{errors.blogTitle.message}</p>
          )}

          <div className="flex items-center justify-between mt-1">
            <label htmlFor="edit-blog-slug" className="label">
              Slug <span className="text-red-600">*</span>
            </label>
            <button
              type="button"
              className="btn btn-xs btn-ghost gap-1"
              onClick={() =>
                setValue("slug", slugify(watchedTitle || ""), {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              <LuRefreshCw className="size-3" />
              Generate from title
            </button>
          </div>
          <input
            id="edit-blog-slug"
            type="text"
            className="input w-full"
            placeholder="e.g. this-blog-is-about-the-services"
            {...register("slug", {
              required: "Slug is required",
              validate: (v) =>
                slugify(v).length > 0 || "Please enter a valid URL slug",
            })}
          />
          {errors.slug && (
            <p className="text-red-600 text-xs">{errors.slug.message}</p>
          )}

          <label htmlFor="edit-blog-description" className="label mt-1">
            Short Description <span className="text-red-600">*</span>
          </label>
          <textarea
            id="edit-blog-description"
            rows={3}
            className="textarea w-full"
            placeholder="Write a short description"
            {...register("blogDescription", {
              required: "Blog description is required",
              validate: (v) =>
                v.trim().length > 0 || "Blog description cannot be empty",
            })}
          />
          {errors.blogDescription && (
            <p className="text-red-600 text-xs">
              {errors.blogDescription.message}
            </p>
          )}

          <label htmlFor="edit-blog-content" className="label mt-1">
            Content <span className="text-red-600">*</span>
          </label>
          <Controller
            name="content"
            rules={{
              validate: (value) =>
                !isRichTextEmpty(value) || "Blog content is required",
            }}
            control={control}
            render={({ field }) => (
              <BlogRichEditor
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.content && (
            <p className="text-red-600 text-xs">{errors.content.message}</p>
          )}

          <button
            className="btn btn-success mt-4"
            type="submit"
            disabled={mutation.isPending || !isDirty}
          >
            {mutation.isPending && (
              <span className="loading loading-spinner loading-sm" />
            )}
            Update Blog
          </button>
        </div>

        {/* Sidebar Column */}
        <div className="flex flex-col gap-5 max-lg:order-1 lg:sticky lg:top-20">
          {/* Locked Author */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label
              htmlFor="edit-blog-author"
              className="label flex items-center justify-between"
            >
              <span>Author</span>
              <span className="text-xs opacity-60 flex items-center gap-1">
                <LuLock className="size-3" /> Locked
              </span>
            </label>
            <input
              id="edit-blog-author"
              type="text"
              className="input w-full"
              readOnly
              disabled
              value={blog.author || "Unknown Author"}
            />
          </div>

          {/* Category */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label className="label" htmlFor="edit-blog-category">
              Select a Category <span className="text-red-600">*</span>
            </label>
            <Controller
              name="category"
              control={control}
              rules={{ required: "Category is required" }}
              render={({ field }) => (
                <select
                  id="edit-blog-category"
                  className="select w-full"
                  value={field.value || ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={isCategoriesLoading}
                >
                  <option value="" disabled>
                    {isCategoriesLoading
                      ? "Loading categories..."
                      : isCategoriesError
                        ? "Failed to load categories"
                        : "Select Category"}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.category}
                    </option>
                  ))}
                </select>
              )}
            />
            <button
              type="button"
              onClick={() => catRef.current?.showModal()}
              className="btn btn-primary btn-nexoro-primary btn-sm mt-1"
            >
              <LuCirclePlus className="size-4" /> Manage / Add Category
            </button>
            {errors.category && (
              <p className="text-red-600 text-xs">{errors.category.message}</p>
            )}
          </div>

          {/* Visibility */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <span className="label">
              Visibility <span className="text-red-600">*</span>
            </span>
            <div className="flex gap-3 items-center">
              <input
                type="radio"
                value="true"
                id="edit-visible"
                className="radio radio-xs radio-success"
                {...register("visibility", {
                  required: "Visibility is required",
                })}
              />
              <label htmlFor="edit-visible" className="cursor-pointer">
                Visible (Published)
              </label>
            </div>
            <div className="flex gap-3 items-center">
              <input
                type="radio"
                value="false"
                id="edit-hidden"
                className="radio radio-xs radio-warning"
                {...register("visibility", {
                  required: "Visibility is required",
                })}
              />
              <label htmlFor="edit-hidden" className="cursor-pointer">
                Hidden (Draft)
              </label>
            </div>
            {errors.visibility && (
              <p className="text-red-600 text-xs">{errors.visibility.message}</p>
            )}
          </div>

          {/* Thumbnail */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label htmlFor="edit-blog-image" className="label">
              Blog Thumbnail (Optional)
            </label>
            <div className="relative rounded-md overflow-hidden border border-base-300 mb-2">
              <img
                className="w-full aspect-video object-cover"
                src={previewUrl || blog.image || FALLBACK_IMAGE}
                alt={blog.title || "Blog thumbnail"}
              />
              {previewUrl && (
                <>
                  <span className="badge badge-info badge-xs absolute top-2 left-2">
                    New Preview
                  </span>
                  <button
                    type="button"
                    className="btn btn-xs btn-circle btn-error absolute top-2 right-2"
                    title="Discard new thumbnail"
                    onClick={() =>
                      setValue("image", null, { shouldDirty: false })
                    }
                  >
                    <LuX className="size-3.5" />
                  </button>
                </>
              )}
            </div>
            <input
              id="edit-blog-image"
              type="file"
              className="file-input w-full"
              accept="image/png, image/jpg, image/webp, image/avif, image/jpeg, image/gif"
              {...register("image", {
                validate: (files) =>
                  validateThumbnailFile(files, { required: false }),
              })}
            />
            {errors.image && (
              <p className="text-red-600 text-xs">{errors.image.message}</p>
            )}
            <p className="text-xs opacity-60 mt-1">
              Max size 2MB | Recommended: 1920x1080px
            </p>
          </div>
        </div>
      </form>
    </>
  );
};

export default EditBlog;

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  LuArrowLeft,
  LuCirclePlus,
  LuLock,
  LuRefreshCw,
  LuX,
} from "react-icons/lu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import { postBlog } from "@/api/fetchBlogs";
import { fetchCategories } from "@/api/fetchCategory";
import CatModal from "./CatModal";
import BlogRichEditor from "./BlogRichEditor";
import {
  extractFirstFile,
  isRichTextEmpty,
  slugify,
  validateThumbnailFile,
} from "./blogUtils";

const AddBlog = () => {
  const { currentUser } = useAuth();
  const lockedAuthorName = currentUser?.user?.name || "";

  const catRef = useRef(null);
  const [isSlugManual, setIsSlugManual] = useState(false);

  const {
    register,
    control,
    reset,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      blogTitle: "",
      slug: "",
      blogDescription: "",
      content: "",
      category: "",
      visibility: "true",
      image: null,
      author: lockedAuthorName,
    },
  });

  // Keep locked author synced as soon as AuthProvider finishes loading
  useEffect(() => {
    if (lockedAuthorName) {
      setValue("author", lockedAuthorName);
    }
  }, [lockedAuthorName, setValue]);

  const watchedTitle = useWatch({ control, name: "blogTitle" });
  const watchedImage = useWatch({ control, name: "image" });

  // Auto-generate slug from title unless manually edited
  useEffect(() => {
    if (!isSlugManual) {
      setValue("slug", slugify(watchedTitle || ""), {
        shouldValidate: Boolean(watchedTitle),
      });
    }
  }, [watchedTitle, isSlugManual, setValue]);

  // Manage live thumbnail preview object URL without setState in effect (SSR-safe)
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

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: postBlog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-blogs"] });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.invalidateQueries({ queryKey: ["latestBlogs"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Blog posted successfully");
      setIsSlugManual(false);
      reset({
        blogTitle: "",
        slug: "",
        blogDescription: "",
        content: "",
        category: "",
        visibility: "true",
        image: null,
        author: lockedAuthorName,
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to post blog");
    },
  });

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const onSubmit = (data) => {
    mutation.mutate({
      ...data,
      author: lockedAuthorName,
      slug: slugify(data.slug || data.blogTitle),
    });
  };

  return (
    <>
      <div className="mb-5 w-fit">
        <Link
          href="/dashboard/blogs"
          className="text-lg flex items-center gap-3 font-bold hover:text-primary transition-colors"
        >
          <LuArrowLeft />
          Back to Blogs
        </Link>
      </div>

      <CatModal
        ref={catRef}
        onCategoryCreated={(created) => {
          if (created?._id) {
            setValue("category", created._id, { shouldValidate: true });
          }
        }}
      />

      <form
        className="grid lg:grid-cols-4 gap-5 items-start"
        onSubmit={handleSubmit(onSubmit)}
      >
        {/* Main Content Column */}
        <div className="fieldset lg:col-span-3 bg-base-200 border-base-300 rounded-box border p-5 max-lg:order-2">
          <label htmlFor="add-blog-title" className="label">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="add-blog-title"
            type="text"
            className="input w-full"
            placeholder="e.g. How to Grow Your Brand with Digital Marketing"
            {...register("blogTitle", {
              required: "Blog title is required",
              validate: (v) => v.trim().length > 0 || "Blog title cannot be empty",
            })}
          />
          {errors.blogTitle && (
            <p className="text-red-600 text-xs">{errors.blogTitle.message}</p>
          )}

          <div className="flex items-center justify-between mt-1">
            <label htmlFor="add-blog-slug" className="label">
              URL Slug <span className="text-red-600">*</span>
            </label>
            {isSlugManual && (
              <button
                type="button"
                className="btn btn-xs btn-ghost gap-1"
                onClick={() => {
                  setIsSlugManual(false);
                  setValue("slug", slugify(watchedTitle || ""), {
                    shouldValidate: true,
                  });
                }}
              >
                <LuRefreshCw className="size-3" />
                Auto-sync from title
              </button>
            )}
          </div>
          <input
            id="add-blog-slug"
            type="text"
            className="input w-full"
            placeholder="e.g. how-to-grow-your-brand-with-digital-marketing"
            {...register("slug", {
              required: "Slug is required",
              onChange: () => setIsSlugManual(true),
              validate: (v) =>
                slugify(v).length > 0 || "Please enter a valid URL slug",
            })}
          />
          {errors.slug && (
            <p className="text-red-600 text-xs">{errors.slug.message}</p>
          )}

          <label htmlFor="add-blog-description" className="label mt-1">
            Short Description <span className="text-red-600">*</span>
          </label>
          <textarea
            id="add-blog-description"
            rows={3}
            className="textarea w-full"
            placeholder="Write a short summary for this blog post"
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

          <label htmlFor="add-blog-content" className="label mt-1">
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
            disabled={mutation.isPending}
          >
            {mutation.isPending && (
              <span className="loading loading-spinner loading-sm" />
            )}
            Post Blog
          </button>
        </div>

        {/* Sidebar Column */}
        <div className="flex flex-col gap-5 max-lg:order-1 lg:sticky lg:top-20">
          {/* Locked Author */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label
              htmlFor="add-blog-author"
              className="label flex items-center justify-between"
            >
              <span>Author</span>
              <span className="text-xs opacity-60 flex items-center gap-1">
                <LuLock className="size-3" /> Locked
              </span>
            </label>
            <input
              id="add-blog-author"
              type="text"
              className="input w-full"
              placeholder="Loading author..."
              readOnly
              disabled
              value={lockedAuthorName}
            />
          </div>

          {/* Category */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label className="label" htmlFor="add-blog-category">
              Select a Category <span className="text-red-600">*</span>
            </label>
            <Controller
              name="category"
              control={control}
              rules={{ required: "Category is required" }}
              render={({ field }) => (
                <select
                  id="add-blog-category"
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
                id="add-visible"
                className="radio radio-xs radio-success"
                {...register("visibility", {
                  required: "Visibility is required",
                })}
              />
              <label htmlFor="add-visible" className="cursor-pointer">
                Visible (Published)
              </label>
            </div>
            <div className="flex gap-3 items-center">
              <input
                type="radio"
                value="false"
                id="add-hidden"
                className="radio radio-xs radio-warning"
                {...register("visibility", {
                  required: "Visibility is required",
                })}
              />
              <label htmlFor="add-hidden" className="cursor-pointer">
                Hidden (Draft)
              </label>
            </div>
            {errors.visibility && (
              <p className="text-red-600 text-xs">{errors.visibility.message}</p>
            )}
          </div>

          {/* Thumbnail */}
          <div className="fieldset bg-base-200 border-base-300 rounded-box border p-5">
            <label htmlFor="add-blog-image" className="label">
              Upload Blog Thumbnail <span className="text-red-600">*</span>
            </label>

            {previewUrl && (
              <div className="relative rounded-md overflow-hidden border border-base-300 mb-2">
                <img
                  src={previewUrl}
                  alt="Thumbnail preview"
                  className="w-full aspect-video object-cover"
                />
                <button
                  type="button"
                  className="btn btn-xs btn-circle btn-error absolute top-2 right-2"
                  title="Remove selected thumbnail"
                  onClick={() => setValue("image", null, { shouldValidate: true })}
                >
                  <LuX className="size-3.5" />
                </button>
              </div>
            )}

            <input
              id="add-blog-image"
              type="file"
              className="file-input w-full"
              accept="image/png, image/jpg, image/webp, image/avif, image/jpeg, image/gif"
              {...register("image", {
                validate: (files) =>
                  validateThumbnailFile(files, { required: true }),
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

export default AddBlog;

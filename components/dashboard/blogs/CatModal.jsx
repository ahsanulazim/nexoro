"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  LuClipboardPlus,
  LuLink2,
  LuPencil,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
} from "@/api/fetchCategory";
import { slugify } from "./blogUtils";

const CatModal = ({ ref, onCategoryCreated, closeOnCreate = true }) => {
  const queryClient = useQueryClient();
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const {
    register,
    control,
    reset,
    setValue,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      category: "",
      slug: "",
      description: "",
    },
  });

  const watchedCategory = useWatch({ control, name: "category" });

  // Auto-generate slug from category name while creating (unless manually edited)
  useEffect(() => {
    if (!editingCategory && !isSlugManual) {
      setValue("slug", slugify(watchedCategory || ""), {
        shouldValidate: Boolean(watchedCategory),
      });
    }
  }, [watchedCategory, editingCategory, isSlugManual, setValue]);

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const resetFormState = () => {
    setEditingCategory(null);
    setIsSlugManual(false);
    setConfirmDeleteId(null);
    reset({ category: "", slug: "", description: "" });
  };

  const handleClose = () => {
    ref?.current?.close?.();
    resetFormState();
  };

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category added successfully");
      const created = res?.category;
      resetFormState();
      if (created && onCategoryCreated) {
        onCategoryCreated(created);
      }
      if (closeOnCreate) {
        ref?.current?.close?.();
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add category");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-blogs"] });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      toast.success("Category updated successfully");
      resetFormState();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update category");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category deleted successfully");
      setConfirmDeleteId(null);
      if (editingCategory?._id === confirmDeleteId) {
        resetFormState();
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete category");
      setConfirmDeleteId(null);
    },
  });

  const startEdit = (cat) => {
    setEditingCategory(cat);
    setIsSlugManual(true);
    setConfirmDeleteId(null);
    reset({
      category: cat.category || "",
      slug: cat.slug || "",
      description: cat.description || "",
    });
  };

  const onSubmit = (data) => {
    const payload = {
      category: data.category.trim(),
      slug: slugify(data.slug || data.category),
      description: (data.description || "").trim(),
    };

    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <dialog ref={ref} className="modal" onCancel={resetFormState}>
      <div className="modal-box max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">
            {editingCategory ? "Edit Category" : "Manage Blog Categories"}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-sm btn-circle btn-ghost"
            aria-label="Close category modal"
          >
            <LuX className="size-4" />
          </button>
        </div>

        {/* Add / Edit Form */}
        <form
          className="fieldset bg-base-200/60 p-4 rounded-box border border-base-300"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {editingCategory
                ? `Editing "${editingCategory.category}"`
                : "Add a New Category"}
            </span>
            {editingCategory && (
              <button
                type="button"
                onClick={resetFormState}
                className="btn btn-xs btn-ghost"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <label htmlFor="cat-modal-name" className="label">
            Category Name <span className="text-red-600">*</span>
          </label>
          <label className="input w-full">
            <LuClipboardPlus className="opacity-50 size-4" />
            <input
              id="cat-modal-name"
              type="text"
              placeholder="e.g. Digital Marketing"
              {...register("category", {
                required: "Category name is required",
                validate: (v) =>
                  v.trim().length > 0 || "Category name cannot be empty",
              })}
            />
          </label>
          {errors.category && (
            <p className="text-red-600 text-xs">{errors.category.message}</p>
          )}

          <label htmlFor="cat-modal-slug" className="label">
            Slug <span className="text-red-600">*</span>
          </label>
          <label className="input w-full">
            <LuLink2 className="opacity-50 size-4" />
            <input
              id="cat-modal-slug"
              type="text"
              placeholder="e.g. digital-marketing"
              {...register("slug", {
                required: "Slug is required",
                onChange: () => setIsSlugManual(true),
                validate: (v) =>
                  slugify(v).length > 0 || "Enter a valid URL slug",
              })}
            />
          </label>
          {errors.slug && (
            <p className="text-red-600 text-xs">{errors.slug.message}</p>
          )}

          <label htmlFor="cat-modal-desc" className="label">
            Description
          </label>
          <textarea
            id="cat-modal-desc"
            className="w-full textarea"
            rows={2}
            placeholder="Write a short description for this category"
            {...register("description")}
          />

          <div className="flex gap-3 mt-3">
            <button
              type="submit"
              className="btn btn-success btn-sm grow"
              disabled={isSaving || (editingCategory && !isDirty)}
            >
              {isSaving && <span className="loading loading-spinner loading-xs" />}
              {editingCategory ? "Save Changes" : "Add Category"}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-ghost btn-sm"
            >
              Close
            </button>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-sm">
              Existing Categories ({categories.length})
            </h4>
          </div>

          {isCategoriesLoading ? (
            <div className="space-y-2">
              <div className="skeleton h-10 w-full" />
              <div className="skeleton h-10 w-full" />
            </div>
          ) : isCategoriesError ? (
            <p className="text-sm text-error">Failed to load categories.</p>
          ) : categories.length === 0 ? (
            <p className="text-sm opacity-60 text-center py-4">
              No categories created yet.
            </p>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {categories.map((cat) => {
                const blogCount = cat.blogCount || 0;
                const isConfirming = confirmDeleteId === cat._id;
                const isDeletingThis =
                  deleteMutation.isPending &&
                  deleteMutation.variables === cat._id;

                return (
                  <div
                    key={cat._id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border ${
                      editingCategory?._id === cat._id
                        ? "border-primary bg-primary/10"
                        : "border-base-300 bg-base-200/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm truncate">
                          {cat.category}
                        </span>
                        <span className="badge badge-xs badge-ghost">
                          /{cat.slug}
                        </span>
                        <span className="badge badge-xs badge-info badge-outline">
                          {blogCount} {blogCount === 1 ? "blog" : "blogs"}
                        </span>
                      </div>
                      {cat.description && (
                        <p className="text-xs opacity-60 truncate mt-0.5">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-xs btn-error"
                            disabled={isDeletingThis}
                            onClick={() => deleteMutation.mutate(cat._id)}
                          >
                            {isDeletingThis ? (
                              <span className="loading loading-spinner loading-xs" />
                            ) : (
                              "Confirm"
                            )}
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost"
                            title="Edit category"
                            onClick={() => startEdit(cat)}
                          >
                            <LuPencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost text-error"
                            title={
                              blogCount > 0
                                ? `Cannot delete: used by ${blogCount} blog(s)`
                                : "Delete category"
                            }
                            disabled={blogCount > 0}
                            onClick={() => setConfirmDeleteId(cat._id)}
                          >
                            <LuTrash2 className="size-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <form method="dialog" className="modal-backdrop" onSubmit={resetFormState}>
        <button>close</button>
      </form>
    </dialog>
  );
};

export default CatModal;

import api from "@/axios/axiosInstance";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const postBlog = async (blogData) => {
  try {
    const blogInfo = new FormData();
    blogInfo.append("author", blogData.author || "");
    blogInfo.append("title", blogData.blogTitle);
    if (blogData.slug?.trim()) {
      blogInfo.append("slug", blogData.slug.trim());
    }
    blogInfo.append("description", blogData.blogDescription);
    blogInfo.append("content", (blogData.content || "").replace(/&nbsp;/g, " "));
    blogInfo.append("category", blogData.category);
    blogInfo.append("visibility", String(blogData.visibility));
    blogInfo.append("folder", "blogs");

    const file =
      typeof File !== "undefined" && blogData.image instanceof File
        ? blogData.image
        : blogData.image?.[0];
    if (typeof File !== "undefined" && file instanceof File) {
      blogInfo.append("image", file);
    }

    const res = await api.post("/blogs", blogInfo, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to post blog"));
  }
};

export const fetchDashboardBlogs = async ({ queryKey }) => {
  try {
    const [_key, params = {}] = queryKey;
    const {
      page = 1,
      limit = 8,
      search = "",
      category = "",
      visibility = "all",
    } = typeof params === "number" ? { page: params } : params;

    const res = await api.get("/blogs/dashboard", {
      params: {
        page,
        limit,
        search: search || undefined,
        category: category || undefined,
        visibility: visibility || "all",
      },
    });
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to fetch blogs"));
  }
};

// Backward-compatible alias for dashboard callers
export const fetchBlogs = fetchDashboardBlogs;

export const fetchDashboardBlog = async (slug) => {
  try {
    const res = await api.get(`/blogs/dashboard/${encodeURIComponent(slug)}`);
    return res.data;
  } catch (error) {
    const err = new Error(getErrorMessage(error, "Failed to load blog"));
    err.status = error?.response?.status;
    throw err;
  }
};

export const fetchLatestBlogs = async (context) => {
  const exclude =
    typeof context === "string"
      ? context
      : Array.isArray(context?.queryKey)
        ? context.queryKey[1] || ""
        : "";

  const params = new URLSearchParams({ limit: "6" });
  if (exclude) {
    params.set("exclude", exclude);
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/blogs/latestBlogs?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to get latest articles");
  }

  return res.json();
};

export const fetchBlogsFrontend = async ({ queryKey }) => {
  const [_key, rawParams = 1] = queryKey;
  const {
    page = 1,
    limit = 8,
    search = "",
    category = "",
  } = typeof rawParams === "number" ? { page: rawParams } : rawParams;

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.set("search", search);
  if (category) params.set("category", category);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/blogs/allBlogs?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to load articles");
  }

  return res.json();
};

export const deleteBlog = async (arg) => {
  const id = typeof arg === "string" ? arg : arg?.id;
  try {
    const res = await api.delete(`/blogs/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to delete blog"));
  }
};

export const toggleBlogVisibility = async ({ id, visibility }) => {
  try {
    const res = await api.patch(`/blogs/${id}/visibility`, { visibility });
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to update visibility"));
  }
};

export const updateBlog = async (id, blogData) => {
  try {
    const blogInfo = new FormData();
    blogInfo.append("author", blogData.author || "");
    blogInfo.append("title", blogData.blogTitle);
    blogInfo.append("slug", blogData.slug);
    blogInfo.append("description", blogData.blogDescription);
    blogInfo.append("content", (blogData.content || "").replace(/&nbsp;/g, " "));
    blogInfo.append("category", blogData.category);
    blogInfo.append("visibility", String(blogData.visibility));
    blogInfo.append("folder", "blogs");

    const file =
      typeof File !== "undefined" && blogData.image instanceof File
        ? blogData.image
        : blogData.image?.[0];
    if (typeof File !== "undefined" && file instanceof File) {
      blogInfo.append("image", file);
    }

    const res = await api.put(`/blogs/${id}`, blogInfo, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to update blog"));
  }
};

export const uploadBlogInlineImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append("image", file);
    const res = await api.post("/blogs/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to upload inline image"));
  }
};

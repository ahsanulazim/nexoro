import { cache } from "react";
import { decodeRouteParam } from "@/lib/articleUtils";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

async function fetchServerJson(path, { revalidate = 300 } = {}) {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export const getServicesServer = cache(async () => {
  const data = await fetchServerJson("/services", { revalidate: 300 });
  return Array.isArray(data) ? data : [];
});

export const getServiceServer = cache(async (slug) => {
  if (!slug) return null;
  return fetchServerJson(`/services/${encodeURIComponent(slug)}`, {
    revalidate: 300,
  });
});

export const getPlansServer = cache(async (slug) => {
  if (!slug) return [];
  const data = await fetchServerJson(`/plans/${encodeURIComponent(slug)}`, {
    revalidate: 300,
  });
  return Array.isArray(data) ? data : null;
});

export const getCarouselPortfoliosServer = cache(async () => {
  return fetchServerJson("/portfolio/getportfolio/carousel", {
    revalidate: 300,
  });
});

export const getPortfolioCategoriesServer = cache(async () => {
  return fetchServerJson("/portfolio/categories", { revalidate: 300 });
});

export const getPortfoliosServer = cache(
  async ({ page = 1, category = "", search = "", limit = 12, exclude = "" } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (exclude) params.set("exclude", exclude);

    return fetchServerJson(`/portfolio/allPortfolios?${params.toString()}`, {
      revalidate: 300,
    });
  },
);

export const getPortfolioBySlugResultServer = cache(async (rawSlug) => {
  const slug = decodeRouteParam(rawSlug);
  if (!slug) return { status: 404, data: null };
  if (!API_BASE) return { status: 503, data: null };

  const res = await fetch(
    `${API_BASE}/portfolio/${encodeURIComponent(slug)}`,
    {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    },
  );

  if (res.status === 404) {
    return { status: 404, data: null };
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch portfolio (${res.status})`);
  }

  const data = await res.json();
  if (!data || (!data._id && !data.title)) {
    return { status: 404, data: null };
  }

  return { status: 200, data };
});

export const getPortfolioBySlugServer = cache(async (rawSlug) => {
  try {
    const { data } = await getPortfolioBySlugResultServer(rawSlug);
    return data;
  } catch {
    return null;
  }
});

export const getRelatedPortfoliosServer = cache(
  async ({ category = "", exclude = "", limit = 3 } = {}) => {
    const decodedExclude = decodeRouteParam(exclude).trim();
    const data = await getPortfoliosServer({
      page: 1,
      category,
      exclude: decodedExclude,
      limit,
    });
    const list = Array.isArray(data?.portfolios) ? data.portfolios : [];
    if (list.length >= limit || !category) return list;

    // Fallback: fill remaining slots with latest visible portfolios
    const fallback = await getPortfoliosServer({
      page: 1,
      exclude: decodedExclude,
      limit: limit + list.length,
    });
    const seen = new Set(list.map((p) => p._id));
    const extras = (fallback?.portfolios || []).filter((p) => !seen.has(p._id));
    return [...list, ...extras].slice(0, limit);
  },
);

export const getBlogsServer = cache(
  async ({ page = 1, limit = 8, search = "", category = "" } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) params.set("search", search);
    if (category) params.set("category", category);

    return fetchServerJson(`/blogs/allBlogs?${params.toString()}`, {
      revalidate: 60,
    });
  },
);

export const getCategoriesServer = cache(async () => {
  const data = await fetchServerJson("/category/allCategories", {
    revalidate: 60,
  });
  return Array.isArray(data) ? data : [];
});

export const getLatestBlogsServer = cache(async (excludeSlug = "") => {
  const params = new URLSearchParams({ limit: "6" });
  const decodedExclude = decodeRouteParam(excludeSlug).trim();
  if (decodedExclude) params.set("exclude", decodedExclude);

  const data = await fetchServerJson(`/blogs/latestBlogs?${params.toString()}`, {
    revalidate: 60,
  });
  return Array.isArray(data) ? data : [];
});

export const getBlogBySlugResultServer = cache(async (rawSlug) => {
  const slug = decodeRouteParam(rawSlug);
  if (!slug) return { status: 404, data: null };
  if (!API_BASE) return { status: 503, data: null };

  const res = await fetch(
    `${API_BASE}/blogs/getBlog/${encodeURIComponent(slug)}`,
    {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    },
  );

  if (res.status === 404) {
    return { status: 404, data: null };
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch article (${res.status})`);
  }

  const data = await res.json();
  if (!data || !data._id) {
    return { status: 404, data: null };
  }

  return { status: 200, data };
});

export const getBlogBySlugServer = cache(async (rawSlug) => {
  try {
    const { data } = await getBlogBySlugResultServer(rawSlug);
    return data;
  } catch {
    return null;
  }
});

export const getTeamServer = cache(async () => {
  const data = await fetchServerJson("/team", { revalidate: 600 });
  return Array.isArray(data) ? data : [];
});

export const getReviewsServer = cache(async () => {
  const data = await fetchServerJson("/reviews", { revalidate: 600 });
  return Array.isArray(data) ? data : [];
});

export const getClientsServer = cache(async () => {
  const data = await fetchServerJson("/clients", { revalidate: 600 });
  return Array.isArray(data) ? data : [];
});

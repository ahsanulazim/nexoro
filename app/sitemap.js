import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

async function safeFetchJson(url) {
  if (!process.env.NEXT_PUBLIC_API_BASE) return null;
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchAllPaginated(endpoint, dataKey) {
  const items = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= 20) {
    const separator = endpoint.includes("?") ? "&" : "?";
    const data = await safeFetchJson(
      `${process.env.NEXT_PUBLIC_API_BASE}${endpoint}${separator}page=${page}&limit=50`,
    );
    if (!data || !Array.isArray(data[dataKey])) break;
    items.push(...data[dataKey]);
    totalPages = Number(data.totalPages) || 1;
    page += 1;
  }

  return items;
}

export default async function sitemap() {
  const now = new Date();

  const staticRoutes = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/about-us`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/refund-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms-and-conditions`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const [services, blogs, portfolios] = await Promise.all([
    safeFetchJson(`${process.env.NEXT_PUBLIC_API_BASE}/services`),
    fetchAllPaginated("/blogs/allBlogs", "blogs"),
    fetchAllPaginated("/portfolio/allPortfolios", "portfolios"),
  ]);

  const serviceRoutes = Array.isArray(services)
    ? services
        .filter((s) => s?.slug)
        .map((service) => ({
          url: `${SITE_URL}/${encodeURIComponent(service.slug)}`,
          lastModified: service.updatedAt
            ? new Date(service.updatedAt)
            : now,
          changeFrequency: "weekly",
          priority: 0.85,
        }))
    : [];

  const blogRoutes = blogs
    .filter((b) => b?.slug)
    .map((blog) => ({
      url: `${SITE_URL}/articles/${encodeURIComponent(blog.slug)}`,
      lastModified: blog.updatedAt
        ? new Date(blog.updatedAt)
        : blog.added
          ? new Date(blog.added)
          : now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const portfolioRoutes = portfolios
    .filter((p) => p?.slug)
    .map((port) => ({
      url: `${SITE_URL}/portfolio/${encodeURIComponent(port.slug)}`,
      lastModified:
        port.updatedOn || port.updatedAt
          ? new Date(port.updatedOn || port.updatedAt)
          : port.added
            ? new Date(port.added)
            : now,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes, ...portfolioRoutes];
}

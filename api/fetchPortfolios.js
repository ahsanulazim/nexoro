import api from "@/axios/axiosInstance";

export const postPortfolio = async (portfolioData) => {
  const portfolioInfo = new FormData();
  portfolioInfo.append("author", portfolioData.author);
  portfolioInfo.append("title", portfolioData.portfolioTitle);
  portfolioInfo.append("description", portfolioData.portfolioDescription);
  portfolioInfo.append("content", portfolioData.content);
  portfolioInfo.append("carousel", portfolioData.carousel);
  portfolioInfo.append("service", portfolioData.service);
  if (portfolioData.subService !== "") {
    portfolioInfo.append("subService", portfolioData.subService);
  }
  portfolioInfo.append("visibility", portfolioData.visibility);
  portfolioInfo.append("folder", "portfolio");
  portfolioInfo.append("image", portfolioData.image[0]);

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/portfolio`, {
    method: "POST",
    body: portfolioInfo,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to Post Portfolio");
  }
  return data;
};

export const fetchPortfolios = async ({ queryKey }) => {
  const [_key, page = 1, category = ""] = queryKey;

  const res = await api.get("/portfolio/dashboard", {
    params: {
      page,
      limit: 10,
      ...(category ? { category } : {}),
    },
  });

  return res.data;
};

export const fetchDashboardPortfolio = async (slug) => {
  const res = await api.get(`/portfolio/dashboard/${encodeURIComponent(slug)}`);
  return res.data;
};

export const fetchCategories = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/portfolio/categories`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    throw new Error("Failed to Get Categories");
  }
  return res.json();
};

export const fetchPortfolioFrontend = async ({ queryKey }) => {
  const [_key, page = 1, category = "", search = ""] = queryKey;

  const params = new URLSearchParams({
    page: String(page),
    limit: "12",
  });
  if (category) params.set("category", category);
  if (search) params.set("search", search);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/portfolio/allPortfolios?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to Get Portfolios");
  }

  return res.json();
};

export const deletePortfolio = async ({ id, public_id }) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/portfolio/${id}`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ public_id }),
    },
  );
  if (!res.ok) {
    throw new Error("Failed to Delete Portfolio");
  }
  return res.json();
};

export const updatePortfolio = async (id, portfolioData) => {
  const portfolioInfo = new FormData();
  portfolioInfo.append("author", portfolioData.author);
  portfolioInfo.append("title", portfolioData.portfolioTitle);
  portfolioInfo.append("description", portfolioData.portfolioDescription);
  portfolioInfo.append(
    "content",
    portfolioData.content.replace(/&nbsp;/g, " "),
  );
  portfolioInfo.append("carousel", portfolioData.carousel);
  portfolioInfo.append("service", portfolioData.service);
  if (portfolioData.subService !== "") {
    portfolioInfo.append("subService", portfolioData.subService);
  }
  portfolioInfo.append("visibility", portfolioData.visibility);
  portfolioInfo.append("folder", "portfolio");
  if (portfolioData.image) {
    portfolioInfo.append("image", portfolioData.image[0]);
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/portfolio/updatePortfolio/${id}`,
    {
      method: "PUT",
      body: portfolioInfo,
    },
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to Update Portfolio");
  }
  return data;
};

export const portfolioCarousel = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/portfolio/getportfolio/carousel`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );
  if (!res.ok) {
    throw new Error("Failed to Get Portfolio Carousel");
  }
  return res.json();
};

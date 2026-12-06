export const SITE_URL = "https://nexorosolution.com";
export const SITE_NAME = "Nexoro Solution";
export const SITE_TAGLINE = "Creative Strategy that Drives Real Results";
export const SITE_DESCRIPTION =
  "Nexoro Solution is a full-service digital marketing, branding, web development, and creative design agency helping businesses accelerate growth with data-driven strategies.";
export const CONTACT_EMAIL = "contact@nexorosolution.com";
export const CONTACT_PHONE_BD = "+8801408431173";
export const CONTACT_PHONE_US = "+18707448416";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/Nexoro_Hero.jpg`;
export const SITE_LOGO = `${SITE_URL}/assets/nexoro_logo.png`;

export const SOCIAL_LINKS = [
  "https://www.facebook.com/nexorosolution",
  "https://www.instagram.com/nexorosolution",
  "https://www.upwork.com/agencies/1948679868712020249",
  "https://www.threads.com/@nexorosolution",
  "https://www.tiktok.com/@nexoro.solution",
];

export const NOINDEX_ROBOTS = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export const INDEX_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

export function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateDescription(text = "", maxLength = 160) {
  const clean = stripHtml(text);
  if (!clean) return SITE_DESCRIPTION;
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 3).trimEnd()}...`;
}

export function buildPageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  imageAlt = `${SITE_NAME} — ${SITE_TAGLINE}`,
  type = "website",
  keywords,
  noIndex = false,
  openGraph = {},
  twitter = {},
} = {}) {
  const canonicalUrl = absoluteUrl(path);
  const ogImage = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`;

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex ? NOINDEX_ROBOTS : INDEX_ROBOTS,
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
      ...openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
      ...twitter,
    },
  };
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: SITE_LOGO,
    description: SITE_DESCRIPTION,
    email: CONTACT_EMAIL,
    sameAs: SOCIAL_LINKS,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: CONTACT_PHONE_BD,
        contactType: "customer service",
        email: CONTACT_EMAIL,
        areaServed: "Worldwide",
        availableLanguage: ["English", "Bengali"],
      },
      {
        "@type": "ContactPoint",
        telephone: CONTACT_PHONE_US,
        contactType: "sales",
        email: CONTACT_EMAIL,
        areaServed: "Worldwide",
        availableLanguage: ["English"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressRegion: "Khulna, Bagerhat-9300",
      addressCountry: "BD",
    },
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO,
      },
    },
  };
}

export function getBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function getBlogPostingSchema(blog) {
  const url = absoluteUrl(`/articles/${blog.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: truncateDescription(blog.description || blog.content, 200),
    image: [absoluteUrl(blog.image || DEFAULT_OG_IMAGE)],
    datePublished: blog.added ? new Date(blog.added).toISOString() : undefined,
    dateModified:
      blog.updatedOn || blog.updatedAt
        ? new Date(blog.updatedOn || blog.updatedAt).toISOString()
        : blog.added
          ? new Date(blog.added).toISOString()
          : undefined,
    author: {
      "@type": "Person",
      name: blog.author || `${SITE_NAME} Team`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection:
      typeof blog.category === "string"
        ? blog.category
        : blog.category?.category || "Digital Marketing",
    url,
  };
}

export function getServiceSchema(service, plans = []) {
  const url = absoluteUrl(`/${service.slug}`);
  const offers = Array.isArray(plans)
    ? plans.map((plan) => ({
        "@type": "Offer",
        name: plan.planName,
        price: Number(plan.price) || 0,
        priceCurrency: "USD",
        url,
        availability: "https://schema.org/InStock",
      }))
    : [];

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: truncateDescription(service.longDes || service.shortDes, 240),
    url,
    image: absoluteUrl(service.coverImage || DEFAULT_OG_IMAGE),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(offers.length > 0 ? { offers } : {}),
  };
}

export function getCreativeWorkSchema(portfolio) {
  const url = absoluteUrl(`/portfolio/${portfolio.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: portfolio.title,
    description: truncateDescription(portfolio.description || portfolio.content, 200),
    image: absoluteUrl(portfolio.image || DEFAULT_OG_IMAGE),
    url,
    datePublished: portfolio.added ? new Date(portfolio.added).toISOString() : undefined,
    creator: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

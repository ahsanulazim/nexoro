export const FALLBACK_ARTICLE_IMAGE = "/assets/No_Image_Available.jpg";

/**
 * Deterministically formats dates in Asia/Dhaka timezone on both server & client
 * to prevent timezone drift and hydration mismatches.
 */
export const formatArticleDate = (dateInput, { includeTime = false } = {}) => {
  if (!dateInput) return "—";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "—";

  const options = {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" } : {}),
  };

  return new Intl.DateTimeFormat("en-BD", options).format(date);
};

/**
 * Estimates reading time in minutes from rich HTML content.
 */
export const estimateReadingTime = (html = "") => {
  if (typeof html !== "string" || !html.trim()) return 1;
  const plainText = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) return 1;
  const wordCount = plainText.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
};

/**
 * Safely decodes a Next.js dynamic route segment (handles Bangla / Unicode slugs)
 * so calling encodeURIComponent later never double-encodes percent sequences.
 */
export const decodeRouteParam = (param = "") => {
  if (typeof param !== "string") return "";
  try {
    return decodeURIComponent(param);
  } catch {
    return param;
  }
};

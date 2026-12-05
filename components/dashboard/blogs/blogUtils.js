export const MAX_THUMBNAIL_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const MAX_INLINE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

/**
 * Generates a URL-safe slug matching backend normalization (Unicode friendly).
 */
export const slugify = (input = "") => {
  if (typeof input !== "string") return "";
  return input
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]+/gu, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

/**
 * Returns true if Quill HTML contains no visible text and no embedded images.
 */
export const isRichTextEmpty = (html = "") => {
  if (typeof html !== "string") return true;
  if (/<img\b[^>]*src=/i.test(html)) return false;
  const plain = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00A0/g, " ")
    .trim();
  return plain.length === 0;
};

/**
 * Safely extracts the first File from a FileList, Array, or single File (SSR-safe).
 */
export const extractFirstFile = (files) => {
  if (!files) return null;
  if (typeof File !== "undefined" && files instanceof File) return files;
  if (typeof files === "object" && "length" in files && files.length > 0) {
    return files[0] || null;
  }
  return null;
};

/**
 * Validates thumbnail FileList for react-hook-form.
 */
export const validateThumbnailFile = (files, { required = false } = {}) => {
  const file = extractFirstFile(files);
  if (!file) {
    return required ? "Blog thumbnail image is required" : true;
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG, PNG, WEBP, AVIF, or GIF images are allowed";
  }
  if (file.size > MAX_THUMBNAIL_SIZE_BYTES) {
    return "Image file size must be 2MB or less";
  }
  return true;
};

"use client";

import { useState } from "react";
import Image from "next/image";
import { FALLBACK_ARTICLE_IMAGE } from "@/lib/articleUtils";

const isOptimizedHost = (url = "") =>
  url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

const ArticleCoverImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = !failed && src ? src : FALLBACK_ARTICLE_IMAGE;

  return (
    <figure className="relative w-full aspect-video mb-6 overflow-hidden rounded-xl bg-base-200 border border-base-content/10">
      <Image
        src={resolvedSrc}
        alt={alt || "Article cover image"}
        fill
        preload
        unoptimized={!isOptimizedHost(resolvedSrc)}
        sizes="(max-width: 1024px) 100vw, 75vw"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </figure>
  );
};

export default ArticleCoverImage;

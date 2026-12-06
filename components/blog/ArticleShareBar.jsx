"use client";

import { useState } from "react";
import { LuCheck, LuLink2, LuShare2 } from "react-icons/lu";
import { FaFacebookF, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { toast } from "react-toastify";

const ArticleShareBar = ({ title = "" }) => {
  const [copied, setCopied] = useState(false);

  const getUrl = () =>
    typeof window !== "undefined" ? window.location.href : "";

  const handleCopy = async () => {
    const url = getUrl();
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Article link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const openShare = (platform) => {
    const url = encodeURIComponent(getUrl());
    const text = encodeURIComponent(title);
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
    };
    const target = shareUrls[platform];
    if (target) {
      window.open(target, "_blank", "noopener,noreferrer,width=640,height=520");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-base-content/75 mr-1">
        <LuShare2 className="size-4" />
        Share:
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="btn btn-xs sm:btn-sm btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50 gap-1.5"
        aria-label="Copy article link"
      >
        {copied ? (
          <>
            <LuCheck className="size-3.5 text-success" />
            Copied
          </>
        ) : (
          <>
            <LuLink2 className="size-3.5" />
            Copy Link
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => openShare("facebook")}
        className="btn btn-xs sm:btn-sm btn-square btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50"
        aria-label="Share on Facebook"
        title="Share on Facebook"
      >
        <FaFacebookF className="size-3.5" />
      </button>

      <button
        type="button"
        onClick={() => openShare("linkedin")}
        className="btn btn-xs sm:btn-sm btn-square btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50"
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
      >
        <FaLinkedinIn className="size-3.5" />
      </button>

      <button
        type="button"
        onClick={() => openShare("x")}
        className="btn btn-xs sm:btn-sm btn-square btn-ghost bg-base-100 border border-base-content/10 hover:border-main/50"
        aria-label="Share on X"
        title="Share on X"
      >
        <FaXTwitter className="size-3.5" />
      </button>
    </div>
  );
};

export default ArticleShareBar;

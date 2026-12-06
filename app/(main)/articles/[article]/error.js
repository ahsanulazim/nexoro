"use client";

import Link from "next/link";
import { LuArrowLeft, LuRotateCcw, LuTriangleAlert } from "react-icons/lu";
import TitleBanner from "@/components/ui/TitleBanner";

const ArticleError = ({ reset }) => {
  return (
    <main>
      <TitleBanner
        as="p"
        subtitle="Articles"
        subtitleHref="/articles"
        breadcrumbLabel="Error"
      >
        Unable to Load Article
      </TitleBanner>

      <div className="max-w-[1426px] mx-auto px-5 py-16">
        <div className="max-w-lg mx-auto bg-base-300 border border-base-content/10 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-error/15 text-error flex items-center justify-center mx-auto">
            <LuTriangleAlert className="size-6" />
          </div>
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-base-content/75">
            We couldn&apos;t load this article right now. Please try again in a
            moment.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="btn btn-sm btn-primary btn-nexoro-primary gap-1.5"
            >
              <LuRotateCcw className="size-4" />
              Try Again
            </button>
            <Link href="/articles" className="btn btn-sm btn-outline gap-1.5">
              <LuArrowLeft className="size-4" />
              Back to Articles
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ArticleError;

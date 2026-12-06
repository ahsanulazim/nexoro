"use client";

import Link from "next/link";
import { LuArrowLeft, LuRotateCcw, LuTriangleAlert } from "react-icons/lu";
import TitleBanner from "@/components/ui/TitleBanner";

const PortfolioDetailError = ({ reset }) => {
  return (
    <main>
      <TitleBanner
        as="p"
        subtitle="Portfolio"
        subtitleHref="/portfolio"
        breadcrumbLabel="Error"
      >
        Unable to Load Project
      </TitleBanner>

      <div className="max-w-[1426px] mx-auto px-5 py-16">
        <div className="max-w-lg mx-auto bg-base-300 border border-base-content/10 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-error/15 text-error flex items-center justify-center mx-auto">
            <LuTriangleAlert className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-base-content/75">
            We couldn&apos;t load this portfolio project right now. Please try
            again in a moment.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="btn btn-sm btn-primary btn-nexoro-primary rounded-full gap-1.5"
            >
              <LuRotateCcw className="size-4" aria-hidden="true" />
              Try Again
            </button>
            <Link
              href="/portfolio"
              className="btn btn-sm btn-outline rounded-full gap-1.5"
            >
              <LuArrowLeft className="size-4" aria-hidden="true" />
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PortfolioDetailError;

"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { LuArrowLeft, LuRotateCcw } from "react-icons/lu";
import { fetchDashboardPortfolio } from "@/api/fetchPortfolios";
import EditPortfolio from "./EditPortfolio";

const EditPortfolioLoader = ({ slug }) => {
  const {
    data: workData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dashboard-portfolio", slug],
    queryFn: () => fetchDashboardPortfolio(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="grid lg:grid-cols-4 gap-5 items-start">
        <div className="lg:col-span-3 bg-base-200 rounded-box p-5 space-y-4">
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-64 w-full" />
        </div>
        <div className="bg-base-200 rounded-box p-5 space-y-4">
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !workData?._id) {
    return (
      <div className="bg-base-200 border border-base-300 rounded-box p-8 text-center space-y-4">
        <p className="text-error font-medium">
          {error?.response?.data?.message ||
            error?.message ||
            "Portfolio not found."}
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="btn btn-sm btn-primary btn-nexoro-primary gap-1.5"
          >
            <LuRotateCcw className="size-4" />
            Retry
          </button>
          <Link href="/dashboard/portfolio" className="btn btn-sm btn-outline gap-1.5">
            <LuArrowLeft className="size-4" />
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  return <EditPortfolio work={workData} />;
};

export default EditPortfolioLoader;

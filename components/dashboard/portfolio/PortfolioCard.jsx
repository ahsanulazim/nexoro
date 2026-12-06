"use client";

import { useState } from "react";
import { LuCalendar, LuEyeOff, LuTrash2 } from "react-icons/lu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Link from "next/link";
import { deletePortfolio } from "@/api/fetchPortfolios";
import Image from "next/image";
import moment from "moment";
import { FALLBACK_ARTICLE_IMAGE } from "@/lib/articleUtils";

const isOptimizedHost = (url = "") =>
  url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

const PortfolioCard = ({ portfolio, client }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: deletePortfolio,
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ["portfolios"] });
      const previousQueries = queryClient.getQueriesData({
        queryKey: ["portfolios"],
      });

      previousQueries.forEach(([key, oldData]) => {
        if (!oldData) return;
        if (Array.isArray(oldData)) {
          queryClient.setQueryData(
            key,
            oldData.filter((port) => port._id !== id),
          );
        } else if (Array.isArray(oldData.portfolios)) {
          queryClient.setQueryData(key, {
            ...oldData,
            portfolios: oldData.portfolios.filter((port) => port._id !== id),
          });
        }
      });

      return { previousQueries };
    },
    onError: (err, _variables, context) => {
      toast.error(err.message);
      context?.previousQueries?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSuccess: () => {
      toast.success("Portfolio deleted successfully");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolios"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const handleDelete = (id, public_id) => {
    mutation.mutate({ id, public_id });
  };

  const slug = encodeURIComponent(portfolio?.slug || "");
  const href = `${!client ? "/dashboard" : ""}/portfolio/${slug}`;
  const imageSrc =
    !imgFailed && portfolio?.image ? portfolio.image : FALLBACK_ARTICLE_IMAGE;
  const serviceTitle =
    typeof portfolio?.service === "string"
      ? portfolio.service
      : portfolio?.service?.title || "Uncategorized";

  return (
    <div className="card bg-base-300 border border-base-content/10 overflow-hidden">
      <Link href={href} className="block relative aspect-video bg-base-200">
        {!client && portfolio?.visibility === false && (
          <span className="badge badge-warning badge-sm gap-1 absolute top-2.5 left-2.5 z-10">
            <LuEyeOff className="size-3" aria-hidden="true" />
            Hidden
          </span>
        )}
        <Image
          fill
          unoptimized={!isOptimizedHost(imageSrc)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          src={imageSrc}
          alt={portfolio?.title || "Portfolio thumbnail"}
          onError={() => setImgFailed(true)}
        />
      </Link>
      <div className="card-body gap-2">
        <Link href={href} className="flex flex-col gap-1.5">
          <div className="badge bg-main text-white border-none badge-sm">
            {serviceTitle}
          </div>
          <h3 className="card-title lg:text-lg line-clamp-1">
            {portfolio?.title}
          </h3>
          {!client && (
            <>
              <p className="whitespace-nowrap text-sm">
                by{" "}
                <span className="link link-hover link-info">
                  {portfolio?.author || "Unknown"}
                </span>
              </p>
              <p className="flex items-center gap-2 opacity-60 text-xs">
                <LuCalendar aria-hidden="true" />
                {portfolio?.added ? moment(portfolio.added).fromNow() : "—"}
              </p>
            </>
          )}
        </Link>
        {!client && (
          <div className="pt-2">
            <button
              type="button"
              className="btn btn-sm btn-error"
              onClick={() => handleDelete(portfolio._id, portfolio.public_id)}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>{" "}
                  Deleting
                </>
              ) : (
                <>
                  <LuTrash2 aria-hidden="true" /> Delete
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioCard;

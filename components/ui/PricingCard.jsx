"use client";

import addToCart from "@/lib/addToCart";
import Link from "next/link";

const PricingCard = ({ title, price, benefits, id, slug, serviceTitle }) => {
  const handleCartTracking = () => {
    addToCart({
      id,
      name: title,
      category: serviceTitle,
      price,
      quantity: 1,
    });
  };

  return (
    <article className="card bg-base-300 shadow-sm">
      <div className="card-body">
        <span className="badge badge-xs badge-warning hidden">
          Most Popular
        </span>
        <div className="flex justify-between flex-col lg:flex-row">
          <h3 className="text-xl lg:text-2xl xl:text-3xl">{title}</h3>
          <span className="font-semibold text-3xl lg:text-xl">${price}</span>
        </div>
        <div className="mt-4 xl:mt-6">
          <Link
            href={`/cart/${slug}/${id}`}
            onClick={handleCartTracking}
            className="btn btn-block btn-primary rounded-full border-none bg-linear-to-r from-main via-main-light to-main bg-size-[200%_200%] animate-gradient"
          >
            Choose Plan
          </Link>
        </div>
        <ul className="mt-6 flex flex-col gap-2 text-xs grow">
          {benefits.map((benefit, i) => (
            <li key={i}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4 me-2 inline-block text-success"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
};

export default PricingCard;

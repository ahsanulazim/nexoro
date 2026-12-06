"use client";

import Marquee from "react-fast-marquee";
import ReviewCard from "./ReviewCard";
import { useQuery } from "@tanstack/react-query";
import { fetchReview } from "@/api/fetchReview";

const ReviewMarquee = ({ direction, initialReviews = [] }) => {
  const { data: reviews } = useQuery({
    queryKey: ["reviews"],
    queryFn: fetchReview,
    initialData:
      Array.isArray(initialReviews) && initialReviews.length > 0
        ? initialReviews
        : undefined,
  });

  return (
    <Marquee
      gradient={true}
      gradientColor="#15191e"
      autoFill={true}
      direction={direction}
    >
      {reviews?.map((review, index) => (
        <ReviewCard
          controller={false}
          className="bg-base-100 max-xs:w-2xs w-sm mr-4 min-h-44"
          key={review._id || `${review.clientName}-${index}`}
          review={review}
        />
      ))}
    </Marquee>
  );
};

export default ReviewMarquee;

"use client";

import { useQuery } from "@tanstack/react-query";
import HeroCard from "./HeroCard";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { fetchServices } from "@/api/fetchServices";
import HeroCardSkeleton from "./skeleton/HeroCardSkeleton";

const HeroMarquee = ({ initialServices = [] }) => {
  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: fetchServices,
    initialData:
      Array.isArray(initialServices) && initialServices.length > 0
        ? initialServices
        : undefined,
  });

  return (
    <Carousel
      additionalTransfrom={0}
      arrows={false}
      autoPlay
      autoPlaySpeed={3000}
      centerMode={false}
      className=""
      dotListClass=""
      draggable
      focusOnSelect={false}
      infinite
      itemClass=""
      keyBoardControl
      minimumTouchDrag={80}
      pauseOnHover
      renderArrowsWhenDisabled={false}
      renderButtonGroupOutside={false}
      renderDotsOutside={false}
      responsive={{
        desktop: {
          breakpoint: {
            max: 3000,
            min: 1024,
          },
          items: 4,
          partialVisibilityGutter: 40,
        },
        mobile: {
          breakpoint: {
            max: 464,
            min: 0,
          },
          items: 1,
          partialVisibilityGutter: 30,
        },
        tablet: {
          breakpoint: {
            max: 1024,
            min: 464,
          },
          items: 2,
          partialVisibilityGutter: 30,
        },
      }}
      rewind={false}
      rewindWithAnimation={false}
      rtl={false}
      shouldResetAutoplay
      showDots={false}
      sliderClass=""
      slidesToSlide={1}
      swipeable
    >
      {isLoading
        ? Array.from({ length: 6 }).map((_, i) => <HeroCardSkeleton key={i} />)
        : services?.map((service) => (
            <HeroCard key={service._id || service.title} service={service} />
          ))}
    </Carousel>
  );
};

export default HeroMarquee;

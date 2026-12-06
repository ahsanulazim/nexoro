"use client";

import GradText from "../ui/GradText";
import PortfolioCard from "../ui/PortfolioCard";
import { useQuery } from "@tanstack/react-query";
import { fetchServices } from "@/api/fetchServices";
import Link from "next/link";

const Portfolio = ({ initialServices = [] }) => {
  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: fetchServices,
    initialData:
      Array.isArray(initialServices) && initialServices.length > 0
        ? initialServices
        : undefined,
  });

  return (
    <section className="bg-base-300" id="services">
      <div className="max-w-[1426px] px-5 py-20 mx-auto z-10">
        <div className="max-w-4xl mx-auto mb-10">
          <h2 className="text-center text-3xl sm:text-4xl md:text-5xl font-semibold text-balance">
            Nexoro Solution Offers a Full Suite of{" "}
            <GradText>Digital Services</GradText>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? (
            <p className="col-span-full text-center">Loading services...</p>
          ) : (
            services
              ?.slice(0, 6)
              .map((service) => (
                <PortfolioCard
                  key={service._id || service.title}
                  service={service}
                />
              ))
          )}
        </div>
        <div className="mt-10 flex justify-center">
          <Link
            href="/services"
            className="btn btn-primary btn-nexoro-primary rounded-full"
          >
            View All Services
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;

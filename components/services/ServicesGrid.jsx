"use client";

import { fetchServices } from "@/api/fetchServices";
import PortfolioCard from "@/components/ui/PortfolioCard";
import { useQuery } from "@tanstack/react-query";

const ServicesGrid = ({ initialServices }) => {
  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: fetchServices,
    initialData:
      Array.isArray(initialServices) && initialServices.length > 0
        ? initialServices
        : undefined,
  });

  if (isLoading) {
    return <p className="text-center">Loading services...</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {services?.map((service) => (
        <PortfolioCard key={service._id || service.slug || service.title} service={service} />
      ))}
    </div>
  );
};

export default ServicesGrid;

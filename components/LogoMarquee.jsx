"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import Marquee from "react-fast-marquee";

const LogoMarquee = ({ initialClients = [] }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const clientData = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE}/clients`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );
      return clientData.json();
    },
    initialData:
      Array.isArray(initialClients) && initialClients.length > 0
        ? initialClients
        : undefined,
  });

  const logos = Array.isArray(data)
    ? data.filter((slider) => slider.slider === true)
    : [];

  return (
    <Marquee autoFill={true}>
      {isLoading || error ? (
        <div className="w-3xs h-24 skeleton mr-10"></div>
      ) : (
        logos.map((logo) => (
          <Image
            className="max-w-32 sm:max-w-40 xl:max-w-60 max-h-14 w-auto h-14 object-contain mr-10"
            width={160}
            height={56}
            src={logo.logo}
            alt={logo.company ? `${logo.company} logo` : "Client logo"}
            key={logo._id || logo.company}
            draggable={false}
          />
        ))
      )}
    </Marquee>
  );
};

export default LogoMarquee;

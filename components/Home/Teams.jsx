"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import GradText from "../ui/GradText";
import TeamCard from "../ui/TeamCard";
import { fetchMembers } from "@/api/fetchTeam";
import TeamCardSkeleton from "../dashboard/skeleton/TeamCardSkeleton";

const Teams = ({ initialTeam = [] }) => {
  const { data: team, isLoading } = useQuery({
    queryKey: ["team"],
    queryFn: fetchMembers,
    initialData:
      Array.isArray(initialTeam) && initialTeam.length > 0
        ? initialTeam
        : undefined,
  });

  return (
    <section className="relative overflow-hidden">
      <Image
        src="/assets/s2-bg-shape.webp"
        alt=""
        aria-hidden="true"
        width={1920}
        height={300}
        sizes="100vw"
        className="absolute top-0 left-0 w-full h-auto -z-1 rotate-180 pointer-events-none"
      />
      <div className="max-w-[1426px] px-5 py-10 lg:py-20 mx-auto z-10">
        <div className="max-w-4xl mx-auto mb-10">
          <h2 className="text-center text-3xl sm:text-4xl md:text-5xl font-semibold text-balance">
            Meet The Team That Makes <GradText>The Magic</GradText> Happen
          </h2>
        </div>
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 lg:gap-10">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <TeamCardSkeleton key={i} />
              ))
            : team?.map((member) => (
                <TeamCard
                  key={member._id || member.memberName}
                  member={member}
                />
              ))}
        </div>
      </div>
      <Image
        src="/assets/s2-bg-shape.webp"
        alt=""
        aria-hidden="true"
        width={1920}
        height={300}
        sizes="100vw"
        className="absolute bottom-0 left-0 w-full h-auto -z-1 pointer-events-none"
      />
    </section>
  );
};

export default Teams;

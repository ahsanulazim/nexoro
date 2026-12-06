import Image from "next/image";
import { LuBriefcaseBusiness, LuBuilding } from "react-icons/lu";

const TeamCard = ({ member }) => {
  return (
    <article className="hover-3d">
      <div className="card bg-base-300 shadow-sm">
        <figure>
          <Image
            width={400}
            height={400}
            sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="w-full h-auto"
            src={member.profilePic}
            alt={`${member.memberName} — ${member.role || "Team Member"} at Nexoro Solution`}
          />
        </figure>
        <div className="card-body">
          <h3 className="card-title text-lg">{member.memberName}</h3>
          <div>
            <p className="flex items-center gap-2">
              <LuBriefcaseBusiness aria-hidden="true" /> {member.role}
            </p>
            <p className="flex items-center gap-2">
              <LuBuilding aria-hidden="true" />
              Nexoro Solution
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TeamCard;

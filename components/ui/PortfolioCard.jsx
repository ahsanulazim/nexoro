import { LuFolder, LuShoppingBasket } from "react-icons/lu";
import Link from "next/link";
import Image from "next/image";

const PortfolioCard = ({ service }) => {
  const serviceHref = `/${service.slug}`;

  return (
    <article className="serviceCard card bg-base-100 rounded-xl">
      <Link href={serviceHref} className="p-5 pb-0 block">
        <Image
          width={500}
          height={500}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain rounded-lg w-full h-auto"
          src={
            service.coverImage
              ? service.coverImage
              : "/assets/No_Image_Available.jpg"
          }
          alt={service.title || "Nexoro Solution Service"}
        />
      </Link>
      <div className="card-body">
        <Link href={serviceHref}>
          <h3 className="card-title max-xs:text-sm">{service.title}</h3>
        </Link>
        <div className="card-actions">
          <Link
            href={serviceHref}
            className="btn max-xs:btn-sm rounded-full btn-primary btn-nexoro-primary"
          >
            <LuShoppingBasket aria-hidden="true" /> Get Now
          </Link>
          <Link
            href={`/portfolio?category=${service._id}`}
            className="btn max-xs:btn-sm rounded-full"
            data-theme="light"
          >
            <LuFolder aria-hidden="true" /> Portfolio
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PortfolioCard;

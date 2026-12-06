import Link from "next/link";
import { LuHouse } from "react-icons/lu";

const Breadcrums = ({ children, subtitle, subtitleHref }) => {
  const subtitlePath =
    subtitleHref ||
    (subtitle
      ? `/${subtitle.trim().toLowerCase().replace(/\s+/g, "-")}`
      : null);

  return (
    <nav
      aria-label="Breadcrumb"
      className="breadcrumbs max-w-full text-xs sm:text-sm"
    >
      <ul>
        <li>
          <Link href="/" aria-label="Home" className="hover:text-main-light">
            <LuHouse className="size-4" aria-hidden="true" />
          </Link>
        </li>
        {subtitle && subtitlePath && (
          <li>
            <Link href={subtitlePath} className="hover:text-main-light">
              {subtitle}
            </Link>
          </li>
        )}
        <li aria-current="page">
          <span className="inline-block max-w-[180px] sm:max-w-sm md:max-w-md truncate opacity-85">
            {children}
          </span>
        </li>
      </ul>
    </nav>
  );
};

export default Breadcrums;

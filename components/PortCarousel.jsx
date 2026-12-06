import moment from "moment";
import Image from "next/image";
import Link from "next/link";

const PortCarousel = ({ port }) => {
  const titleElement = port.slug ? (
    <Link
      href={`/portfolio/${port.slug}`}
      className="hover:text-main transition-colors"
    >
      <h3 className="text-3xl font-bold">{port.title}</h3>
    </Link>
  ) : (
    <h3 className="text-3xl font-bold">{port.title}</h3>
  );

  return (
    <article className="relative">
      <Image
        src={port.image}
        alt={port.title || "Nexoro Solution Portfolio Project"}
        width={1200}
        height={675}
        sizes="(max-width: 1426px) 100vw, 1426px"
        className="w-full m-auto rounded-xl aspect-video object-cover"
      />
      <div className="sm:absolute w-full sm:bottom-0 sm:p-6 text-gray-900 mt-5">
        <div className="bg-white rounded-lg p-5 gap-5 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between sm:shadow-lg">
          {titleElement}
          <div className="flex max-xs:flex-col xs:items-center gap-3 xs:gap-10">
            <div>
              <p className="opacity-50 text-sm">Published Date</p>
              <p className="font-semibold">
                {port.added ? (
                  <time dateTime={new Date(port.added).toISOString()}>
                    {moment(port.added).format("MMMM YYYY")}
                  </time>
                ) : (
                  "—"
                )}
              </p>
            </div>
            <div>
              <p className="opacity-50 text-sm">Services</p>
              <p className="font-semibold">{port.serviceTitle}</p>
            </div>
            {port.subServiceTitle && (
              <div>
                <p className="opacity-50 text-sm">Category</p>
                <p className="font-semibold">{port.subServiceTitle}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default PortCarousel;

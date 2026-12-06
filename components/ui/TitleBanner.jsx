import Image from "next/image";
import Breadcrums from "./Breadcrums";

const TitleBanner = ({
  children,
  subtitle,
  subtitleHref,
  breadcrumbLabel,
  headingAs,
  as,
}) => {
  const HeadingTag = headingAs || as || "h1";

  return (
    <section className="min-h-64 xs:min-h-72 lg:min-h-88 pt-24 pb-10 flex flex-col justify-center relative overflow-hidden isolate">
      <Image
        src="/assets/Fractal-Glass.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        aria-hidden="true"
        className="object-cover object-center -z-20"
      />
      <div
        aria-hidden="true"
        className="h-20 xs:h-24 lg:h-36 absolute top-0 inset-x-0 bg-linear-to-t from-transparent to-gray-950 -z-10 pointer-events-none"
      />
      <div className="w-full max-w-[1426px] mx-auto px-5 flex flex-col items-center">
        <HeadingTag className="text-2xl sm:text-3xl lg:text-5xl font-semibold text-balance text-center mb-3 line-clamp-2">
          {children}
        </HeadingTag>
        <Breadcrums subtitle={subtitle} subtitleHref={subtitleHref}>
          {breadcrumbLabel ?? children}
        </Breadcrums>
      </div>
    </section>
  );
};

export default TitleBanner;

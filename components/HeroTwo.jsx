"use client";

import Image from "next/image";
import Link from "next/link";
import { IoIosArrowForward } from "react-icons/io";
import { FaStar } from "react-icons/fa6";
import { IoArrowForwardCircle } from "react-icons/io5";
import HeroMarquee from "./HeroMarquee";

const HeroTwo = ({ initialServices = [] }) => {
  return (
    <section className="relative overflow-hidden isolate pt-28 md:pt-40">
      <Image
        src="/hero.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        aria-hidden="true"
        className="object-cover object-center -z-10"
      />
      <div className="hero mb-10 md:mb-20">
        <div className="hero-content text-center">
          <div>
            <span
              className="badge md:badge-lg rounded-full mb-2 md:mb-5 shadow-md"
              data-theme="light"
            >
              <span className="font-black">5</span>
              <FaStar className="text-yellow-500" aria-hidden="true" />
              Rated By Thousands
            </span>
            <h1 className="text-4xl sm:text-6xl lg:text-8xl font-bold text-balance heroTitle">
              Creative Strategy that Drives Real Results
            </h1>
            <div className="py-6 md:text-lg max-w-3xl mx-auto heroDes">
              <p className="text-balance">
                We&apos;re a team of experts who&apos;ve been delivering digital
                success for more than a decade.
              </p>
              <p className="text-balance">
                Discover why businesses trust us to drive their growth.
              </p>
            </div>

            <div className="max-xs:mt-5 flex flex-wrap items-center justify-center gap-2">
              <Link href="/pricing" className="btn sm:btn-lg btn-nexoro">
                Get Started{" "}
                <IoArrowForwardCircle
                  className="size-8 sm:size-11"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/portfolio"
                className="btn sm:btn-lg btn-link no-underline text-white hover:text-main shadow-none portBtn"
              >
                Portfolio{" "}
                <IoIosArrowForward
                  className="size-5 text-main"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-[1426px] mx-auto px-5 -mb-5">
        <HeroMarquee initialServices={initialServices} />
      </div>
    </section>
  );
};

export default HeroTwo;

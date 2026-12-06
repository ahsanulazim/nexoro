"use client";

import Image from "next/image";
import Link from "next/link";
import { TbGridDots } from "react-icons/tb";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { currentUser } = useAuth();
  const isLoggedIn = !!currentUser?.success;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 w-full z-20 transition-colors ${
        scrolled ? "bg-base-300 shadow-md" : "bg-transparent"
      }`}
    >
      <div className="navbar w-full max-w-[1426px] mx-auto py-5">
        <div className="navbar-start">
          <div className="mx-2 flex-1 px-2">
            <Link href="/" aria-label="Nexoro Solution Home" className="inline-block">
              <Image
                width={144}
                height={52}
                className="w-full max-w-36 h-auto"
                src="/assets/nexoro_logo.png"
                alt="Nexoro Solution Logo"
                preload
              />
            </Link>
          </div>
        </div>
        <nav
          aria-label="Main navigation"
          className="navbar-center hidden lg:flex"
        >
          <ul className="menu menu-lg font-semibold menu-horizontal px-1">
            <li className="dots-before dots-after">
              <Link href="/">Home</Link>
            </li>
            <li className="dots-after">
              <Link href="/services">Services</Link>
            </li>
            <li className="dots-after">
              <Link href="/pricing">Pricing</Link>
            </li>
            <li className="dots-after">
              <Link href="/articles">Articles</Link>
            </li>
            <li>
              <Link href="/portfolio">Portfolio</Link>
            </li>
            <li className="dots-before dots-after">
              {isLoggedIn ? (
                <Link href="/dashboard" className="text-primary font-bold">
                  Dashboard
                </Link>
              ) : (
                <Link href="/login">Account</Link>
              )}
            </li>
          </ul>
        </nav>
        <div className="navbar-end">
          <Link
            href="/#contact"
            className="btn bg-main border-main text-white hover:bg-main-dark hover:border-main-dark rounded-full shadow-none"
          >
            Contact
          </Link>
          <div className="flex-none lg:hidden">
            <label
              htmlFor="my-drawer-2"
              aria-label="Open navigation menu"
              className="btn btn-square btn-ghost"
            >
              <TbGridDots className="size-6" aria-hidden="true" />
            </label>
          </div>
        </div>
      </div>
    </header>
  );
}

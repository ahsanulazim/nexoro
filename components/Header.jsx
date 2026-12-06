"use client";

import Link from "next/link";
import Footer from "./Footer";
import Navbar from "./Navbar";
import DrawerNav from "./drawer/DrawerNav";
import { useAuth } from "@/context/AuthProvider";

export default function Header({ children }) {
  const { currentUser } = useAuth();
  const isLoggedIn = !!currentUser?.success;

  const navItem = [
    {
      title: "Home",
      link: "/",
    },
    {
      title: "Services",
      link: "/services",
    },
    {
      title: "Pricing",
      link: "/pricing",
    },
    {
      title: "Articles",
      link: "/articles",
    },
    {
      title: "Portfolio",
      link: "/portfolio",
    },
    {
      title: "About Us",
      link: "/about-us",
    },
  ];

  return (
    <div className="drawer drawer-end">
      <input id="my-drawer-2" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col">
        <Navbar />
        {children}
        <Footer />
      </div>
      <div className="drawer-side z-50">
        <label
          htmlFor="my-drawer-2"
          aria-label="Close navigation menu"
          className="drawer-overlay"
        ></label>
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col bg-base-200 min-h-full w-80 p-4"
        >
          <ul className="menu p-0 w-full grow">
            {navItem.map((item) => (
              <DrawerNav key={item.title} link={item.link}>
                {item.title}
              </DrawerNav>
            ))}
          </ul>
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="btn btn-primary bg-main border-main hover:bg-main-dark hover:border-main-dark w-full rounded-md shadow-none font-bold"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="btn btn-primary bg-main border-main hover:bg-main-dark hover:border-main-dark w-full rounded-md shadow-none font-bold"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}

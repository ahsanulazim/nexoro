import Image from "next/image";
import Link from "next/link";
import {
  FaFacebook,
  FaInstagram,
  FaThreads,
  FaTiktok,
  FaUpwork,
} from "react-icons/fa6";
import FooterYear from "./FooterYear";
import { CONTACT_EMAIL, CONTACT_PHONE_BD, CONTACT_PHONE_US } from "@/lib/seo";

const Footer = () => {
  return (
    <footer className="bg-base-200">
      <div className="footer sm:footer-horizontal text-base-content p-10 px-5 max-w-[1426px] mx-auto">
        <aside>
          <Link href="/" aria-label="Nexoro Solution Home">
            <Image
              width={144}
              height={52}
              src="/assets/nexoro_logo.png"
              alt="Nexoro Solution Logo"
              className="max-w-36 h-auto"
            />
          </Link>
          <p>Creative strategy that drives real results</p>
          <div className="grid grid-flow-col gap-4 mt-2">
            <a
              href="https://www.facebook.com/nexorosolution"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nexoro Solution on Facebook"
            >
              <FaFacebook className="size-6 hover:text-main" aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/nexorosolution"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nexoro Solution on Instagram"
            >
              <FaInstagram className="size-6 hover:text-main" aria-hidden="true" />
            </a>
            <a
              href="https://www.upwork.com/agencies/1948679868712020249"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nexoro Solution on Upwork"
            >
              <FaUpwork className="size-6 hover:text-main" aria-hidden="true" />
            </a>
            <a
              href="https://www.threads.com/@nexorosolution"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nexoro Solution on Threads"
            >
              <FaThreads className="size-6 hover:text-main" aria-hidden="true" />
            </a>
            <a
              href="https://www.tiktok.com/@nexoro.solution"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nexoro Solution on TikTok"
            >
              <FaTiktok className="size-6 hover:text-main" aria-hidden="true" />
            </a>
          </div>
        </aside>
        <nav aria-label="Quick Links">
          <h2 className="footer-title">Quick Links</h2>
          <Link href="/services" className="link link-hover">
            Services
          </Link>
          <Link href="/pricing" className="link link-hover">
            Pricing
          </Link>
          <Link href="/articles" className="link link-hover">
            Articles
          </Link>
          <Link href="/portfolio" className="link link-hover">
            Portfolio
          </Link>
        </nav>
        <nav aria-label="Company">
          <h2 className="footer-title">Company</h2>
          <Link href="/about-us" className="link link-hover">
            About us
          </Link>
          <Link href="/privacy-policy" className="link link-hover">
            Privacy Policy
          </Link>
          <Link href="/refund-policy" className="link link-hover">
            Refund Policy
          </Link>
          <Link href="/terms-and-conditions" className="link link-hover">
            Terms and Conditions
          </Link>
        </nav>
        <nav aria-label="Contact Information">
          <h2 className="footer-title">Contact</h2>
          <a href={`tel:${CONTACT_PHONE_BD}`} className="link link-hover">
            {CONTACT_PHONE_BD}
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="link link-hover">
            {CONTACT_EMAIL}
          </a>
          <p>Khulna, Bagerhat-9300</p>
          <a href={`tel:${CONTACT_PHONE_US}`} className="link link-hover">
            {CONTACT_PHONE_US}
          </a>
          <p>Dhaka, Bangladesh</p>
        </nav>
      </div>
      <FooterYear />
    </footer>
  );
};

export default Footer;

import Image from "next/image";
import Link from "next/link";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: {
    default: "Account",
    template: "%s | Nexoro Solution",
  },
  robots: NOINDEX_ROBOTS,
};

const AuthLayout = ({ children }) => {
  return (
    <main>
      <div className="p-5 sm:p-10">
        <Link href="/" className="inline-block">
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
      <div className="p-5 pt-0 md:pb-5">{children}</div>
    </main>
  );
};

export default AuthLayout;

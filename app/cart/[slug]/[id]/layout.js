import FooterYear from "@/components/FooterYear";
import Image from "next/image";
import Link from "next/link";

const CartDetailLayout = ({ children }) => {
  return (
    <div className="min-h-dvh flex flex-col justify-between">
      <header className="p-5 sm:px-10">
        <Link href="/" className="block max-w-fit">
          <Image
            width={144}
            height={52}
            className="w-full max-w-36 h-auto"
            src="/assets/nexoro_logo.png"
            alt="Nexoro Solution Logo"
          />
        </Link>
      </header>
      <main className="flex-1">{children}</main>
      <footer>
        <FooterYear />
      </footer>
    </div>
  );
};

export default CartDetailLayout;

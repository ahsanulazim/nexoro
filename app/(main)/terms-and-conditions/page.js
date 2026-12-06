import JsonLd from "@/components/seo/JsonLd";
import GradText from "@/components/ui/GradText";
import TitleBanner from "@/components/ui/TitleBanner";
import {
  buildPageMetadata,
  CONTACT_EMAIL,
  CONTACT_PHONE_BD,
  getBreadcrumbSchema,
} from "@/lib/seo";
import { LuMail, LuPhone } from "react-icons/lu";

export const metadata = buildPageMetadata({
  title: "Terms and Conditions",
  description:
    "Read the Nexoro Solution Terms and Conditions outlining service scope, client responsibilities, payment terms, revisions, delivery timelines, and intellectual property rights.",
  path: "/terms-and-conditions",
});

const TermsAndConditionsPage = () => {
  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms and Conditions", path: "/terms-and-conditions" },
        ])}
      />
      <TitleBanner>Terms and Conditions</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="mb-10">
          <h2 className="text-3xl lg:text-5xl font-semibold text-center mb-3 text-balance max-w-xl mx-auto">
            Nexoro Solution <GradText>Terms and Conditions</GradText>
          </h2>
          <p className="text-center">
            <b>Last Updated:</b> <time dateTime="2025-11-20">20 November 2025</time>
          </p>
        </div>
        <div className="bg-base-300 p-5 md:p-10 rounded-xl">
          <p className="mb-6">
            Welcome to Nexoro Solution, a professional digital marketing agency
            providing a wide range of digital services. By accessing our website
            and purchasing our services, you agree to the following Terms &amp;
            Conditions.
          </p>
          <ol className="pl-10 space-y-6 *:list-decimal *:text-2xl *:font-semibold">
            <li>
              Services We Provide
              <ul className="mt-2 pl-5 space-y-1 *:font-normal *:text-base *:list-disc text-gray-400">
                <li>Social Media Management</li>
                <li>Paid Advertising (Facebook, Instagram, Google Ads)</li>
                <li>Branding &amp; Logo Design</li>
                <li>Graphic Design</li>
                <li>Marketing Strategy &amp; Consultancy</li>
                <li>Website &amp; Funnel Setup</li>
              </ul>
            </li>
            <li>
              Client Responsibilities
              <p className="font-normal text-base text-gray-400 mt-2">
                Clients must provide accurate information, submit necessary
                materials, respond on time, and follow professional
                communication.
              </p>
            </li>
            <li>
              Payment Terms
              <p className="font-normal text-base text-gray-400 mt-2">
                Full payment must be made before project start. Monthly services
                require advance payment. Additional custom work requires extra
                charges.
              </p>
            </li>
            <li>
              Revisions
              <p className="font-normal text-base text-gray-400 mt-2">
                Packages include limited revisions. Extra revisions cost
                additional fees. Revisions do not include redesign unless
                agreed.
              </p>
            </li>
            <li>
              Project Delivery Timeline
              <p className="font-normal text-base text-gray-400 mt-2">
                Timeline begins after receiving all required materials. Client
                delays extend delivery.
              </p>
            </li>
            <li>
              Intellectual Property Rights
              <p className="font-normal text-base text-gray-400 mt-2">
                Final design rights transfer to the client upon full payment.
                Source files are provided only if included or purchased. Nexoro
                Solution may showcase completed work in its portfolio unless
                requested otherwise.
              </p>
            </li>
            <li>
              Confidentiality
              <p className="font-normal text-base text-gray-400 mt-2">
                All client information remains confidential.
              </p>
            </li>
            <li>
              Termination of Services
              <p className="font-normal text-base text-gray-400 mt-2">
                Service may be terminated for unpaid dues, violations, abuse, or
                unresponsiveness. No refund is issued in such cases.
              </p>
            </li>
            <li>
              Limitation of Liability
              <p className="font-normal text-base text-gray-400 mt-2">
                Nexoro Solution is not responsible for third-party platform
                issues, copyrighted materials provided by clients, or indirect
                business losses.
              </p>
            </li>
            <li>
              Contact Information
              <ul className="mt-2 space-y-1 *:font-normal *:text-base *:text-gray-400">
                <li className="flex items-center gap-2">
                  <LuMail aria-hidden="true" />
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="hover:text-main transition-colors"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <LuPhone aria-hidden="true" />
                  <a
                    href={`tel:${CONTACT_PHONE_BD}`}
                    className="hover:text-main transition-colors"
                  >
                    {CONTACT_PHONE_BD}
                  </a>
                </li>
              </ul>
            </li>
          </ol>
        </div>
      </div>
    </main>
  );
};

export default TermsAndConditionsPage;

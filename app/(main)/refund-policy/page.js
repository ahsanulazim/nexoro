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
  title: "Refund Policy",
  description:
    "Review the Nexoro Solution Refund Policy covering eligibility, non-refundable situations, digital deliverables, partial refunds, and processing timelines.",
  path: "/refund-policy",
});

const RefundPolicyPage = () => {
  return (
    <main>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Refund Policy", path: "/refund-policy" },
        ])}
      />
      <TitleBanner>Refund Policy</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="mb-10">
          <h2 className="text-3xl lg:text-5xl font-semibold text-center mb-3 text-balance max-w-xl mx-auto">
            Nexoro Solution <GradText>Refund</GradText> Policy
          </h2>
          <p className="text-center">
            <b>Last Updated:</b> <time dateTime="2025-11-20">20 November 2025</time>
          </p>
        </div>

        <div className="bg-base-300 p-5 md:p-10 rounded-xl">
          <ol className="pl-10 space-y-6 *:list-decimal *:text-2xl *:font-semibold">
            <li>
              When Refund is Allowed
              <p className="font-normal text-base text-gray-400 mt-2">
                Refund may be provided if work has not started or if delivery
                fails (unless delay is caused by the client).
              </p>
            </li>
            <li>
              Non-Refundable Situations
              <p className="font-normal text-base text-gray-400 mt-2">
                No refund after work begins, design dissatisfaction,
                unresponsiveness, or scope changes.
              </p>
            </li>
            <li>
              Digital Product Refund
              <p className="font-normal text-base text-gray-400 mt-2">
                No refund for delivered digital files such as logos, templates,
                or brand kits.
              </p>
            </li>
            <li>
              Partial Refund
              <p className="font-normal text-base text-gray-400 mt-2">
                May be issued case-by-case. Nexoro Solution retains rights to
                unfinished work unless fully paid.
              </p>
            </li>
            <li>
              Refund Processing Timeline
              <p className="font-normal text-base text-gray-400 mt-2">
                Approved refunds are processed within 5–10 business days.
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

export default RefundPolicyPage;

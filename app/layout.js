import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import MyProvider from "@/context/MyProvider";
import { Bounce, ToastContainer } from "react-toastify";
import QueryProvider from "@/query/QueryProvider";
import { GoogleTagManager } from "@next/third-parties/google";
import FacebookPixel from "@/components/FacebookPixel";
import AuthProvider from "@/context/AuthProvider";
import {
  DEFAULT_OG_IMAGE,
  INDEX_ROBOTS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/seo";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  keywords: [
    "Nexoro Solution",
    "digital marketing agency",
    "social media marketing",
    "branding and logo design",
    "graphic design agency",
    "web development",
    "SEO services",
    "paid advertising",
    "creative strategy",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  robots: INDEX_ROBOTS,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1920,
        height: 1146,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/assets/nexoro_logo_icon.png", type: "image/png" },
    ],
    apple: [{ url: "/assets/nexoro_logo_icon.png", type: "image/png" }],
  },
  category: "business",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      {process.env.NEXT_PUBLIC_GTM_ID && (
        <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      )}
      <body
        className={`${spaceGrotesk.variable} font-space-grotesk antialiased`}
      >
        <QueryProvider>
          <AuthProvider>
            <MyProvider>
              <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                transition={Bounce}
              />
              {children}
            </MyProvider>
          </AuthProvider>
        </QueryProvider>
        <FacebookPixel />
      </body>
    </html>
  );
}

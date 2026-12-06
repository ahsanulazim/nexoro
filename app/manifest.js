import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export default function manifest() {
  return {
    name: SITE_NAME,
    short_name: "Nexoro",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#15191e",
    theme_color: "#8000ff",
    icons: [
      {
        src: "/assets/nexoro_logo_icon.png",
        sizes: "413x400",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

import Anime from "@/animation/Anime";
import Fab from "@/components/Fab";
import Header from "@/components/Header";
import JsonLd from "@/components/seo/JsonLd";
import { getOrganizationSchema, getWebSiteSchema } from "@/lib/seo";

export default function MainLayout({ children }) {
  return (
    <Anime>
      <JsonLd data={getOrganizationSchema()} />
      <JsonLd data={getWebSiteSchema()} />
      <Fab />
      <Header>{children}</Header>
    </Anime>
  );
}

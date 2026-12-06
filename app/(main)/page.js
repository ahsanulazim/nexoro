import ClientLogo from "@/components/ClientLogo";
import HeroTwo from "@/components/HeroTwo";
import Contact from "@/components/Home/Contact";
import Portfolio from "@/components/Home/Portfolio";
import Review from "@/components/Home/Review";
import Teams from "@/components/Home/Teams";
import Works from "@/components/Home/Works";
import {
  buildPageMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/seo";
import {
  getCarouselPortfoliosServer,
  getClientsServer,
  getReviewsServer,
  getServicesServer,
  getTeamServer,
} from "@/lib/serverApi";

export const metadata = buildPageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
  imageAlt: `${SITE_NAME} — ${SITE_TAGLINE}`,
});

export default async function HomePage() {
  const [services, clients, carouselPortfolios, team, reviews] =
    await Promise.all([
      getServicesServer(),
      getClientsServer(),
      getCarouselPortfoliosServer(),
      getTeamServer(),
      getReviewsServer(),
    ]);

  return (
    <main>
      <HeroTwo initialServices={services} />
      <ClientLogo initialClients={clients} />
      <Portfolio initialServices={services} />
      <Works initialPortfolios={carouselPortfolios} />
      <Teams initialTeam={team} />
      <Contact />
      <Review initialReviews={reviews} />
    </main>
  );
}

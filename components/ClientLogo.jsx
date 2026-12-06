import LogoMarquee from "./LogoMarquee";

export default function ClientLogo({ initialClients = [] }) {
  return (
    <section data-theme="light" aria-label="Trusted client brands">
      <div className="py-10 sm:py-14">
        <LogoMarquee initialClients={initialClients} />
      </div>
    </section>
  );
}

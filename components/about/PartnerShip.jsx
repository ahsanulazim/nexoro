import ClientLogo from "../ClientLogo";
import GradText from "../ui/GradText";

const PartnerShip = ({ initialClients }) => {
  return (
    <>
      <section data-theme="light">
        <div className="max-w-[1426px] mx-auto pt-10 px-5">
          <p className="text-main text-center font-bold sm:text-lg">
            A True Partnership
          </p>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-balance text-center">
            We work hand-in-hand with our clients to turn ideas into{" "}
            <GradText>Real Results</GradText>
          </h2>
        </div>
      </section>
      <ClientLogo initialClients={initialClients} />
    </>
  );
};

export default PartnerShip;

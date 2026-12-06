import Marquee from "react-fast-marquee";

const MarketingMarquee = () => {
  return (
    <Marquee autoFill={true} aria-hidden="true">
      <span className="text-[300px] font-semibold opacity-5 block">
        Digital Marketing
      </span>
      <span className="text-[300px] font-semibold opacity-5 block">
        Graphic Design
      </span>
    </Marquee>
  );
};

export default MarketingMarquee;

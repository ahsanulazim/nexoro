import { FaWhatsapp } from "react-icons/fa6";

const Fab = () => {
  return (
    <a
      href="https://wa.me/8801408431173"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Nexoro Solution on WhatsApp"
      className="fab btn btn-lg btn-circle btn-primary bg-main border-main"
    >
      <FaWhatsapp aria-hidden="true" />
    </a>
  );
};

export default Fab;

const FooterYear = () => {
  return (
    <div className="footer sm:footer-horizontal footer-center bg-purple-700 text-base-content p-3">
      <p>
        Copyright © {new Date().getFullYear()} - All rights reserved by Nexoro
        Solution
      </p>
    </div>
  );
};

export default FooterYear;

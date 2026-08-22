const Footer = () => {
  return (
    <footer className="bg-white border-top mt-auto py-3">
      <div className="container text-center text-secondary small">
        © {new Date().getFullYear()} LMS Platform. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
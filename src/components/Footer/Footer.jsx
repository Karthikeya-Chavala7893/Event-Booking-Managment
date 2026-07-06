import './Footer.css';

const Footer = () => (
  <footer className="footer" role="contentinfo">
    <div className="container footer__inner">
      <div className="footer__brand">
        <span className="footer__brand-icon">🎓</span>
        <span className="footer__brand-name">CampusEvents</span>
      </div>
      <p className="footer__tagline">
        Empowering students and faculty to discover academic excellence and innovative gatherings.
      </p>
      <div className="footer__links">
        <a href="#" className="footer__link">Support</a>
        <a href="#" className="footer__link">Privacy Policy</a>
        <a href="#" className="footer__link">Campus Directory</a>
        <a href="#" className="footer__link">Terms of Service</a>
      </div>
      <p className="footer__copy">
        © 2024 University Department of Academic Excellence. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;

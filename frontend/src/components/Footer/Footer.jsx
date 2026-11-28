import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiInstagram,
  FiTwitter,
  FiYoutube,
  FiLinkedin,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCheckCircle,
} from "react-icons/fi";
import { useToast } from "../../context/ToastContext";
import "./Footer.css";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | error | success
  const [feedback, setFeedback] = useState("");
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!isValid) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    setStatus("success");
    setFeedback("Email validated locally. Newsletter API is not connected yet.");
    setEmail("");
    showToast("Newsletter email validated for preview.", "success");
  };

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-logo">
            <span className="logo-mark" aria-hidden="true" />
            <span>AETHER</span>
          </Link>
          <p className="footer-description">
            An international atelier curating precision audio hardware,
            mechanical timepieces, architectural desk instruments, and optical
            systems.
          </p>
          <div className="social-row">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="social-btn"
            >
              <FiInstagram size={17} />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X Twitter"
              className="social-btn"
            >
              <FiTwitter size={17} />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="social-btn"
            >
              <FiYoutube size={17} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="social-btn"
            >
              <FiLinkedin size={17} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Navigation</h4>
          <ul className="footer-links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/products">Shop Catalog</Link>
            </li>
            <li>
              <Link to="/products?filter=new">New Releases</Link>
            </li>
            <li>
              <Link to="/about">About Atelier</Link>
            </li>
            <li>
              <Link to="/contact">Contact Us</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Client Concierge</h4>
          <ul className="footer-support">
            <li>
              <FiMail size={15} />
              <span>concierge@aether.studio</span>
            </li>
            <li>
              <FiPhone size={15} />
              <span>+1 (415) 890-4410</span>
            </li>
            <li>
              <FiMapPin size={15} />
              <span>Zurich · Tokyo · Tashkent</span>
            </li>
            <li className="support-hours">Mon – Sat · 09:00 – 20:00</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Private Dispatch</h4>
          <p className="footer-newsletter-copy">
            Receive limited edition drops, design essays, and private archive
            access.
          </p>
          <form onSubmit={handleSubscribe} className="footer-form" noValidate>
            <div className="footer-input-wrap">
              <input
                type="email"
                placeholder="name@domain.com"
                aria-label="Email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== "idle") {
                    setStatus("idle");
                    setFeedback("");
                  }
                }}
              />
              <button type="submit" aria-label="Subscribe">
                <FiArrowRight size={16} />
              </button>
            </div>
            {feedback && (
              <p
                className={`footer-feedback ${
                  status === "error" ? "is-error" : "is-success"
                }`}
              >
                {status === "success" && <FiCheckCircle size={13} />}
                <span>{feedback}</span>
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} AETHER Atelier. All rights reserved.</p>
        <div className="footer-legal">
          <Link to="/about">Craftsmanship</Link>
          <Link to="/contact">Warranty & Support</Link>
          <Link to="/profile">Account</Link>
        </div>
      </div>
    </footer>
  );
}

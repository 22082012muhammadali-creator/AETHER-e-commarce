import { Link } from "react-router-dom";
import { FiArrowRight, FiAward, FiCpu, FiGlobe } from "react-icons/fi";
import { createFallbackImage } from "../../utils/formatters";
import "./About.css";

const ATELIER_IMAGE =
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=85";

export default function About() {
  return (
    <div className="about-page">
      <div className="container">
        <header className="about-hero">
          <span className="eyebrow">Our Philosophy</span>
          <h1 className="section-title">
            Designed to Endure. Engineered Without Compromise.
          </h1>
          <p className="about-lead">
            AETHER is an international industrial curation house uniting acoustic
            precision, Swiss mechanical horology, and architectural desk
            instruments under a single roof.
          </p>
        </header>

        <div className="about-banner">
          <img
            src={ATELIER_IMAGE}
            alt="AETHER Precision Hardware Craftsmanship"
            onError={(e) => {
              e.currentTarget.src = createFallbackImage("AETHER ATELIER");
            }}
          />
        </div>

        <div className="about-pillars">
          <article className="pillar-card">
            <FiCpu size={24} />
            <h3>Material Honesty</h3>
            <p>
              Every object in our archive relies on CNC-machined 6063 aluminum,
              Grade-5 titanium, sapphire glass, and vegetable-tanned leather.
            </p>
          </article>

          <article className="pillar-card">
            <FiAward size={24} />
            <h3>Certified Provenance</h3>
            <p>
              We partner directly with independent workshops in Zurich,
              Copenhagen, Tokyo, and Milan—backed by our 5-year warranty.
            </p>
          </article>

          <article className="pillar-card">
            <FiGlobe size={24} />
            <h3>Global Dispatch</h3>
            <p>
              Insured express fulfillment from regional hubs ensures numbered
              releases arrive calibrated and ready for daily studio work.
            </p>
          </article>
        </div>

        <div className="about-cta">
          <div>
            <h2>Explore the Current Collection</h2>
            <p>32+ precision objects ready for immediate dispatch.</p>
          </div>
          <Link to="/products" className="btn btn-primary btn-lg">
            <span>Browse Catalog</span>
            <FiArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}

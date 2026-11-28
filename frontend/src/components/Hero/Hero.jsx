import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { FiArrowRight, FiCompass } from "react-icons/fi";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import MagneticButton from "../MagneticButton/MagneticButton";
import { createFallbackImage } from "../../utils/formatters";
import "./Hero.css";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85";

export default function Hero() {
  const heroRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: "power3.out",
      });

      gsap.from(".hero-media-frame", {
        scale: 0.95,
        opacity: 0,
        duration: 1,
        delay: 0.18,
        ease: "power3.out",
      });
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section ref={heroRef} className="hero-section">
      <div className="hero-ambient-glow" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-content">
          <span className="eyebrow hero-stagger">Autumn / Winter Edition</span>

          <h1 className="hero-title hero-stagger">
            Objects Engineered for{" "}
            <span className="hero-accent">Quiet Mastery.</span>
          </h1>

          <p className="hero-description hero-stagger">
            Curated acoustic instruments, titanium horology, and architectural
            workspace essentials crafted to elevate every daily ritual.
          </p>

          <div className="hero-cta-row hero-stagger">
            <MagneticButton>
              <Link to="/products" className="btn btn-primary btn-lg">
                <span>Shop Collection</span>
                <FiArrowRight size={17} />
              </Link>
            </MagneticButton>

            <Link to="/about" className="btn btn-secondary btn-lg">
              <FiCompass size={17} />
              <span>Explore Atelier</span>
            </Link>
          </div>

          <div className="hero-metrics hero-stagger">
            <div className="metric-item">
              <strong>32+</strong>
              <span>Curated Objects</span>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <strong>5-Yr</strong>
              <span>Atelier Warranty</span>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <strong>48h</strong>
              <span>Express Dispatch</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-media-frame">
            <img
              src={HERO_IMAGE}
              alt="Aether Studio One ANC Flagship Headphones"
              className="hero-image"
              onError={(e) => {
                e.currentTarget.src = createFallbackImage("AETHER STUDIO ONE");
              }}
            />
            <div className="hero-image-overlay" />

            <Link to="/products/aet-01" className="hero-spotlight-card">
              <div>
                <span className="spotlight-tag">Flagship Drop</span>
                <h3>Aether Studio One ANC</h3>
              </div>
              <div className="spotlight-price">
                <strong>$449</strong>
                <span>Inspect</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

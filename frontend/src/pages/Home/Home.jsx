import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiCheckCircle,
  FiShield,
} from "react-icons/fi";
import Hero from "../../components/Hero/Hero";
import CategoryCard from "../../components/CategoryCard/CategoryCard";
import ProductGrid from "../../components/ProductGrid/ProductGrid";
import ProductCard from "../../components/ProductCard/ProductCard";
import { categories } from "../../data/categories";
import { brands } from "../../data/brands";
import { productService } from "../../services/productService";
import { useToast } from "../../context/ToastContext";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { createFallbackImage } from "../../utils/formatters";
import "./Home.css";

const PROMO_IMAGE =
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85";

export default function Home() {
  const carouselRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState({
    status: "idle",
    message: "",
  });
  const { showToast } = useToast();
  const prefersReduced = useReducedMotion();

  const catalog = productService.getSnapshot();
  const featuredProducts = catalog.filter((p) => p.isFeatured).slice(0, 8);
  const trendingProducts = catalog.filter((p) => p.isTrending);

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const distance = Math.min(carouselRef.current.clientWidth * 0.78, 680);
    carouselRef.current.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterState({
        status: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }
    setNewsletterState({
      status: "success",
      message:
        "Email validated locally. Newsletter API integration is not connected yet.",
    });
    setNewsletterEmail("");
    showToast("Newsletter email validated for preview.", "success");
  };

  return (
    <div className="home-page">
      <Hero />

      {/* Featured Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Disciplines</span>
              <h2 className="section-title">Featured Categories</h2>
            </div>
            <Link to="/products" className="btn btn-secondary">
              <span>All Categories</span>
              <FiArrowRight size={16} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Atelier Selection</span>
              <h2 className="section-title">Featured Objects</h2>
            </div>
            <Link to="/products" className="btn btn-secondary">
              <span>View Full Catalog</span>
              <FiArrowRight size={16} />
            </Link>
          </div>

          <ProductGrid products={featuredProducts} columns={4} />
        </div>
      </section>

      {/* Trending Carousel */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">In Motion</span>
              <h2 className="section-title">Trending Now</h2>
            </div>
            <div className="carousel-controls">
              <button
                type="button"
                className="carousel-btn"
                onClick={() => scrollCarousel("prev")}
                aria-label="Scroll left"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="carousel-btn"
                onClick={() => scrollCarousel("next")}
                aria-label="Scroll right"
              >
                <FiChevronRight size={20} />
              </button>
            </div>
          </div>

          <div ref={carouselRef} className="trending-track">
            {trendingProducts.map((product, index) => (
              <div key={product.id} className="trending-slide">
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Promotional Banner */}
      <section className="section">
        <div className="container">
          <motion.div
            className="editorial-banner"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="editorial-banner-content">
              <span className="eyebrow">Limited Release · Series IV</span>
              <h2>Lumen M-Series Optical Architecture</h2>
              <p>
                Machined from a single billet of magnesium alloy with brass
                controls and a 60MP full-frame sensor. Engineered for silent
                street and studio photography.
              </p>
              <div className="editorial-banner-actions">
                <Link to="/products/aet-27" className="btn btn-primary btn-lg">
                  <span>Inspect Rangefinder</span>
                  <FiArrowRight size={17} />
                </Link>
                <Link
                  to="/products?category=Photography"
                  className="btn btn-secondary btn-lg"
                >
                  Explore Optics
                </Link>
              </div>
            </div>

            <div className="editorial-banner-media">
              <img
                src={PROMO_IMAGE}
                alt="Lumen M-Series Rangefinder Camera"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = createFallbackImage("LUMEN OPTICS");
                }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Brands Showcase */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Partner Houses</span>
              <h2 className="section-title">Independent Design Studios</h2>
            </div>
            <span className="section-subtitle">
              Every object is sourced directly from certified European and
              Japanese industrial workshops.
            </span>
          </div>

          <div className="brands-grid">
            {brands.map((brand) => (
              <Link
                key={brand.name}
                to={`/products?search=${encodeURIComponent(brand.name)}`}
                className="brand-tile"
              >
                <span className="brand-origin">{brand.origin}</span>
                <strong className="brand-title">{brand.name}</strong>
                <span className="brand-specialty">{brand.specialty}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section">
        <div className="container">
          <div className="newsletter-box">
            <div className="newsletter-copy">
              <span className="eyebrow">Private Access</span>
              <h2>Receive Studio Releases Before Public Launch.</h2>
              <p>
                No noise, no daily promotions. Only numbered editions,
                technical essays, and archive invitations.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="newsletter-form"
              noValidate
            >
              <div className="newsletter-input-row">
                <input
                  type="email"
                  className="field-input"
                  placeholder="Enter your email address"
                  aria-label="Newsletter email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterState.status !== "idle") {
                      setNewsletterState({ status: "idle", message: "" });
                    }
                  }}
                />
                <button type="submit" className="btn btn-primary">
                  <span>Subscribe</span>
                  <FiArrowRight size={16} />
                </button>
              </div>

              {newsletterState.message ? (
                <p
                  className={`newsletter-msg ${
                    newsletterState.status === "error"
                      ? "is-error"
                      : "is-success"
                  }`}
                >
                  {newsletterState.status === "success" && (
                    <FiCheckCircle size={14} />
                  )}
                  <span>{newsletterState.message}</span>
                </p>
              ) : (
                <p className="newsletter-note">
                  <FiShield size={13} />
                  <span>Unsubscribe at any time. Zero third-party sharing.</span>
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

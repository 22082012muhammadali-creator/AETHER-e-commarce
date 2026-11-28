import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiSearch,
  FiHeart,
  FiShoppingBag,
  FiUser,
  FiMenu,
  FiX,
  FiChevronDown,
  FiArrowRight,
} from "react-icons/fi";
import { useScrollPosition } from "../../hooks/useScrollPosition";
import { useCart } from "../../context/CartContext";
import { useFavorites } from "../../context/FavoritesContext";
import { categories } from "../../data/categories";
import { useOverlay } from "../../hooks/useOverlay";
import "./Header.css";

export default function Header({ onOpenSearch }) {
  const { isScrolled } = useScrollPosition();
  const { totalItems, openDrawer } = useCart();
  const { favoriteCount } = useFavorites();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const mobileNavRef = useRef(null);

  useOverlay(mobileOpen, () => setMobileOpen(false), mobileNavRef);

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname, location.search]);

  const handleCategorySelect = (catName) => {
    setCategoriesOpen(false);
    setMobileOpen(false);
    navigate(`/products?category=${encodeURIComponent(catName)}`);
  };

  return (
    <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
      <div className="container header-inner">
        <Link to="/" className="header-logo" aria-label="AETHER Home">
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-text">AETHER</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          <NavLink to="/" end className="nav-item">
            Home
          </NavLink>
          <NavLink to="/products" className="nav-item">
            Shop
          </NavLink>

          <div
            className="nav-dropdown-wrapper"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              className="nav-item nav-dropdown-trigger"
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen((prev) => !prev)}
            >
              <span>Categories</span>
              <FiChevronDown
                className={`chevron-icon ${categoriesOpen ? "rotated" : ""}`}
                size={15}
              />
            </button>

            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  className="categories-dropdown"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="dropdown-grid">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className="dropdown-category-item"
                        onClick={() => handleCategorySelect(cat.name)}
                      >
                        <div>
                          <strong>{cat.name}</strong>
                          <span>{cat.tagline}</span>
                        </div>
                        <FiArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/about" className="nav-item">
            About
          </NavLink>
          <NavLink to="/contact" className="nav-item">
            Contact
          </NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSearch}
            aria-label="Open search"
            title="Search (Ctrl + K)"
          >
            <FiSearch size={19} />
          </button>

          <Link
            to="/favorites"
            className="icon-btn compact-hide"
            aria-label={`Favorites (${favoriteCount})`}
          >
            <FiHeart size={19} />
            {favoriteCount > 0 && (
              <motion.span
                key={favoriteCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="icon-badge"
              >
                {favoriteCount}
              </motion.span>
            )}
          </Link>

          <button
            type="button"
            className="icon-btn"
            onClick={openDrawer}
            aria-label={`Shopping cart (${totalItems})`}
          >
            <FiShoppingBag size={19} />
            {totalItems > 0 && (
              <motion.span
                key={totalItems}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="icon-badge accent"
              >
                {totalItems}
              </motion.span>
            )}
          </button>

          <Link
            to="/profile"
            className="icon-btn compact-hide"
            aria-label="User profile"
          >
            <FiUser size={19} />
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <FiX size={21} /> : <FiMenu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileNavRef}
            className="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-nav-links">
              <NavLink to="/" end className="mobile-link">
                Home
              </NavLink>
              <NavLink to="/products" className="mobile-link">
                Shop All Objects
              </NavLink>
              <NavLink to="/about" className="mobile-link">
                About Atelier
              </NavLink>
              <NavLink to="/contact" className="mobile-link">
                Contact
              </NavLink>
              <NavLink to="/favorites" className="mobile-link">
                Favorites ({favoriteCount})
              </NavLink>
              <NavLink to="/cart" className="mobile-link">
                Shopping Cart ({totalItems})
              </NavLink>
              <NavLink to="/profile" className="mobile-link">
                Profile & Orders
              </NavLink>
            </div>

            <div className="mobile-categories">
              <p className="mobile-cat-heading">Categories</p>
              <div className="mobile-cat-chips">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="mobile-cat-chip"
                    onClick={() => handleCategorySelect(cat.name)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

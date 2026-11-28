import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiSearch, FiX, FiArrowRight } from "react-icons/fi";
import { productService } from "../../services/productService";
import { useDebounce } from "../../hooks/useDebounce";
import { useOverlay } from "../../hooks/useOverlay";
import { formatPrice, createFallbackImage } from "../../utils/formatters";
import "./SearchOverlay.css";

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 150);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  useOverlay(isOpen, onClose, panelRef);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return undefined;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) {
      return productService.getSnapshot().filter((p) => p.isFeatured).slice(0, 6);
    }
    return productService
      .getSnapshot()
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [debouncedQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    navigate(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            className="search-panel"
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search catalog"
          >
            <form onSubmit={handleSubmit} className="search-form">
              <FiSearch size={20} className="search-icon" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headphones, titanium watches, keyboards..."
                aria-label="Search objects"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="search-close"
                onClick={onClose}
                aria-label="Close search"
              >
                <FiX size={20} />
              </button>
            </form>

            <div className="search-results-area">
              <div className="search-section-label">
                {debouncedQuery.trim()
                  ? `Results (${results.length})`
                  : "Curated Highlights"}
              </div>

              {results.length === 0 ? (
                <div className="search-empty">
                  <p>No objects matched "{debouncedQuery}".</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      onClose();
                      navigate("/products");
                    }}
                  >
                    Browse Full Catalog
                  </button>
                </div>
              ) : (
                <div className="search-list">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.id}`}
                      className="search-result-row"
                      onClick={onClose}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = createFallbackImage(item.name);
                        }}
                      />
                      <div className="search-result-info">
                        <strong>{item.name}</strong>
                        <span>
                          {item.brand} · {item.category}
                        </span>
                      </div>
                      <span className="search-result-price">
                        {formatPrice(item.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {query.trim() && results.length > 0 && (
                <button
                  type="button"
                  className="search-view-all"
                  onClick={handleSubmit}
                >
                  <span>View all matches for "{query.trim()}"</span>
                  <FiArrowRight size={15} />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

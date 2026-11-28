import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiSearch,
  FiSliders,
  FiX,
  FiRotateCcw,
  FiAlertTriangle,
} from "react-icons/fi";
import ProductGrid from "../../components/ProductGrid/ProductGrid";
import { categories } from "../../data/categories";
import { productService } from "../../services/productService";
import { useDebounce } from "../../hooks/useDebounce";
import { useOverlay } from "../../hooks/useOverlay";
import { formatPrice } from "../../utils/formatters";
import "./Products.css";

const MAX_CATALOG_PRICE = 2500;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const activeRef = useRef(true);
  const catalogTimerRef = useRef(null);
  const filterPanelRef = useRef(null);

  useOverlay(mobileFilterOpen, () => setMobileFilterOpen(false), filterPanelRef);

  const initialCat = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";
  const initialFilter = searchParams.get("filter") || "all";

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [quickFilter, setQuickFilter] = useState(initialFilter); // all | new | popular | discounted
  const [maxPrice, setMaxPrice] = useState(MAX_CATALOG_PRICE);
  const [sortBy, setSortBy] = useState("featured");

  const debouncedSearch = useDebounce(searchTerm, 180);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "All");
    setSearchTerm(searchParams.get("search") || "");
    setQuickFilter(searchParams.get("filter") || "all");
  }, [searchParams]);

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getAll();
      if (!activeRef.current) return;
      if (catalogTimerRef.current) clearTimeout(catalogTimerRef.current);
      catalogTimerRef.current = setTimeout(() => {
        setCatalog(data);
        setLoading(false);
      }, 220);
    } catch (err) {
      if (!activeRef.current) return;
      setError(err.message || "Unable to load catalog");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;
    loadCatalog();
    return () => {
      activeRef.current = false;
      if (catalogTimerRef.current) clearTimeout(catalogTimerRef.current);
    };
  }, [loadCatalog]);

  const filteredProducts = useMemo(() => {
    let list = [...catalog];

    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (quickFilter === "new") {
      list = list.filter((p) => p.isNew);
    } else if (quickFilter === "popular") {
      list = list.filter((p) => p.rating >= 4.8 || p.isTrending);
    } else if (quickFilter === "discounted") {
      list = list.filter((p) => p.previousPrice && p.previousPrice > p.price);
    }

    list = list.filter((p) => p.price <= maxPrice);

    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "popular":
        list.sort(
          (a, b) =>
            Number(b.isTrending) - Number(a.isTrending) ||
            b.reviewsCount - a.reviewsCount
        );
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return list;
  }, [catalog, selectedCategory, debouncedSearch, quickFilter, maxPrice, sortBy]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchTerm("");
    setQuickFilter("all");
    setMaxPrice(MAX_CATALOG_PRICE);
    setSortBy("featured");
    setSearchParams({});
  };

  const renderFilterSidebarContent = () => (
    <div className="filters-stack">
      <div className="filter-block">
        <h4>Categories</h4>
        <div className="filter-list">
          <button
            type="button"
            className={`filter-option ${
              selectedCategory === "All" ? "is-active" : ""
            }`}
            onClick={() => setSelectedCategory("All")}
          >
            <span>All Objects</span>
            <span>{catalog.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-option ${
                selectedCategory === cat.name ? "is-active" : ""
              }`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              <span>{cat.name}</span>
              <span>
                {catalog.filter((p) => p.category === cat.name).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <h4>Collection Focus</h4>
        <div className="filter-pills">
          {[
            { id: "all", label: "All" },
            { id: "new", label: "Newest" },
            { id: "popular", label: "Popular" },
            { id: "discounted", label: "Discounted" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`pill-btn ${quickFilter === tab.id ? "is-active" : ""}`}
              onClick={() => setQuickFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <div className="price-head">
          <h4>Max Price</h4>
          <span>{formatPrice(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={100}
          max={MAX_CATALOG_PRICE}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="price-slider"
          aria-label="Maximum price filter"
        />
        <div className="price-bounds">
          <span>$100</span>
          <span>{formatPrice(MAX_CATALOG_PRICE)}</span>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-sm reset-btn"
        onClick={resetFilters}
      >
        <FiRotateCcw size={14} />
        <span>Reset All Filters</span>
      </button>
    </div>
  );

  return (
    <div className="products-page">
      <div className="container">
        <header className="catalog-header">
          <div>
            <span className="eyebrow">Archive & Storefront</span>
            <h1 className="section-title">All Curated Objects</h1>
          </div>
          <p className="catalog-count">
            Showing <strong>{filteredProducts.length}</strong> of{" "}
            {catalog.length} objects
          </p>
        </header>

        {/* Top Search & Sort Toolbar */}
        <div className="catalog-toolbar">
          <div className="catalog-search-box">
            <FiSearch size={17} />
            <input
              type="search"
              placeholder="Search by object, brand, or material..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search catalog products"
            />
          </div>

          <div className="catalog-toolbar-right">
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-filter-toggle"
              onClick={() => setMobileFilterOpen(true)}
            >
              <FiSliders size={15} />
              <span>Filters</span>
            </button>

            <label className="sort-control">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="field-select"
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="popular">Popular & Rated</option>
                <option value="rating">Highest Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        <div className="catalog-layout">
          <aside className="catalog-sidebar" aria-label="Catalog filters">
            {renderFilterSidebarContent()}
          </aside>

          <div className="catalog-main">
            {error ? (
              <div className="catalog-state-box">
                <FiAlertTriangle size={28} color="#EF4444" />
                <h3>Could not load objects</h3>
                <p>{error}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={loadCatalog}
                >
                  Retry
                </button>
              </div>
            ) : !loading && filteredProducts.length === 0 ? (
              <div className="catalog-state-box">
                <h3>No matching objects found</h3>
                <p>
                  Try broadening your price ceiling, clearing the search query,
                  or switching categories.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={resetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <ProductGrid
                products={filteredProducts}
                loading={loading}
                skeletonCount={9}
                columns={3}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            className="mobile-filter-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFilterOpen(false)}
          >
            <motion.div
              ref={filterPanelRef}
              className="mobile-filter-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Catalog filters"
              tabIndex={-1}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-filter-header">
                <h3>Refine Catalog</h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                >
                  <FiX size={20} />
                </button>
              </div>
              {renderFilterSidebarContent()}
              <button
                type="button"
                className="btn btn-primary apply-mobile-btn"
                onClick={() => setMobileFilterOpen(false)}
              >
                Show {filteredProducts.length} Results
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

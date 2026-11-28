import { Link } from "react-router-dom";
import { FiHeart, FiArrowRight } from "react-icons/fi";
import { useFavorites } from "../../context/FavoritesContext";
import { productService } from "../../services/productService";
import ProductGrid from "../../components/ProductGrid/ProductGrid";
import "./Favorites.css";

export default function Favorites() {
  const { favoriteIds, clearFavorites } = useFavorites();
  const savedProducts = productService
    .getSnapshot()
    .filter((p) => favoriteIds.includes(p.id));

  return (
    <div className="favorites-page">
      <div className="container">
        <div className="favorites-header">
          <div>
            <span className="eyebrow">Curated Shortlist</span>
            <h1 className="section-title">
              Favorites ({savedProducts.length})
            </h1>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={clearFavorites}
            >
              Clear Favorites
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="favorites-empty">
            <div className="favorites-empty-icon">
              <FiHeart size={28} />
            </div>
            <h2>No saved objects yet</h2>
            <p>
              Tap the heart icon on any product to build your personal curation.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <span>Explore Objects</span>
              <FiArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <ProductGrid products={savedProducts} columns={4} />
        )}
      </div>
    </div>
  );
}

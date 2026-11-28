import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowLeft,
  FiCheck,
  FiHeart,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiStar,
  FiTruck,
  FiShield,
} from "react-icons/fi";
import { productService } from "../../services/productService";
import { useCart } from "../../context/CartContext";
import { useFavorites } from "../../context/FavoritesContext";
import { useToast } from "../../context/ToastContext";
import ProductGrid from "../../components/ProductGrid/ProductGrid";
import { PageLoader } from "../../components/Loader/Loader";
import {
  formatPrice,
  getDiscountPercent,
  createFallbackImage,
} from "../../utils/formatters";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const { addToCart, openDrawer } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setQuantity(1);

    productService
      .getById(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setActiveImage(data.gallery?.[0] || data.image);
        setRelated(productService.getRelated(data, 4));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader />;

  if (notFound || !product) {
    return (
      <div className="container details-not-found">
        <h1>Object Not Found</h1>
        <p>The item you requested is unavailable or removed from the archive.</p>
        <Link to="/products" className="btn btn-primary">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const galleryImages =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];
  const favorite = isFavorite(product.id);
  const discount = getDiscountPercent(product.price, product.previousPrice);

  const handleAdd = () => {
    addToCart(product, quantity);
    showToast(`${quantity} x ${product.name} added to bag`, "success");
    openDrawer();
  };

  return (
    <div className="details-page">
      <div className="container">
        <div className="details-breadcrumb">
          <Link to="/products" className="back-link">
            <FiArrowLeft size={16} />
            <span>Back to Catalog</span>
          </Link>
          <span>/</span>
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>
          <span>/</span>
          <span className="current-crumb">{product.name}</span>
        </div>

        <div className="details-grid">
          {/* Gallery */}
          <div className="details-gallery">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              className="main-gallery-frame"
            >
              <img
                src={activeImage}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = createFallbackImage(product.name);
                }}
              />
              {discount > 0 && (
                <span className="details-discount-badge">-{discount}%</span>
              )}
            </motion.div>

            {galleryImages.length > 1 && (
              <div className="thumbnail-strip">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    className={`thumb-btn ${
                      activeImage === imgUrl ? "is-active" : ""
                    }`}
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View angle ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = createFallbackImage(product.name);
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="details-info">
            <div className="details-top-meta">
              <span className="details-brand">{product.brand}</span>
              <span className="details-rating">
                <FiStar size={14} fill="currentColor" />
                <strong>{product.rating.toFixed(1)}</strong>
                <span>({product.reviewsCount} reviews)</span>
              </span>
            </div>

            <h1 className="details-title">{product.name}</h1>

            <div className="details-price-row">
              <span className="details-price">{formatPrice(product.price)}</span>
              {product.previousPrice && (
                <span className="details-prev-price">
                  {formatPrice(product.previousPrice)}
                </span>
              )}
              <span
                className={`stock-pill ${
                  product.stock > 0 ? "in-stock" : "out-stock"
                }`}
              >
                {product.stock > 0
                  ? `In Stock · ${product.stock} ready`
                  : "Out of Stock"}
              </span>
            </div>

            <p className="details-description">{product.description}</p>

            {/* Purchase Controls */}
            <div className="details-purchase-row">
              <div className="details-qty">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <FiMinus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 1, q + 1))
                  }
                >
                  <FiPlus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg details-add-btn"
                onClick={handleAdd}
                disabled={product.stock === 0}
              >
                <FiShoppingBag size={18} />
                <span>Add to Cart · {formatPrice(product.price * quantity)}</span>
              </button>

              <button
                type="button"
                className={`btn btn-secondary details-fav-btn ${
                  favorite ? "is-active" : ""
                }`}
                onClick={() => {
                  toggleFavorite(product.id);
                  showToast(
                    favorite ? "Removed from favorites" : "Saved to favorites",
                    "info"
                  );
                }}
                aria-label="Toggle favorite"
              >
                <FiHeart size={18} fill={favorite ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Specs */}
            {product.specs && (
              <div className="details-specs">
                <h3>Technical Specifications</h3>
                <div className="specs-grid">
                  {Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="spec-item">
                      <span>{key}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="details-assurances">
              <div>
                <FiTruck size={17} />
                <span>Complimentary express delivery on orders over $250</span>
              </div>
              <div>
                <FiShield size={17} />
                <span>5-year international AETHER atelier warranty</span>
              </div>
              <div>
                <FiCheck size={17} />
                <span>30-day studio return privilege</span>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="related-section">
            <div className="section-header">
              <div>
                <span className="eyebrow">Companion Objects</span>
                <h2 className="section-title">Related in {product.category}</h2>
              </div>
            </div>
            <ProductGrid products={related} columns={4} />
          </section>
        )}
      </div>
    </div>
  );
}

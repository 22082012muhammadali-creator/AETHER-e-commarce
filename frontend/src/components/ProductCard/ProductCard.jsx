import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiHeart, FiShoppingBag, FiCheck, FiStar } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useFavorites } from "../../context/FavoritesContext";
import { useToast } from "../../context/ToastContext";
import {
  formatPrice,
  getDiscountPercent,
  createFallbackImage,
} from "../../utils/formatters";
import "./ProductCard.css";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, justAddedId } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const favorite = isFavorite(product.id);
  const justAdded = justAddedId === product.id;
  const discount = getDiscountPercent(product.price, product.previousPrice);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    showToast(`${product.name} added to cart`, "success");
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
    showToast(
      favorite
        ? `${product.name} removed from favorites`
        : `${product.name} saved to favorites`,
      "info"
    );
  };

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.05, 0.35),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="product-card-media">
        <Link to={`/products/${product.id}`} className="product-image-link">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = createFallbackImage(product.name);
            }}
          />
        </Link>

        <div className="product-badges">
          {discount > 0 && (
            <span className="badge-discount">-{discount}%</span>
          )}
          {product.isNew && <span className="badge-new">New</span>}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          className={`fav-btn ${favorite ? "is-active" : ""}`}
          onClick={handleToggleFavorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          <FiHeart size={16} fill={favorite ? "currentColor" : "none"} />
        </motion.button>
      </div>

      <div className="product-card-body">
        <div className="product-meta-row">
          <span className="product-category">{product.category}</span>
          <span className="product-rating">
            <FiStar size={12} fill="currentColor" />
            <span>{product.rating.toFixed(1)}</span>
          </span>
        </div>

        <Link to={`/products/${product.id}`} className="product-name-link">
          <h3 className="product-name">{product.name}</h3>
        </Link>

        <div className="product-bottom-row">
          <div className="product-pricing">
            <span className="price-current">{formatPrice(product.price)}</span>
            {product.previousPrice && (
              <span className="price-previous">
                {formatPrice(product.previousPrice)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            className={`add-cart-btn ${justAdded ? "is-added" : ""}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            aria-label={`Add ${product.name} to cart`}
          >
            {justAdded ? (
              <>
                <FiCheck size={15} />
                <span>Added</span>
              </>
            ) : (
              <>
                <FiShoppingBag size={15} />
                <span>Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

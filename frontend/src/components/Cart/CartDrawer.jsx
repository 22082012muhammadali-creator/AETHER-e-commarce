import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiShoppingBag,
  FiArrowRight,
} from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useOverlay } from "../../hooks/useOverlay";
import { formatPrice, createFallbackImage } from "../../utils/formatters";
import "./CartDrawer.css";

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItems,
  } = useCart();
  const navigate = useNavigate();
  const panelRef = useRef(null);

  useOverlay(isDrawerOpen, closeDrawer, panelRef);

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const timer = setTimeout(() => panelRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [isDrawerOpen]);

  const freeShippingThreshold = 250;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min((subtotal / freeShippingThreshold) * 100, 100);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <motion.div
          className="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeDrawer}
        >
          <motion.aside
            ref={panelRef}
            className="cart-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart drawer"
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-drawer-header">
              <div>
                <h3>Your Bag</h3>
                <span>{totalItems} {totalItems === 1 ? "object" : "objects"}</span>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={closeDrawer}
                aria-label="Close cart"
              >
                <FiX size={20} />
              </button>
            </div>

            {items.length > 0 && (
              <div className="shipping-meter">
                <p>
                  {remaining === 0
                    ? "Complimentary insured express shipping unlocked."
                    : `Add ${formatPrice(remaining)} more for complimentary express shipping.`}
                </p>
                <div className="shipping-bar-track">
                  <div
                    className="shipping-bar-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="cart-drawer-body">
              {items.length === 0 ? (
                <div className="drawer-empty">
                  <div className="drawer-empty-icon">
                    <FiShoppingBag size={28} />
                  </div>
                  <h4>Your bag is empty</h4>
                  <p>
                    Explore curated precision audio, timepieces, and workspace
                    objects.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      closeDrawer();
                      navigate("/products");
                    }}
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                <div className="drawer-items">
                  {items.map((item) => (
                    <div key={item.id} className="drawer-item">
                      <Link
                        to={`/products/${item.id}`}
                        onClick={closeDrawer}
                        className="drawer-item-thumb"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = createFallbackImage(item.name);
                          }}
                        />
                      </Link>

                      <div className="drawer-item-info">
                        <Link
                          to={`/products/${item.id}`}
                          onClick={closeDrawer}
                          className="drawer-item-title"
                        >
                          {item.name}
                        </Link>
                        <span className="drawer-item-price">
                          {formatPrice(item.price)}
                        </span>

                        <div className="drawer-item-controls">
                          <div className="qty-stepper">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                            >
                              <FiMinus size={13} />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={item.quantity >= (item.stock || 99)}
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                            >
                              <FiPlus size={13} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="drawer-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="drawer-subtotal-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <div className="drawer-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      closeDrawer();
                      navigate("/checkout");
                    }}
                  >
                    <span>Checkout</span>
                    <FiArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      closeDrawer();
                      navigate("/cart");
                    }}
                  >
                    View Full Cart
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { formatPrice, createFallbackImage } from "../../utils/formatters";
import "./Cart.css";

export default function Cart() {
  const {
    items,
    subtotal,
    shipping,
    total,
    totalItems,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-page-header">
          <div>
            <span className="eyebrow">Order Bag</span>
            <h1 className="section-title">Shopping Cart ({totalItems})</h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={clearCart}
            >
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="cart-empty-card">
            <div className="empty-bag-icon">
              <FiShoppingBag size={30} />
            </div>
            <h2>Your shopping bag is currently empty</h2>
            <p>
              Discover precision-engineered audio, horology, and workspace
              essentials in the catalog.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <span>Continue Shopping</span>
              <FiArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-col">
              {items.map((item) => (
                <article key={item.id} className="cart-line-item">
                  <Link to={`/products/${item.id}`} className="cart-item-img">
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = createFallbackImage(item.name);
                      }}
                    />
                  </Link>

                  <div className="cart-item-details">
                    <span className="cart-item-cat">{item.category}</span>
                    <Link
                      to={`/products/${item.id}`}
                      className="cart-item-name"
                    >
                      {item.name}
                    </Link>
                    <span className="cart-item-unit">
                      {formatPrice(item.price)} each
                    </span>
                  </div>

                  <div className="cart-item-right">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        <FiMinus size={14} />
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
                        <FiPlus size={14} />
                      </button>
                    </div>

                    <strong className="cart-line-total">
                      {formatPrice(item.price * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      className="cart-delete-btn"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <FiTrash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary-card">
              <h3>Order Summary</h3>

              <div className="summary-rows">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Express Shipping</span>
                  <span>
                    {shipping === 0 ? "Complimentary" : formatPrice(shipping)}
                  </span>
                </div>
                <div className="summary-row total-row">
                  <span>Estimated Total</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              <div className="summary-actions">
                <Link to="/checkout" className="btn btn-primary btn-lg">
                  <span>Proceed to Checkout</span>
                  <FiArrowRight size={17} />
                </Link>
                <Link to="/products" className="btn btn-secondary">
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiInfo, FiLock } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import { orderService } from "../../services/orderService";
import { formatPrice, createFallbackImage } from "../../utils/formatters";
import "./Checkout.css";

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { profile, addDraftOrder } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: profile.fullName || "",
    phone: profile.phone || "",
    address: profile.address || "",
    notes: "",
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 3) {
      nextErrors.fullName = "Please enter your full name (at least 3 characters).";
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      nextErrors.phone = "Please enter a valid contact phone number.";
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = "Please enter a complete delivery address.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm() || items.length === 0) return;

    const previewOrder = orderService.prepareOrderPreview({
      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
      },
      items,
      subtotal,
      shipping,
      total,
    });

    addDraftOrder(previewOrder);
    clearCart();
    navigate("/order-success", { state: { orderPreview: previewOrder } });
  };

  if (items.length === 0) {
    return (
      <div className="container checkout-empty">
        <h1>Your bag is empty</h1>
        <p>Add items to your cart before proceeding to checkout.</p>
        <Link to="/products" className="btn btn-primary">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-top">
          <Link to="/cart" className="back-link">
            <FiArrowLeft size={16} />
            <span>Return to Cart</span>
          </Link>
          <span className="eyebrow">Atelier Checkout</span>
          <h1 className="section-title">Delivery & Order Review</h1>
        </div>

        <div className="checkout-layout">
          <form onSubmit={handleSubmit} className="checkout-form" noValidate>
            <div className="checkout-notice">
              <FiInfo size={18} />
              <span>
                Frontend preview mode: submitting prepares an order payload via{" "}
                <code>orderService</code> for future backend API integration
                without writing to a live database yet.
              </span>
            </div>

            <div className="field-group">
              <label htmlFor="fullName" className="field-label">
                Full Name *
              </label>
              <input
                id="fullName"
                type="text"
                className="field-input"
                placeholder="e.g. Amirbek Karimov"
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  if (errors.fullName) setErrors({ ...errors, fullName: "" });
                }}
              />
              {errors.fullName && (
                <span className="field-error">{errors.fullName}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="phone" className="field-label">
                Phone Number *
              </label>
              <input
                id="phone"
                type="tel"
                className="field-input"
                placeholder="+998 90 123 45 67"
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
              />
              {errors.phone && (
                <span className="field-error">{errors.phone}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="address" className="field-label">
                Delivery Address *
              </label>
              <input
                id="address"
                type="text"
                className="field-input"
                placeholder="City, street, building, apartment"
                value={form.address}
                onChange={(e) => {
                  setForm({ ...form, address: e.target.value });
                  if (errors.address) setErrors({ ...errors, address: "" });
                }}
              />
              {errors.address && (
                <span className="field-error">{errors.address}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="notes" className="field-label">
                Additional Notes (Optional)
              </label>
              <textarea
                id="notes"
                rows={4}
                className="field-textarea"
                placeholder="Courier gate code, preferred delivery window, or gift packaging request..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg submit-order-btn">
              <FiLock size={16} />
              <span>Confirm Order Preview · {formatPrice(total)}</span>
            </button>
          </form>

          <aside className="checkout-summary">
            <h3>Order Summary</h3>

            <div className="checkout-items">
              {items.map((item) => (
                <div key={item.id} className="checkout-item-row">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = createFallbackImage(item.name);
                    }}
                  />
                  <div className="checkout-item-info">
                    <strong>{item.name}</strong>
                    <span>Qty: {item.quantity}</span>
                  </div>
                  <span className="checkout-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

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
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

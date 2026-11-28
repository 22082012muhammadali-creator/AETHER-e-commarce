import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCheckCircle, FiArrowRight, FiInfo } from "react-icons/fi";
import { useUser } from "../../context/UserContext";
import { formatPrice } from "../../utils/formatters";
import "./OrderSuccess.css";

export default function OrderSuccess() {
  const { state } = useLocation();
  const { draftOrders } = useUser();
  const order = state?.orderPreview || draftOrders[0];

  if (!order) {
    return (
      <div className="order-success-page">
        <div className="container">
          <div className="success-card">
            <div className="success-icon">
              <FiInfo size={36} />
            </div>
            <span className="eyebrow">Nothing to Review</span>
            <h1>No Order Preview Yet</h1>
            <p className="success-subtitle">
              Complete checkout to generate a local order preview. No orders are
              sent to a live server in this frontend build.
            </p>
            <div className="success-actions">
              <Link to="/products" className="btn btn-primary">
                <span>Browse Catalog</span>
                <FiArrowRight size={16} />
              </Link>
              <Link to="/profile" className="btn btn-secondary">
                View Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <div className="container">
        <motion.div
          className="success-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="success-icon">
            <FiCheckCircle size={36} />
          </div>

          <span className="eyebrow">Order Preview Prepared</span>
          <h1>Thank You, {order?.customer?.fullName || "Valued Client"}</h1>
          <p className="success-subtitle">
            {order ? (
              <>
                Preview Reference:{" "}
                <strong className="ref-code">{order.referenceCode}</strong>
              </>
            ) : (
              "Your checkout summary has been prepared."
            )}
          </p>

          <div className="success-note">
            <FiInfo size={16} />
            <span>
              Frontend simulation notice: this preview was saved locally in your
              browser and is structured for future backend persistence.
            </span>
          </div>

          {order && (
            <div className="success-details">
              <div className="success-meta">
                <div>
                  <span>Recipient</span>
                  <strong>{order.customer.fullName}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{order.customer.phone}</strong>
                </div>
                <div>
                  <span>Destination</span>
                  <strong>{order.customer.address}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{formatPrice(order.pricing.total)}</strong>
                </div>
              </div>

              <div className="success-items-list">
                {order.items.map((item) => (
                  <div key={item.productId} className="success-item-row">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="success-actions">
            <Link to="/products" className="btn btn-primary">
              <span>Continue Exploring</span>
              <FiArrowRight size={16} />
            </Link>
            <Link to="/profile" className="btn btn-secondary">
              View Profile & Previews
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

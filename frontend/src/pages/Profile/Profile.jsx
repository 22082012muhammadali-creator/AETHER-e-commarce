import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiUser,
  FiPackage,
  FiHeart,
  FiSettings,
  FiSave,
} from "react-icons/fi";
import { useUser } from "../../context/UserContext";
import { useFavorites } from "../../context/FavoritesContext";
import { useToast } from "../../context/ToastContext";
import { productService } from "../../services/productService";
import ProductGrid from "../../components/ProductGrid/ProductGrid";
import { formatPrice } from "../../utils/formatters";
import "./Profile.css";

export default function Profile() {
  const { profile, draftOrders, updateProfile } = useUser();
  const { favoriteIds } = useFavorites();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("details");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    address: profile.address,
  });

  const favoriteProducts = productService
    .getSnapshot()
    .filter((p) => favoriteIds.includes(p.id));

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (form.fullName.trim().length < 3) {
      nextErrors.fullName = "Please enter your full name (at least 3 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = "Please enter a complete address.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateProfile({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    });
    showToast("Profile details updated locally.", "success");
  };

  const togglePreference = (key) => {
    updateProfile({
      preferences: {
        ...profile.preferences,
        [key]: !profile.preferences?.[key],
      },
    });
    showToast("Account preference saved.", "info");
  };

  return (
    <div className="profile-page">
      <div className="container">
        <header className="profile-header">
          <div className="profile-avatar">
            <span>{profile.fullName.slice(0, 2).toUpperCase()}</span>
          </div>
          <div>
            <span className="eyebrow">{profile.tier}</span>
            <h1 className="section-title">{profile.fullName}</h1>
            <p className="profile-subline">
              {profile.email} · Member since {profile.memberSince}
            </p>
          </div>
        </header>

        <div className="profile-layout">
          <aside className="profile-nav">
            <button
              type="button"
              className={`profile-tab ${
                activeTab === "details" ? "is-active" : ""
              }`}
              onClick={() => setActiveTab("details")}
            >
              <FiUser size={17} />
              <span>Personal Details</span>
            </button>
            <button
              type="button"
              className={`profile-tab ${
                activeTab === "orders" ? "is-active" : ""
              }`}
              onClick={() => setActiveTab("orders")}
            >
              <FiPackage size={17} />
              <span>Order History ({draftOrders.length})</span>
            </button>
            <button
              type="button"
              className={`profile-tab ${
                activeTab === "favorites" ? "is-active" : ""
              }`}
              onClick={() => setActiveTab("favorites")}
            >
              <FiHeart size={17} />
              <span>Favorites ({favoriteProducts.length})</span>
            </button>
            <button
              type="button"
              className={`profile-tab ${
                activeTab === "settings" ? "is-active" : ""
              }`}
              onClick={() => setActiveTab("settings")}
            >
              <FiSettings size={17} />
              <span>Account Settings</span>
            </button>
          </aside>

          <div className="profile-content">
            {activeTab === "details" && (
              <form
                onSubmit={handleSaveDetails}
                className="profile-panel"
                noValidate
              >
                <h2>Personal Details</h2>
                <div className="profile-form-grid">
                  <div className="field-group">
                    <label className="field-label" htmlFor="p-name">
                      Full Name
                    </label>
                    <input
                      id="p-name"
                      type="text"
                      className="field-input"
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                    />
                    {errors.fullName && (
                      <span className="field-error">{errors.fullName}</span>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="p-email">
                      Email Address
                    </label>
                    <input
                      id="p-email"
                      type="email"
                      className="field-input"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                    />
                    {errors.email && (
                      <span className="field-error">{errors.email}</span>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="p-phone">
                      Phone Number
                    </label>
                    <input
                      id="p-phone"
                      type="tel"
                      className="field-input"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                    {errors.phone && (
                      <span className="field-error">{errors.phone}</span>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="p-address">
                      Default Address
                    </label>
                    <input
                      id="p-address"
                      type="text"
                      className="field-input"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                    />
                    {errors.address && (
                      <span className="field-error">{errors.address}</span>
                    )}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary">
                  <FiSave size={16} />
                  <span>Save Changes</span>
                </button>
              </form>
            )}

            {activeTab === "orders" && (
              <div className="profile-panel">
                <h2>Order Previews & History</h2>
                {draftOrders.length === 0 ? (
                  <div className="panel-empty">
                    <p>No checkout previews recorded yet.</p>
                    <Link to="/products" className="btn btn-primary btn-sm">
                      Explore Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="orders-list">
                    {draftOrders.map((ord) => (
                      <div key={ord.referenceCode} className="order-row-card">
                        <div className="order-row-top">
                          <div>
                            <strong>{ord.referenceCode}</strong>
                            <span>
                              {new Date(ord.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="order-badge">Local Preview</span>
                        </div>
                        <p className="order-addr">{ord.customer.address}</p>
                        <div className="order-row-bottom">
                          <span>{ord.items.length} item(s)</span>
                          <strong>{formatPrice(ord.pricing.total)}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "favorites" && (
              <div className="profile-panel">
                <h2>Saved Favorites</h2>
                {favoriteProducts.length === 0 ? (
                  <div className="panel-empty">
                    <p>You have not saved any objects yet.</p>
                    <Link to="/products" className="btn btn-primary btn-sm">
                      Discover Objects
                    </Link>
                  </div>
                ) : (
                  <ProductGrid products={favoriteProducts} columns={3} />
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="profile-panel">
                <h2>Account Preferences</h2>
                <div className="settings-list">
                  <label className="setting-row">
                    <div>
                      <strong>Atelier Dispatch Newsletter</strong>
                      <span>Receive early access to numbered drops.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(profile.preferences?.newsletter)}
                      onChange={() => togglePreference("newsletter")}
                    />
                  </label>

                  <label className="setting-row">
                    <div>
                      <strong>Order Status Notifications</strong>
                      <span>Instant alerts when shipments leave our hub.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(profile.preferences?.orderAlerts)}
                      onChange={() => togglePreference("orderAlerts")}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

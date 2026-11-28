import { useState } from "react";
import { FiMail, FiMapPin, FiPhone, FiSend, FiCheckCircle } from "react-icons/fi";
import { useToast } from "../../context/ToastContext";
import "./Contact.css";

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSent(false);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please enter a message (at least 10 characters).";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSent(true);
    setForm({ name: "", email: "", message: "" });
    showToast("Inquiry prepared locally for future concierge API.", "success");
  };

  return (
    <div className="contact-page">
      <div className="container">
        <header className="contact-header">
          <span className="eyebrow">Atelier Concierge</span>
          <h1 className="section-title">Speak With a Specialist</h1>
          <p className="contact-lead">
            Questions about specifications, bulk studio orders, or warranty
            service? Our advisors respond within one business day.
          </p>
        </header>

        <div className="contact-grid">
          <div className="contact-info-cards">
            <div className="contact-card">
              <FiMail size={20} />
              <h3>Concierge Email</h3>
              <p>concierge@aether.studio</p>
            </div>
            <div className="contact-card">
              <FiPhone size={20} />
              <h3>Direct Line</h3>
              <p>+1 (415) 890-4410</p>
            </div>
            <div className="contact-card">
              <FiMapPin size={20} />
              <h3>Flagship Showrooms</h3>
              <p>Bahnhofstrasse 42, Zurich · Aoyama, Tokyo · Amir Temur, Tashkent</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            {sent && (
              <div className="contact-sent-banner">
                <FiCheckCircle size={18} />
                <span>
                  Inquiry validated and prepared locally. The concierge API is
                  not connected in this frontend build.
                </span>
              </div>
            )}

            <div className="field-group">
              <label htmlFor="c-name" className="field-label">
                Your Name *
              </label>
              <input
                id="c-name"
                type="text"
                className="field-input"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="field-group">
              <label htmlFor="c-email" className="field-label">
                Email Address *
              </label>
              <input
                id="c-email"
                type="email"
                className="field-input"
                placeholder="name@domain.com"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
              {errors.email && (
                <span className="field-error">{errors.email}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="c-msg" className="field-label">
                Message *
              </label>
              <textarea
                id="c-msg"
                rows={5}
                className="field-textarea"
                placeholder="How can our concierge assist you?"
                value={form.message}
                onChange={(e) => updateField("message", e.target.value)}
              />
              {errors.message && (
                <span className="field-error">{errors.message}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              <FiSend size={16} />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

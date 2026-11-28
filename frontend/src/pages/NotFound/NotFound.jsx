import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import "./NotFound.css";

export default function NotFound() {
  return (
    <div className="container not-found-page">
      <span className="not-found-code">404</span>
      <h1>Page Not Found</h1>
      <p>
        The archive coordinate you requested does not exist or has been moved.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-primary">
          <FiArrowLeft size={16} />
          <span>Return Home</span>
        </Link>
        <Link to="/products" className="btn btn-secondary">
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}

import "./Loader.css";

export function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading">
      <div className="loader-ring" />
      <span>AETHER</span>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product-skeleton" aria-hidden="true">
      <div className="skeleton-box skeleton-thumb" />
      <div className="skeleton-content">
        <div className="skeleton-box skeleton-line short" />
        <div className="skeleton-box skeleton-line title" />
        <div className="skeleton-bottom">
          <div className="skeleton-box skeleton-line price" />
          <div className="skeleton-box skeleton-btn" />
        </div>
      </div>
    </div>
  );
}

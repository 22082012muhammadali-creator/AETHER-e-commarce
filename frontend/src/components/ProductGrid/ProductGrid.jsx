import ProductCard from "../ProductCard/ProductCard";
import { ProductCardSkeleton } from "../Loader/Loader";
import "./ProductGrid.css";

export default function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  columns = 4,
}) {
  if (loading) {
    return (
      <div className={`product-grid cols-${columns}`}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div className={`product-grid cols-${columns}`}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}

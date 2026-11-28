import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { createFallbackImage } from "../../utils/formatters";
import "./CategoryCard.css";

export default function CategoryCard({ category, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={`/products?category=${encodeURIComponent(category.name)}`}
        className="category-card"
      >
        <div className="category-image-wrap">
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = createFallbackImage(category.name);
            }}
          />
          <div className="category-vignette" />
        </div>

        <div className="category-body">
          <div className="category-top-row">
            <span className="category-tagline">{category.tagline}</span>
            <span className="category-arrow">
              <FiArrowUpRight size={17} />
            </span>
          </div>

          <h3 className="category-name">{category.name}</h3>
          <p className="category-desc">{category.description}</p>
          <span className="category-count">{category.countLabel}</span>
        </div>
      </Link>
    </motion.div>
  );
}

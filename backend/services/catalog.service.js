const serializeProduct = (product) => {
  if (!product) return null;
  const categoryObject =
    product.category && typeof product.category === "object" ? product.category : null;
  const categoryId = categoryObject
    ? categoryObject._id?.toString()
    : typeof product.category === "string"
      ? product.category
      : product.category?._id?.toString() || null;
  const images = Array.isArray(product.images) && product.images.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  return {
    id: product._id?.toString(),
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: product.price,
    previousPrice: product.oldPrice ?? null,
    image: images[0] || "",
    images,
    gallery: images,
    category: categoryObject?.name || product.categoryName || "",
    categoryId,
    brand: product.brand,
    stock: product.stock,
    rating: product.rating,
    reviewsCount: product.reviewsCount,
    isFeatured: Boolean(product.isFeatured),
    isTrending: Boolean(product.isTrending),
    isNew: Boolean(product.isNew),
    isActive: product.isActive !== false,
    specs: product.specs || {},
    createdAt: product.createdAt,
  };
};

const serializeCategory = (category, productCount) => ({
  id: category._id?.toString(),
  name: category.name,
  slug: category.slug,
  description: category.description,
  image: category.image,
  isActive: category.isActive !== false,
  count: productCount ?? category.productCount ?? 0,
  createdAt: category.createdAt,
});

module.exports = { serializeProduct, serializeCategory };

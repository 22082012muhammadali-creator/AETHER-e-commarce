const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    sku: { type: String, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    categoryName: { type: String, default: "" },
    brand: { type: String, default: "" },
    images: { type: [String], required: true, default: [] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sold: { type: Number, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isNew: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    specs: { type: Object, default: () => ({}) },
  },
  { timestamps: true }
);

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

productSchema.pre("save", async function (next) {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name);
  }

  if (!this.sku && this.slug) {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    this.sku = `${this.slug}-${suffix}`.toUpperCase();
  }

  if (!this.categoryName && mongoose.Types.ObjectId.isValid(this.category)) {
    try {
      const Category = mongoose.model("Category");
      const category = await Category.findById(this.category).select("name").lean();

      if (category && category.name) {
        this.categoryName = category.name;
      }
    } catch (error) {}
  }

  next();
});

productSchema.index({
  name: "text",
  description: "text",
  brand: "text",
  categoryName: "text",
});

productSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;

    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }

    return ret;
  },
});

module.exports = mongoose.model("Product", productSchema);

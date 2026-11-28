const mongoose = require("mongoose");

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    products: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

wishlistSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;

    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }

    return ret;
  },
});

module.exports = mongoose.model("Wishlist", wishlistSchema);

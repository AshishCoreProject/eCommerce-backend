
// models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String },

    media: [{ type: String }], // images/videos

    inventory: {
      sku: { type: String, required: true },
      barcode: { type: String },
      quantity: { type: Number, default: 0 },
      trackQuantity: { type: Boolean, default: true },
      continueSelling: { type: Boolean, default: false }
    },

    shipping: {
      weight: { type: Number, default: 0 },
      requiresShipping: { type: Boolean, default: true }
    },

    organization: {
      type: { type: String },
      vendor: { type: String },
      collections: [{ type: String }],
      tags: [{ type: String }]
    },

    pricing: {
      price: { type: Number, required: true },
      chargeTax: { type: Boolean, default: true },
      costPerItem: { type: Number },
      profit: { type: Number },
      margin: { type: Number }
    },

    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "draft"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);

import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 10000 },
  specifications: { type: Map, of: String, default: {} },
  images: [{ url: String, alt: String }],
  isActive: { type: Boolean, default: true },
  seo: { title: String, description: String }
}, { timestamps: true });

export const Product = mongoose.model("Product", productSchema);

import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  scopeOfWork: { type: String, required: true, maxlength: 5000 },
  description: { type: String, default: "", maxlength: 10000 },
  images: [{ url: String, alt: String }],
  completionDate: Date,
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

export const Project = mongoose.model("Project", projectSchema);

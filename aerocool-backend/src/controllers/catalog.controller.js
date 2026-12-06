import { Product } from "../models/Product.js";
import { Project } from "../models/Project.js";
import { ApiError } from "../utils/ApiError.js";

function makeCrud(Model, { publicFilter, slugField = "slug" } = {}) {
  return {
    async publicList(req, res) {
      const filter = publicFilter || {};
      const data = await Model.find(filter).sort({ createdAt: -1 }).lean();
      res.json({ success: true, data });
    },
    async publicGet(req, res) {
      const data = await Model.findOne({ [slugField]: req.params.slug, ...(publicFilter || {}) }).lean();
      if (!data) throw new ApiError(404, "Record not found");
      res.json({ success: true, data });
    },
    async adminList(req, res) {
      const data = await Model.find().sort({ createdAt: -1 }).lean();
      res.json({ success: true, data });
    },
    async create(req, res) {
      const data = await Model.create(req.body);
      res.status(201).json({ success: true, data });
    },
    async update(req, res) {
      const data = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!data) throw new ApiError(404, "Record not found");
      res.json({ success: true, data });
    },
    async remove(req, res) {
      const data = await Model.findByIdAndDelete(req.params.id);
      if (!data) throw new ApiError(404, "Record not found");
      res.json({ success: true, message: "Record deleted" });
    }
  };
}

export const products = makeCrud(Product, { publicFilter: { isActive: true } });
export const projects = makeCrud(Project, { publicFilter: { isPublished: true } });

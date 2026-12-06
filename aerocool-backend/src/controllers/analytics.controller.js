import mongoose from "mongoose";
import { Enquiry } from "../models/Enquiry.js";
import { Product } from "../models/Product.js";
import { Project } from "../models/Project.js";
import { Quotation } from "../models/Quotation.js";

export async function overview(req, res) {
  const [totalEnquiries, newEnquiries, products, projects, quotations, byStatus, byService, bySource, monthly] = await Promise.all([
    Enquiry.countDocuments({ archivedAt: null }),
    Enquiry.countDocuments({ status: "new", archivedAt: null }),
    Product.countDocuments({ isActive: true }),
    Project.countDocuments({ isPublished: true }),
    Quotation.countDocuments(),
    Enquiry.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Enquiry.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$service", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Enquiry.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$source", count: { $sum: 1 } } }]),
    Enquiry.aggregate([
      { $match: { archivedAt: null, createdAt: { $gte: new Date(Date.now() - 180 * 86400000) } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ])
  ]);
  res.json({ success: true, data: { totalEnquiries, newEnquiries, activeProducts: products, publishedProjects: projects, quotations, byStatus, byService, bySource, monthly } });
}

export async function locationAnalytics(req, res) {
  const data = await Enquiry.aggregate([
    { $match: { archivedAt: null } },
    { $group: { _id: "$location", count: { $sum: 1 } } },
    { $sort: { count: -1 } }, { $limit: 20 }
  ]);
  res.json({ success: true, data });
}

export async function enquiryAnalytics(req, res) {
  const data = await Enquiry.aggregate([
    { $match: { archivedAt: null } },
    { $group: { _id: { customerType: "$customerType", service: "$service" }, count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  res.json({ success: true, data });
}

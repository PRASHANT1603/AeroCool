import { z } from "zod";
import { Enquiry } from "../models/Enquiry.js";
import { sendEnquiryEmails } from "../services/email.service.js";
import { ApiError } from "../utils/ApiError.js";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(25),
  email: z.union([z.string().email().max(254), z.literal("")]).optional().default(""),
  customerType: z.enum(["residential", "commercial", "industrial", "other"]),
  service: z.enum(["ac_installation", "ducting", "ventilation", "air_purifier", "maintenance", "complete_project", "accessories", "other"]),
  location: z.string().trim().min(2).max(250),
  message: z.string().trim().min(5).max(5000),
  consent: z.literal(true)
});

export async function createEnquiry(req, res) {
  const input = enquirySchema.parse(req.body);
  const enquiry = await Enquiry.create({ ...input, source: "website", status: "new" });

  // Save first. A mail-provider failure must not discard a customer's enquiry.
  try {
    const notificationStatus = await sendEnquiryEmails(enquiry);
    enquiry.notificationStatus = notificationStatus;
    await enquiry.save();
  } catch (error) {
    console.error("Enquiry email notification failed:", error.message);
  }

  res.status(201).json({
    success: true,
    message: "Your enquiry has been received. Our team will contact you.",
    data: { id: enquiry._id, createdAt: enquiry.createdAt }
  });
}

export async function listEnquiries(req, res) {
  const { status, search, source, page = "1", limit = "20" } = req.query;
  const filter = { archivedAt: null };
  if (status) filter.status = status;
  if (source) filter.source = source;
  if (search) {
    const term = String(search).trim();
    filter.$or = [
      { name: { $regex: term, $options: "i" } },
      { phone: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
      { location: { $regex: term, $options: "i" } }
    ];
  }
  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));
  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * pageSize).limit(pageSize).lean(),
    Enquiry.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
}

export async function getEnquiry(req, res) {
  const item = await Enquiry.findOne({ _id: req.params.id, archivedAt: null });
  if (!item) throw new ApiError(404, "Enquiry not found");
  res.json({ success: true, data: item });
}

export async function updateEnquiry(req, res) {
  const allowed = ["status", "adminNotes", "followUpDate", "source"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if (!Object.keys(updates).length) throw new ApiError(400, "No supported fields supplied");
  const item = await Enquiry.findOneAndUpdate(
    { _id: req.params.id, archivedAt: null }, { $set: updates }, { new: true, runValidators: true }
  );
  if (!item) throw new ApiError(404, "Enquiry not found");
  res.json({ success: true, data: item });
}

export async function archiveEnquiry(req, res) {
  const item = await Enquiry.findByIdAndUpdate(req.params.id, { archivedAt: new Date() }, { new: true });
  if (!item) throw new ApiError(404, "Enquiry not found");
  res.json({ success: true, message: "Enquiry archived" });
}

export async function createManualEnquiry(req, res) {
  const input = enquirySchema.parse({ ...req.body, consent: true });
  const item = await Enquiry.create({ ...input, source: req.body.source || "manual", status: "new" });
  res.status(201).json({ success: true, data: item });
}

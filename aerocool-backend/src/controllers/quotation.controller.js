import { Quotation } from "../models/Quotation.js";
import { Enquiry } from "../models/Enquiry.js";
import { ApiError } from "../utils/ApiError.js";

export async function createQuotation(req, res) {
  const { enquiryId, quotationNumber, items, tax = 0, validUntil, notes = "" } = req.body;
  if (!enquiryId || !quotationNumber || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "enquiryId, quotationNumber and at least one item are required");
  }
  if (!(await Enquiry.exists({ _id: enquiryId }))) throw new ApiError(404, "Enquiry not found");
  const normalized = items.map((item) => ({
    description: String(item.description || "").trim(),
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice)
  }));
  if (normalized.some(i => !i.description || !(i.quantity > 0) || !(i.unitPrice >= 0))) {
    throw new ApiError(400, "Each item needs a description, positive quantity and non-negative unit price");
  }
  const subtotal = normalized.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const data = await Quotation.create({
    enquiryId, quotationNumber, items: normalized, subtotal, tax: Number(tax),
    total: subtotal + Number(tax), validUntil, notes
  });
  res.status(201).json({ success: true, data });
}

export async function listQuotations(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.enquiryId) filter.enquiryId = req.query.enquiryId;
  const data = await Quotation.find(filter).populate("enquiryId", "name phone email").sort({ createdAt: -1 });
  res.json({ success: true, data });
}

export async function updateQuotation(req, res) {
  const allowed = ["status", "validUntil", "notes"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const data = await Quotation.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!data) throw new ApiError(404, "Quotation not found");
  res.json({ success: true, data });
}

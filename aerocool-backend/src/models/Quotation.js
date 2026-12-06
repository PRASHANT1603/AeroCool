import mongoose from "mongoose";

const quotationSchema = new mongoose.Schema({
  enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry", required: true, index: true },
  quotationNumber: { type: String, required: true, unique: true, trim: true },
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 }
  }],
  subtotal: { type: Number, required: true, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["draft", "sent", "accepted", "rejected", "expired"], default: "draft" },
  validUntil: Date,
  notes: { type: String, default: "", maxlength: 3000 }
}, { timestamps: true });

export const Quotation = mongoose.model("Quotation", quotationSchema);

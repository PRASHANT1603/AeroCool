import mongoose from "mongoose";

const followUpSchema = new mongoose.Schema({
  enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry", required: true, index: true },
  note: { type: String, required: true, trim: true, maxlength: 3000 },
  scheduledAt: { type: Date, required: true },
  status: { type: String, enum: ["pending", "completed", "cancelled"], default: "pending" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true }
}, { timestamps: true });

export const FollowUp = mongoose.model("FollowUp", followUpSchema);

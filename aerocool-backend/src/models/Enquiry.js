import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: "",
    },
    customerType: {
      type: String,
      enum: ["residential", "commercial", "industrial", "other"],
      required: true,
    },
    service: {
      type: String,
      required: true,
      enum: [
        "ac_installation",
        "ducting",
        "ventilation",
        "air_purifier",
        "maintenance",
        "complete_project",
        "accessories",
        "other",
      ],
    },
    location: { type: String, required: true, trim: true, maxlength: 250 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    attachments: [{ url: String, name: String, mimeType: String }],
    consent: { type: Boolean, required: true, default: false },
    source: {
      type: String,
      enum: ["website", "whatsapp", "phone", "email", "manual"],
      default: "website",
    },
    status: {
      type: String,
      enum: ["new", "contacted", "quotation_sent", "resolved", "closed"],
      default: "new",
    },
    adminNotes: { type: String, default: "", maxlength: 5000 },
    followUpDate: Date,
    notificationStatus: {
      customerEmail: {
        type: String,
        enum: ["not_applicable", "pending", "sent", "failed"],
        default: "not_applicable",
      },
      adminEmail: {
        type: String,
        enum: ["pending", "sent", "failed"],
        default: "pending",
      },
    },
    archivedAt: Date,
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ phone: 1 });

export const Enquiry = mongoose.model("Enquiry", enquirySchema);

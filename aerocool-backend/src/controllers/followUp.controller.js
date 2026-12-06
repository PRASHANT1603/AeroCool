import { FollowUp } from "../models/FollowUp.js";
import { Enquiry } from "../models/Enquiry.js";
import { ApiError } from "../utils/ApiError.js";

export async function createFollowUp(req, res) {
  const { enquiryId, note, scheduledAt } = req.body;
  if (!enquiryId || !note || !scheduledAt || Number.isNaN(Date.parse(scheduledAt))) {
    throw new ApiError(400, "enquiryId, note and a valid scheduledAt are required");
  }
  if (!(await Enquiry.exists({ _id: enquiryId, archivedAt: null }))) throw new ApiError(404, "Enquiry not found");
  const data = await FollowUp.create({ enquiryId, note, scheduledAt, createdBy: req.admin._id });
  res.status(201).json({ success: true, data });
}

export async function listFollowUps(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.enquiryId) filter.enquiryId = req.query.enquiryId;
  const data = await FollowUp.find(filter).populate("enquiryId", "name phone service status").sort({ scheduledAt: 1 });
  res.json({ success: true, data });
}

export async function updateFollowUp(req, res) {
  const data = await FollowUp.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) throw new ApiError(404, "Follow-up not found");
  res.json({ success: true, data });
}

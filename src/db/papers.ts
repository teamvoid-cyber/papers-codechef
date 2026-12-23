
import mongoose, { Schema, type Model } from "mongoose";
import {
  type IPaper,
  type IAdminPaper,
  type IRejectedPaper,
} from "@/interface";

const EXAM_TYPES = [
  "Internal Assessment 1",
  "Internal Assessment 2",
  "Semester End Examination",
  "Model Examination",
  "Supplementary Examination",
];

const DSU_CAMPUSES = [
  "Main Campus (Harohalli)",
  "City Innovation Campus (Kudlu Gate)",
];

const DSU_SEMESTERS = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];

const DSU_SCHOOLS = [
  "School of Engineering",
  "School of Computer Applications",
  "School of Commerce & Management",
  "School of Basic & Applied Sciences",
  "School of Health Sciences",
  "School of Arts, Design and Humanities",
  "School of Design and Digital Transmedia",
  "School of Law",
];

const adminSchema = new Schema<IAdminPaper>({
  file_url: { type: String, required: true },
  thumbnail_url: { type: String, default: null },
  subject: { type: String, default: null, index: true },
  slot: { type: String, default: null },
  year: { type: String, default: null },
  exam: { type: String, enum: EXAM_TYPES, default: null },
  semester: { type: String, enum: DSU_SEMESTERS, default: null },
  campus: { type: String, enum: DSU_CAMPUSES, default: null },
  school: { type: String, enum: DSU_SCHOOLS, default: null },
  answer_key_included: { type: Boolean, default: false },
  is_selected: { type: Boolean, default: false },
  ambiguous_tags: { type: [String], default: [] },
});
const rejectedSchema = new Schema<IRejectedPaper>({
  file_url: { type: String, required: true },
  thumbnail_url: { type: String, default: null },
  subject: { type: String, default: null },
  slot: { type: String, default: null },
  year: { type: String, default: null },
  exam: { type: String, enum: EXAM_TYPES, default: null },
  semester: { type: String, enum: DSU_SEMESTERS, default: null },
  campus: { type: String, enum: DSU_CAMPUSES, default: null },
  school: { type: String, enum: DSU_SCHOOLS, default: null },
  answer_key_included: { type: Boolean, default: false },
  is_selected: { type: Boolean, default: false },
  ambiguous_tags: { type: [String], default: [] },
  rejected_at: { type: Date, default: Date.now },
  rejection_reason: { type: String, default: null },
});
const paperSchema = new Schema<IPaper>({
  file_url: { type: String, required: true },
  thumbnail_url: { type: String, default: null },
  subject: { type: String, required: true, index: true },
  slot: { type: String, required: true },
  year: { type: String, required: true },
  exam: { type: String, enum: EXAM_TYPES, required: true },
  semester: { type: String, enum: DSU_SEMESTERS, required: true },
  campus: { type: String, enum: DSU_CAMPUSES, required: true },
  school: { type: String, enum: DSU_SCHOOLS },
  answer_key_included: { type: Boolean, default: false },
});

export const PaperAdmin: Model<IAdminPaper> =
  mongoose.models.Admin ?? mongoose.model<IAdminPaper>("Admin", adminSchema);
export const RejectedPaper: Model<IRejectedPaper> =
  mongoose.models.RejectedPaper ??
  mongoose.model<IRejectedPaper>("RejectedPaper", rejectedSchema);

const Paper: Model<IPaper> =
  mongoose.models.Paper ?? mongoose.model<IPaper>("Paper", paperSchema);

export default Paper;

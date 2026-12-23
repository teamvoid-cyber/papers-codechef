import { type mongo } from "mongoose";
export type DSUCampus =
  | "Main Campus (Harohalli)"
  | "City Innovation Campus (Kudlu Gate)";

export type DSUSemester =
  | "Semester 1"
  | "Semester 2"
  | "Semester 3"
  | "Semester 4"
  | "Semester 5"
  | "Semester 6"
  | "Semester 7"
  | "Semester 8";

export type DSUSchool =
  | "School of Engineering"
  | "School of Computer Applications"
  | "School of Commerce & Management"
  | "School of Basic & Applied Sciences"
  | "School of Health Sciences"
  | "School of Arts, Design and Humanities"
  | "School of Design and Digital Transmedia"
  | "School of Law";

    export interface IUpcomingSlot {
  slot: string;
  lastSyncedDate?: string;
  syncMode?: "CAT" | "FAT";
}

export interface IUpcomingSubject {
  subject: string;
  slots: string[];
}

export interface PaperResponse {
  file_url: string;
  subject: string;
  year: string;
  slot: string;
  exam: string;
  school?: string;
}

export interface IAdminPaper {
  file_url: string;
  thumbnail_url: string | null;
  subject: string | null;
  slot: string | null;
  year: string | null;
  exam: | "Internal Assessment 1"
  | "Internal Assessment 2"
  | "Semester End Examination"
  | "Model Examination"
  | "Supplementary Examination"
  | null;
  semester:
    DSUSemester | null;
  campus:
    DSUCampus | null;
  school?:
    DSUSchool | null;
  answer_key_included?: boolean | null;
  is_selected?: boolean;
  ambiguous_tags: string[];
}
export interface IRejectedPaper extends IAdminPaper {
  rejected_at: Date;
  rejection_reason: string | null;
}

export interface ICourses {
  name: string;
}

export interface APIResponse {
  message: string;
  status: number;
}

export interface ApiResponse<T> {
  status: "success" | "error";
  data: T | null;
  message: string;
}

export interface ConverttoPDFResponse {
  url: string;
  secure_url: string;
  asset_id: string;
  public_id: string;
  version: number;
}

export interface ErrorResponse {
  message: string;
}

export interface IUpcomingPaper extends mongo.Document {
  subject: string;
  slots: string[];
}

export interface IPaper {
  _id: string;
  exam:  | "Internal Assessment 1"
  | "Internal Assessment 2"
  | "Semester End Examination"
  | "Model Examination"
  | "Supplementary Examination";
  file_url: string;
  thumbnail_url: string | null;
  semester:
    DSUSemester;
  campus:
    DSUCampus;
  school?:
    DSUSchool;
  slot: string;
  subject: string;
  year: string;
  answer_key_included?: boolean;
}

export interface Filters {
  papers: IPaper[];
  unique_exams: string[];
  unique_slots: string[];
  unique_years: string[];
  unique_campuses: string[];
  unique_semesters: string[];
}

export type StoredSubjects = string[];

export interface TransformedPaper {
  subject: string;
  slots: string[];
}

export interface IRelatedSubject {
  subject: string;
  related_subjects: string[];
}

export interface ICourseCount {
  name: string;
  count: number;
}

export interface ICourse {
  _id: string;
  name: string;
}

export interface ICourseWithCount {
  _id: string;
  name: string;
  count: number;
}

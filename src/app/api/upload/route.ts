
import type {
  DSUCampus,
  DSUSemester,
  DSUSchool,
  IAdminPaper,
} from "@/interface";

import { success, failure } from "@/lib/utils/response";
import { uploadPaper } from "@/lib/services/upload";
import { getPostHogClient } from "@/lib/posthog-server";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const allowedCampuses: DSUCampus[] = [
  "Main Campus (Harohalli)",
  "City Innovation Campus (Kudlu Gate)",
];

const allowedExams: NonNullable<IAdminPaper["exam"]>[] = [
  "Internal Assessment 1",
  "Internal Assessment 2",
  "Semester End Examination",
  "Model Examination",
  "Supplementary Examination",
];

const allowedSemesters: DSUSemester[] = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];

const allowedSchools: DSUSchool[] = [
  "School of Engineering",
  "School of Computer Applications",
  "School of Commerce & Management",
  "School of Basic & Applied Sciences",
  "School of Health Sciences",
  "School of Arts, Design and Humanities",
  "School of Design and Digital Transmedia",
  "School of Law",
];

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const uploads = formData.getAll("files");
    const files = uploads.filter(
      (upload): upload is File => typeof upload !== "string",
    );

    if (files.length !== uploads.length) {
      return failure("Every entry in files has to be a file.", 400);
    }

    if (files.length === 0) {
      return failure("No files received.", 400);
    }

    const isPdf = formData.get("isPdf") === "true";

    if (isPdf && files.length > 1) {
      return failure("Upload one PDF at a time.", 400);
    }

    const campusValue = formData.get("campus");
    const subject = getFormString(formData, "subject");
    const examValue = formData.get("exam");
    const semesterValue = formData.get("semester");
    const schoolValue = formData.get("school");
    const slot = getFormString(formData, "slot");
    const year = getFormString(formData, "year");

    const answer_key_included =
      formData.get("answer_key_included") === "true";

    if (
      typeof campusValue !== "string" ||
      !allowedCampuses.includes(campusValue as DSUCampus)
    ) {
      return failure("Please select a valid DSU campus.", 400);
    }

    if (!subject) {
      return failure("Please enter the subject.", 400);
    }

    if (
      typeof examValue !== "string" ||
      !allowedExams.includes(
        examValue as NonNullable<IAdminPaper["exam"]>,
      )
    ) {
      return failure("Please select a valid exam.", 400);
    }

    if (
      typeof semesterValue !== "string" ||
      !allowedSemesters.includes(semesterValue as DSUSemester)
    ) {
      return failure("Please select a valid semester.", 400);
    }

    if (
      typeof schoolValue !== "string" ||
      !allowedSchools.includes(schoolValue as DSUSchool)
    ) {
      return failure("Please select a valid school.", 400);
    }

    if (!slot || !year) {
      return failure("Please enter the slot and year.", 400);
    }

    const campus = campusValue as DSUCampus;
    const exam = examValue as NonNullable<IAdminPaper["exam"]>;
    const semester = semesterValue as DSUSemester;
    const school = schoolValue as DSUSchool;

    const result = await uploadPaper({
      files,
      isPdf,
      campus,
      subject,
      exam,
      semester,
      school,
      slot,
      year,
      answer_key_included,
    });

    if (!result.success) {
      return failure(result.message, result.status);
    }

    try {
      const posthog = getPostHogClient();

      if (posthog) {
        posthog.capture({
          distinctId: randomUUID(),
          event: "paper_upload_completed",
          properties: {
            file_count: files.length,
            is_pdf: isPdf,
            campus,
          },
        });

        await posthog.flush();
      }
    } catch (analyticsError) {
      console.error("[UPLOAD_ANALYTICS_ERROR]", analyticsError);
    }

    return success(
      { file_url: result.file_url },
      "Created",
      201,
    );
  } catch (error) {
    console.error("[UPLOAD_ROUTE_ERROR]", {
      name: error instanceof Error ? error.name : "UnknownError",
      message:
        error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });

    return failure("Failed to upload papers", 500);
  }
}

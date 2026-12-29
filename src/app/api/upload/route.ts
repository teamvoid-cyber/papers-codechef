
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

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getActualFileType(file: File): Promise<string | null> {
  // Read the first 1024 bytes to detect PDF headers.
  const bytes = new Uint8Array(
    await file.slice(0, 1024).arrayBuffer()
  );

  const header = Buffer.from(bytes).toString("latin1");

  // PDF: header may appear within the first 1024 bytes.
  if (/%PDF-\d\.\d/.test(header)) {
    return "application/pdf";
  }

  // JPEG
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF
  if (
    bytes.length >= 6 &&
    /^GIF8[79]a$/.test(
      Buffer.from(bytes.slice(0, 6)).toString("ascii")
    )
  ) {
    return "image/gif";
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const uploads = formData.getAll("files");

    const files = uploads.filter(
      (upload): upload is File => typeof upload !== "string"
    );

    if (files.length !== uploads.length) {
      return failure("Every entry in files has to be a file.", 400);
    }

    if (files.length === 0) {
      return failure("No files received.", 400);
    }

    if (files.length > MAX_FILES) {
      return failure("You can upload a maximum of 10 files.", 400);
    }

    for (const file of files) {
      if (file.size === 0) {
        return failure("Empty files are not allowed.", 400);
      }

      if (file.size > MAX_FILE_SIZE) {
        return failure("Each file must be 5MB or smaller.", 413);
      }
    }

    // Verify actual file signatures.
    const actualTypes = await Promise.all(
      files.map((file) => getActualFileType(file))
    );

    if (actualTypes.some((type) => type === null)) {
      return failure("Unsupported or invalid file format.", 400);
    }

    for (const [index, file] of files.entries()) {
      if (file.type !== actualTypes[index]) {
        return failure(
          "File content does not match its declared file type.",
          400
        );
      }
    }

    const pdfCount = actualTypes.filter(
      (type) => type === "application/pdf"
    ).length;

    if (pdfCount > 0 && files.length > 1) {
      return failure(
        "Upload one PDF at a time. Do not mix PDFs and images.",
        400
      );
    }

    const isPdf = actualTypes[0] === "application/pdf";

    if (formData.get("isPdf") !== String(isPdf)) {
      return failure(
        "The file type does not match the upload format.",
        400
      );
    }

    // Read and validate metadata.
    const campusValue = formData.get("campus");
    const subject = getFormString(formData, "subject");
    const examValue = formData.get("exam");
    const semesterValue = formData.get("semester");
    const schoolValue = formData.get("school");
    const slot = getFormString(formData, "slot");
    const year = getFormString(formData, "year");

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
        examValue as NonNullable<IAdminPaper["exam"]>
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

    if (subject.length > 120) {
      return failure("Subject must be 120 characters or fewer.", 400);
    }

    if (slot.length > 50) {
      return failure("Slot must be 50 characters or fewer.", 400);
    }

    const numericYear = Number(year);

    if (
      !/^\d{4}$/.test(year) ||
      !Number.isInteger(numericYear) ||
      numericYear < 2000 ||
      numericYear > 2100
    ) {
      return failure(
        "Please enter a valid year between 2000 and 2100.",
        400
      );
    }

    const answerKeyValue = formData.get("answer_key_included");

    if (
      answerKeyValue !== "true" &&
      answerKeyValue !== "false"
    ) {
      return failure("Invalid answer key selection.", 400);
    }

    const answer_key_included = answerKeyValue === "true";

    const campus = campusValue as DSUCampus;
    const exam = examValue as NonNullable<IAdminPaper["exam"]>;
    const semester = semesterValue as DSUSemester;
    const school = schoolValue as DSUSchool;

    // Process and upload the paper.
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

    // Analytics should never interrupt a successful upload.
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
      console.error(
        "[UPLOAD_ANALYTICS_ERROR]",
        analyticsError
      );
    }

    return success(
      { file_url: result.file_url },
      "Created",
      201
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

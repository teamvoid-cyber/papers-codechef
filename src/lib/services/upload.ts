
import { PaperAdmin } from "@/db/papers";
import type {
  DSUCampus,
  DSUSemester,
  DSUSchool,
  IAdminPaper,
} from "@/interface";

import { createPDFfromImages, compressPDF } from "@/lib/storage/pdf";
import { uploadPDF } from "@/lib/storage/b2";
import { connectToDatabase } from "@/lib/database/mongoose";

const MAX_COMPRESSED_PDF_SIZE = 5 * 1024 * 1024;
const COMPRESS_THRESHOLD = 5 * 1024 * 1024;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;

type UploadPaperInput = {
  files: File[];
  isPdf: boolean;
  campus: DSUCampus;
  subject: string;
  exam: NonNullable<IAdminPaper["exam"]>;
  semester: DSUSemester;
  school: DSUSchool;
  slot: string;
  year: string;
  answer_key_included: boolean;
};

type UploadPaperResult =
  | { success: true; file_url: string }
  | { success: false; message: string; status: number };

async function detectFileType(file: File): Promise<string | null> {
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

export async function uploadPaper({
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
}: UploadPaperInput): Promise<UploadPaperResult> {
  if (files.length === 0) {
    return {
      success: false,
      message: "No files provided.",
      status: 400,
    };
  }

  if (files.length > MAX_FILES) {
    return {
      success: false,
      message: "A maximum of 10 files is allowed.",
      status: 400,
    };
  }

  for (const file of files) {
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        message: "Each file must be between 1 byte and 5MB.",
        status: 400,
      };
    }
  }

  // Verify actual file signatures.
  const actualTypes = await Promise.all(
    files.map((file) => detectFileType(file))
  );

  for (const [index, file] of files.entries()) {
    const actualType = actualTypes[index];

    if (!actualType || file.type !== actualType) {
      return {
        success: false,
        message: "Invalid file content or file type.",
        status: 400,
      };
    }
  }

  const containsPdf = actualTypes.includes("application/pdf");

  if (containsPdf && files.length !== 1) {
    return {
      success: false,
      message: "PDF files cannot be mixed with images.",
      status: 400,
    };
  }

  if (isPdf !== containsPdf) {
    return {
      success: false,
      message: "Upload format does not match the file content.",
      status: 400,
    };
  }

  if (isPdf && files.length !== 1) {
    return {
      success: false,
      message: "Upload exactly one PDF file.",
      status: 400,
    };
  }

  let pdfBytes: Uint8Array;

  if (isPdf) {
    const pdfFile = files[0];

    if (!pdfFile) {
      return {
        success: false,
        message: "No PDF file provided.",
        status: 400,
      };
    }

    if (pdfFile.size > COMPRESS_THRESHOLD) {
      return {
        success: false,
        message:
          "PDF file exceeds the 5MB limit. Please select a PDF file under 5MB.",
        status: 400,
      };
    }

    const rawPdfBytes = new Uint8Array(
      await pdfFile.arrayBuffer()
    );

    try {
      pdfBytes = await compressPDF(rawPdfBytes);
    } catch (error) {
      console.error("[PDF_PROCESSING_ERROR]", {
        name: error instanceof Error ? error.name : "UnknownError",
        message:
          error instanceof Error ? error.message : String(error),
      });

      return {
        success: false,
        message:
          "Invalid, corrupted, or password-protected PDF. Please upload a valid PDF.",
        status: 400,
      };
    }

    if (pdfBytes.length > MAX_COMPRESSED_PDF_SIZE) {
      return {
        success: false,
        message:
          "PDF is too large after compression. The compressed file must be under 5MB.",
        status: 413,
      };
    }
  } else {
    try {
      pdfBytes = await createPDFfromImages(files);
    } catch (error) {
      console.error("[IMAGE_TO_PDF_ERROR]", error);

      return {
        success: false,
        message: "Unable to process the uploaded images.",
        status: 400,
      };
    }

    if (pdfBytes.length > MAX_COMPRESSED_PDF_SIZE) {
      return {
        success: false,
        message:
          "Generated PDF is too large after compression. Please upload fewer or smaller images.",
        status: 413,
      };
    }
  }

  await connectToDatabase();

  const buffer = Buffer.from(pdfBytes);
  const file_url = await uploadPDF("unapproved", buffer);

  const paper = new PaperAdmin({
    file_url,
    thumbnail_url: null,
    campus,
    subject,
    exam,
    semester,
    school,
    slot,
    year,
    answer_key_included,
    ambiguous_tags: [],
  });

  await paper.save();

  return { success: true, file_url };
}

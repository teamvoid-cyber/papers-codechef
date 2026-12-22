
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
  await connectToDatabase();

  let pdfBytes: Uint8Array;

  if (isPdf) {
    if (!files[0]) {
      return { success: false, message: "No PDF file provided.", status: 400 };
    }

    if (files[0].size > COMPRESS_THRESHOLD) {
      return {
        success: false,
        message: "PDF file exceeds the 5MB limit. Please select a PDF file under 5MB.",
        status: 400,
      };
    }

    const rawPdfBytes = new Uint8Array(await files[0].arrayBuffer());
    pdfBytes = await compressPDF(rawPdfBytes);

    if (pdfBytes.length > MAX_COMPRESSED_PDF_SIZE) {
      return {
        success: false,
        message: "PDF is too large after compression. The compressed file must be under 5MB.",
        status: 413,
      };
    }
  } else {
    pdfBytes = await createPDFfromImages(files);

    if (pdfBytes.length > MAX_COMPRESSED_PDF_SIZE) {
      return {
        success: false,
        message: "Generated PDF is too large after compression. Please upload fewer or smaller images.",
        status: 413,
      };
    }
  }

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

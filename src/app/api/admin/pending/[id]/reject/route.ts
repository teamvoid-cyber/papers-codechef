
import { Types } from "mongoose";
import { NextResponse } from "next/server";

import { PaperAdmin, RejectedPaper } from "@/db/papers";
import { connectToDatabase } from "@/lib/database/mongoose";
import { verifyAdminSession } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = params;

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid submission ID" },
        { status: 400 },
      );
    }

    let rejectionReason: string | null = null;

try {
  const body: unknown = await req.json();

  if (
    typeof body === "object" &&
    body !== null &&
    "reason" in body &&
    typeof body.reason === "string"
  ) {
    rejectionReason = body.reason.trim().slice(0, 500);

    if (rejectionReason === "") {
      rejectionReason = null;
    }
  }
} catch {
  // A rejection reason is optional.
}

    await connectToDatabase();

    const pendingPaper = await PaperAdmin.findById(id);

    if (!pendingPaper) {
      const alreadyRejected = await RejectedPaper.findById(id);

      if (alreadyRejected) {
        return NextResponse.json({
          message: "Paper has already been rejected",
        });
      }

      return NextResponse.json(
        { message: "Pending paper not found" },
        { status: 404 },
      );
    }

    const rejectedPaper = new RejectedPaper({
      _id: pendingPaper._id,
      file_url: pendingPaper.file_url,
      thumbnail_url: pendingPaper.thumbnail_url ?? null,
      subject: pendingPaper.subject,
      exam: pendingPaper.exam,
      semester: pendingPaper.semester,
      campus: pendingPaper.campus,
      school: pendingPaper.school,
      slot: pendingPaper.slot,
      year: pendingPaper.year,
      answer_key_included: pendingPaper.answer_key_included,
      is_selected: pendingPaper.is_selected,
      ambiguous_tags: pendingPaper.ambiguous_tags,
      rejected_at: new Date(),
      rejection_reason: rejectionReason,
    });

    await rejectedPaper.save();
    await PaperAdmin.deleteOne({ _id: id });

    return NextResponse.json({
      message: "Paper rejected successfully",
    });
  } catch (error) {
    console.error("[REJECT_PAPER_ERROR]", error);

    return NextResponse.json(
      { message: "Unable to reject paper" },
      { status: 500 },
    );
  }
}

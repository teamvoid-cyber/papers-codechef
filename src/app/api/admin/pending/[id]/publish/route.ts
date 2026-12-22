
import { Types } from "mongoose";
import { NextResponse } from "next/server";

import Paper from "@/db/papers";
import { PaperAdmin } from "@/db/papers";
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

    await connectToDatabase();

    const pendingPaper = await PaperAdmin.findById(id);

    if (!pendingPaper) {
      const alreadyPublished = await Paper.findById(id);

      if (alreadyPublished) {
        return NextResponse.json({
          message: "Paper is already published",
        });
      }

      return NextResponse.json(
        { message: "Pending paper not found" },
        { status: 404 },
      );
    }

    const existingPaper = await Paper.findById(id);

    if (!existingPaper) {
      const publishedPaper = new Paper({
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
      });

      await publishedPaper.save();
    }

    await PaperAdmin.deleteOne({ _id: id });

    return NextResponse.json({
      message: "Paper published successfully",
    });
  } catch (error) {
    console.error("[PUBLISH_PAPER_ERROR]", error);

    return NextResponse.json(
      { message: "Unable to publish paper" },
      { status: 500 },
    );
  }
}

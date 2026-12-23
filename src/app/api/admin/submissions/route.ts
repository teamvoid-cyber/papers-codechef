
import { NextResponse } from "next/server";

import Paper, {
  PaperAdmin,
  RejectedPaper,
} from "@/db/papers";
import { connectToDatabase } from "@/lib/database/mongoose";
import { verifyAdminSession } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const isAdmin = await verifyAdminSession();

    if (!isAdmin) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized" },
        { status: 401 },
      );
    }

    await connectToDatabase();

    const [pending, published, rejected] = await Promise.all([
      PaperAdmin.find({}).sort({ _id: -1 }).lean(),
      Paper.find({}).sort({ _id: -1 }).lean(),
      RejectedPaper.find({}).sort({ _id: -1 }).lean(),
    ]);

    const submissions = [
      ...pending.map((paper) => ({
        ...paper,
        status: "Pending",
      })),
      ...published.map((paper) => ({
        ...paper,
        status: "Published",
      })),
      ...rejected.map((paper) => ({
        ...paper,
        status: "Rejected",
      })),
    ].sort((a, b) => String(b._id).localeCompare(String(a._id)));

    return NextResponse.json({
      status: "success",
      data: submissions,
    });
  } catch (error) {
    console.error("[ALL_SUBMISSIONS_ERROR]", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Unable to fetch all submissions",
      },
      { status: 500 },
    );
  }
}

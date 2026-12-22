
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/database/mongoose";
import { PaperAdmin } from "@/db/papers";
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

    const papers = await PaperAdmin.find({})
      .sort({ _id: -1 })
      .lean();

    return NextResponse.json({
      status: "success",
      data: papers,
    });
  } catch (error) {
    console.error("[PENDING_PAPERS_ERROR]", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Unable to fetch pending papers",
      },
      { status: 500 },
    );
  }
}

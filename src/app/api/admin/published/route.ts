
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/admin";
import { getAllPublishedPapers } from "@/lib/services/paper";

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

    const papers = await getAllPublishedPapers();

    return NextResponse.json({
      status: "success",
      data: papers,
    });
  } catch (error) {
    console.error("[PUBLISHED_PAPERS_ERROR]", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Unable to fetch published papers",
      },
      { status: 500 },
    );
  }
}

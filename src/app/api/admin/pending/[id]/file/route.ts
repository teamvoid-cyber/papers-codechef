
import { Types } from "mongoose";
import { NextResponse } from "next/server";

import { PaperAdmin } from "@/db/papers";
import { connectToDatabase } from "@/lib/database/mongoose";
import { verifyAdminSession } from "@/lib/auth/admin";
import { getPDFSignedUrl, getPDFHeadSignedUrl } from "@/lib/storage/b2";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: { id: string };
};

async function getPendingPaper(id: string) {
  if (!Types.ObjectId.isValid(id)) return null;

  await connectToDatabase();
  return PaperAdmin.findById(id);
}

export async function GET(
  req: Request,
  { params }: RouteContext,
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 },
      );
    }

    const paper = await getPendingPaper(params.id);

    if (!paper) {
      return NextResponse.json(
        { message: "Pending paper not found" },
        { status: 404 },
      );
    }

    const url = await getPDFSignedUrl(paper.file_url);
    return NextResponse.redirect(url, 307);
  } catch (error) {
    console.error("[PENDING_PDF_ERROR]", error);

    return NextResponse.json(
      { message: "Unable to preview pending paper" },
      { status: 500 },
    );
  }
}

export async function HEAD(
  req: Request,
  { params }: RouteContext,
) {
  try {
    if (!(await verifyAdminSession())) {
      return new NextResponse(null, { status: 401 });
    }

    const paper = await getPendingPaper(params.id);

    if (!paper) {
      return new NextResponse(null, { status: 404 });
    }

    const url = await getPDFHeadSignedUrl(paper.file_url);
    return NextResponse.redirect(url, 307);
  } catch (error) {
    console.error("[PENDING_PDF_HEAD_ERROR]", error);
    return new NextResponse(null, { status: 500 });
  }
}

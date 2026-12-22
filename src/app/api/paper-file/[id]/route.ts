
import { Types } from "mongoose";
import { NextResponse } from "next/server";

import { getPaperById } from "@/lib/services/paper";
import {
  getPDFSignedUrl,
  getPDFHeadSignedUrl,
} from "@/lib/storage/b2";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: { id: string };
};

export async function GET(
  req: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = params;

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid paper ID" },
        { status: 400 },
      );
    }

    const paper = await getPaperById(id);
    const signedUrl = await getPDFSignedUrl(paper.file_url);

    // Forward PDF range requests when the viewer requests a section.
    const range = req.headers.get("range");

    const pdfResponse = await fetch(signedUrl, {
      method: "GET",
      headers: range ? { Range: range } : undefined,
      cache: "no-store",
    });

    if (!pdfResponse.ok && pdfResponse.status !== 206) {
      console.error(
        "Backblaze PDF response:",
        pdfResponse.status,
        pdfResponse.statusText,
      );

      return NextResponse.json(
        { message: "Unable to load PDF from storage" },
        { status: 502 },
      );
    }

    if (!pdfResponse.body) {
      return NextResponse.json(
        { message: "PDF response is empty" },
        { status: 502 },
      );
    }

    const headers = new Headers();

    headers.set(
      "Content-Type",
      pdfResponse.headers.get("content-type") ??
        "application/pdf",
    );

    headers.set("Content-Disposition", "inline");
    headers.set("Cache-Control", "no-store");

    const contentLength =
      pdfResponse.headers.get("content-length");

    const contentRange =
      pdfResponse.headers.get("content-range");

    const acceptRanges =
      pdfResponse.headers.get("accept-ranges");

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    if (contentRange) {
      headers.set("Content-Range", contentRange);
    }

    if (acceptRanges) {
      headers.set("Accept-Ranges", acceptRanges);
    }

    return new NextResponse(pdfResponse.body, {
      status: pdfResponse.status,
      headers,
    });
  } catch (error) {
    console.error("PDF access error:", error);

    return NextResponse.json(
      { message: "Unable to access this paper" },
      { status: 500 },
    );
  }
}

export async function HEAD(
  req: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = params;

    if (!Types.ObjectId.isValid(id)) {
      return new NextResponse(null, { status: 400 });
    }

    const paper = await getPaperById(id);
    const signedUrl = await getPDFHeadSignedUrl(paper.file_url);

    const pdfResponse = await fetch(signedUrl, {
      method: "HEAD",
      cache: "no-store",
    });

    if (!pdfResponse.ok) {
      return new NextResponse(null, {
        status: pdfResponse.status,
      });
    }

    const headers = new Headers();

    headers.set(
      "Content-Type",
      pdfResponse.headers.get("content-type") ??
        "application/pdf",
    );

    const contentLength =
      pdfResponse.headers.get("content-length");

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    headers.set("Cache-Control", "no-store");

    return new NextResponse(null, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("PDF availability check failed:", error);

    return new NextResponse(null, { status: 500 });
  }
}

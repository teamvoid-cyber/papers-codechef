
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/admin";

export const runtime = "nodejs";

export async function GET() {
  try {
    const authenticated = await verifyAdminSession();

    return NextResponse.json(
      { authenticated },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ADMIN_SESSION_ERROR]", error);

    return NextResponse.json(
      { authenticated: false },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { deleteAdminSession } from "@/lib/auth/admin";

export const runtime = "nodejs";

export async function POST() {
  try {
    deleteAdminSession();

    return NextResponse.json({
      success: true,
      message: "Admin logged out successfully.",
    });
  } catch (error) {
    console.error("[ADMIN_LOGOUT_ERROR]", error);

    return NextResponse.json(
      { success: false, message: "Logout failed." },
      { status: 500 }
    );
  }
}

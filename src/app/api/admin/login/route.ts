
import { NextResponse } from "next/server";
import {
  verifyAdminPassword,
  createAdminSession,
} from "@/lib/auth/admin";
import { adminLoginRatelimit } from "@/lib/utils/ratelimit";

export const runtime = "nodejs";

interface LoginRequestBody {
  password?: unknown;
}

function isLoginRequestBody(value: unknown): value is LoginRequestBody {
  return (
    typeof value === "object" &&
    value !== null &&
    "password" in value
  );
}

export async function POST(req: Request) {
  try {
    const rawBody: unknown = await req.json();

    const password = isLoginRequestBody(rawBody)
      ? rawBody.password
      : undefined;

    if (typeof password !== "string" || password.length === 0) {
      return NextResponse.json(
        { success: false, message: "Password is required." },
        { status: 400 },
      );
    }

    // Require rate limiting in production.
    if (!adminLoginRatelimit) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            success: false,
            message: "Login protection is temporarily unavailable.",
          },
          { status: 503 },
        );
      }
    } else {
      const forwardedFor = req.headers.get("x-forwarded-for");
      const ip =
        req.headers.get("x-real-ip") ??
        forwardedFor?.split(",").pop()?.trim() ??
        "unknown";

      const { success } = await adminLoginRatelimit.limit(
        `admin-login:${ip}`,
      );

      if (!success) {
        return NextResponse.json(
          {
            success: false,
            message: "Too many login attempts. Please try again later.",
          },
          { status: 429 },
        );
      }
    }

    const matches = verifyAdminPassword(password);

    if (!matches) {
      return NextResponse.json(
        { success: false, message: "Invalid admin password." },
        { status: 401 },
      );
    }

    await createAdminSession();

    return NextResponse.json({
      success: true,
      message: "Admin login successful.",
    });
  } catch (error) {
    console.error("[ADMIN_LOGIN_ERROR]", error);

    return NextResponse.json(
      { success: false, message: "Login failed." },
      { status: 500 },
    );
  }
}

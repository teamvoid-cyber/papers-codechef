
import { NextResponse } from "next/server";
import {
  verifyAdminPassword,
  createAdminSession,
} from "@/lib/auth/admin";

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
        { status: 400 }
      );
    }

    const expected = process.env.ADMIN_PASSWORD;
    const matches = verifyAdminPassword(password);

    console.info("[ADMIN_LOGIN_DIAGNOSTIC]", {
      passwordConfigured: Boolean(expected),
      configuredLength: expected?.length ?? 0,
      suppliedLength: password.length,
      passwordsMatch: matches,
    });

    if (!matches) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid admin password.",
      diagnostic: {
        passwordConfigured: Boolean(expected),
        configuredLength: expected?.length ?? 0,
        suppliedLength: password.length,
        passwordsMatch: matches,
      },
    },
    { status: 401 }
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
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/app/lib/session";

export async function POST(request: NextRequest) {
  try {
    const session = await createSession();

    return NextResponse.json(
      {
        sessionToken: session.sessionToken,
        expiresAt: session.expiresAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

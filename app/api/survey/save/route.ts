import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/app/lib/session";
import { encrypt } from "@/app/lib/encryption";
import { saveResponses } from "@/app/lib/firestore-session";
import { z } from "zod";

const SaveProgressSchema = z.object({
  sessionToken: z.string(),
  responses: z.array(
    z.object({
      questionId: z.string(),
      answer: z.union([z.string(), z.array(z.string())]),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = SaveProgressSchema.parse(body);

    // Validate session
    const session = await validateSession(validatedData.sessionToken);
    if (!session) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    // Encrypt and save responses
    const encryptedResponses = validatedData.responses.map((response) => ({
      questionId: response.questionId,
      encryptedData: encrypt(response),
    }));

    await saveResponses(session.id, encryptedResponses);

    return NextResponse.json(
      { message: "Progress saved successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error saving progress:", error);
    return NextResponse.json(
      { error: "Failed to save progress" },
      { status: 500 }
    );
  }
}

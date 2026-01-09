import { NextRequest, NextResponse } from "next/server";
import { validateSession, completeSession } from "@/app/lib/session";
import { encrypt } from "@/app/lib/encryption";
import { saveResponses, getActiveQuestions } from "@/app/lib/firestore-session";
import {
  validateAllResponses,
  qualityCheck,
  SurveySubmissionSchema,
} from "@/app/lib/validation";
import { SurveyResponse } from "@/app/types/survey";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = SurveySubmissionSchema.parse(body);

    // Validate session
    const session = await validateSession(validatedData.sessionToken);
    if (!session) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    if (session.isCompleted) {
      return NextResponse.json(
        { error: "Survey already completed" },
        { status: 400 }
      );
    }

    // Get all active questions
    const questionsData = await getActiveQuestions();
    const questions = questionsData.map((q: any) => {
      // Normalize options - handle both string[] and QuestionOption[]
      const options = Array.isArray(q.options) 
        ? q.options.map((opt: any) => {
            if (typeof opt === "string") {
              return opt;
            }
            // If it's an object, extract the value or label
            return opt.value || opt.label || opt;
          })
        : [];
      
      return {
        id: q.id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: options,
        required: q.required ?? true,
        order: q.order ?? 0,
        isActive: q.isActive ?? true,
      };
    });

    // Validate responses
    const validation = validateAllResponses(
      validatedData.responses as SurveyResponse[],
      questions
    );

    if (!validation.valid) {
      return NextResponse.json(
        {
          error: "Validation failed",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    // Quality check
    const startTime = new Date(validatedData.startTime);
    const endTime = new Date(validatedData.endTime);
    const quality = qualityCheck(
      validatedData.responses as SurveyResponse[],
      startTime,
      endTime
    );

    // Note: We still accept the submission even if quality checks fail
    // The warnings can be included in admin export

    // Encrypt and store final responses
    const encryptedResponses = validatedData.responses.map((response) => {
      const responseData = {
        ...response,
        qualityWarnings: quality.warnings,
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
      };
      return {
        questionId: response.questionId,
        encryptedData: encrypt(responseData),
      };
    });

    await saveResponses(session.id, encryptedResponses);

    // Mark session as completed
    await completeSession(validatedData.sessionToken);

    return NextResponse.json(
      {
        message: "Survey submitted successfully",
        qualityWarnings: quality.warnings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error submitting survey:", error);
    return NextResponse.json(
      { error: "Failed to submit survey" },
      { status: 500 }
    );
  }
}

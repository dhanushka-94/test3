import { NextResponse } from "next/server";
import { getActiveQuestions } from "@/app/lib/firestore-session";

export async function GET() {
  try {
    console.log("Fetching questions from Firestore...");
    const questionsData = await getActiveQuestions();
    console.log(`Found ${questionsData.length} questions`);

    if (!questionsData || questionsData.length === 0) {
      console.warn("No questions found in database. Please run: npm run db:seed");
      return NextResponse.json(
        { error: "No questions available. Please seed the database first." },
        { status: 404 }
      );
    }

    // Convert Firestore data to API format
    const formattedQuestions = questionsData.map((q: any) => {
      // Preserve the original options format (can be string[] or QuestionOption[])
      let options = [];
      if (Array.isArray(q.options)) {
        // Handle both string[] and QuestionOption[] formats
        options = q.options.map((opt: any) => {
          if (typeof opt === "string") {
            return opt;
          }
          // If it's an object (QuestionOption), keep it as is but remove any Firestore Timestamps
          if (typeof opt === "object" && opt !== null) {
            const cleanOpt: any = { ...opt };
            // Remove any Firestore-specific types that can't be serialized
            Object.keys(cleanOpt).forEach((key) => {
              if (cleanOpt[key] && typeof cleanOpt[key].toMillis === "function") {
                // It's a Timestamp, convert to ISO string
                cleanOpt[key] = cleanOpt[key].toDate().toISOString();
              }
            });
            return cleanOpt;
          }
          return opt;
        });
      }
      
      return {
        id: q.id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: options,
        required: q.required ?? true,
        order: q.order ?? 0,
        isActive: q.isActive ?? true,
        showImages: q.showImages ?? false,
      };
    });

    // Sort by order to ensure correct sequence
    formattedQuestions.sort((a, b) => a.order - b.order);

    console.log(`Returning ${formattedQuestions.length} formatted questions`);
    return NextResponse.json(formattedQuestions, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching questions:", error);
    console.error("Error details:", {
      message: error?.message,
      code: error?.code,
      stack: error?.stack,
    });
    
    return NextResponse.json(
      { 
        error: "Failed to fetch questions",
        details: process.env.NODE_ENV === "development" ? error?.message : undefined
      },
      { status: 500 }
    );
  }
}

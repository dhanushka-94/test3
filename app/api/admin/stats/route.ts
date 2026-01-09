import { NextRequest, NextResponse } from "next/server";
import { validateAdminKey } from "@/app/lib/admin";
import { decryptJson } from "@/app/lib/encryption";
import { getDb } from "@/app/lib/firebase";
import {
  getCompletedSessions,
  getActiveQuestions,
} from "@/app/lib/firestore-session";

export async function GET(request: NextRequest) {
  try {
    // Validate admin key
    const isValid = await validateAdminKey(request);
    if (!isValid) {
      return NextResponse.json(
        { error: "Unauthorized - Invalid admin key" },
        { status: 401 }
      );
    }

    const db = getDb();

    // Get total sessions
    const allSessionsSnapshot = await db.collection("surveySessions").get();
    const totalSessions = allSessionsSnapshot.size;

    // Get completed sessions with responses
    const completedSessionsData = await getCompletedSessions();
    const completedSessions = completedSessionsData.length;

    // Get all active questions
    const questionsData = await getActiveQuestions();
    const questions = questionsData.map((q: any) => ({
      id: q.id,
      questionText: q.questionText,
      questionType: q.questionType,
      options: Array.isArray(q.options) ? q.options : [],
    }));

    // Aggregate statistics per question
    const questionStats = questions.map((question) => {
      const distribution: { [key: string]: number } = {};
      let totalResponses = 0;

      // Count responses for this question
      for (const session of completedSessionsData) {
        const responses = session.responses || [];
        const response = responses.find((r: any) => r.questionId === question.id);
        if (response) {
          try {
            const decrypted = decryptJson<{
              questionId: string;
              answer: string | string[];
            }>(response.encryptedData);
            const answer = decrypted.answer;

            if (question.questionType === "multiple_select" && Array.isArray(answer)) {
              answer.forEach((option) => {
                distribution[option] = (distribution[option] || 0) + 1;
                totalResponses++;
              });
            } else if (typeof answer === "string") {
              distribution[answer] = (distribution[answer] || 0) + 1;
              totalResponses++;
            }
          } catch (error) {
            console.error(`Error decrypting response for question ${question.id}:`, error);
          }
        }
      }

      return {
        questionId: question.id,
        questionText: question.questionText,
        questionType: question.questionType,
        totalResponses,
        distribution,
      };
    });

    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    return NextResponse.json(
      {
        totalResponses: totalSessions,
        completedSessions,
        completionRate: Math.round(completionRate * 100) / 100,
        questionStats,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}

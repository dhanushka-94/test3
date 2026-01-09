import { NextRequest, NextResponse } from "next/server";
import { validateAdminKey } from "@/app/lib/admin";
import { decryptJson } from "@/app/lib/encryption";
import { getCompletedSessions, getActiveQuestions } from "@/app/lib/firestore-session";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Timestamp } from "firebase-admin/firestore";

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

    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get("format") || "csv"; // csv or xlsx

    // Get all completed sessions with responses
    const completedSessions = await getCompletedSessions();

    // Get all questions for mapping
    const questionsData = await getActiveQuestions();
    const questions = questionsData.map((q: any) => ({
      id: q.id,
      questionText: q.questionText,
      questionType: q.questionType,
    }));

    // Prepare data for export
    const exportData = completedSessions.map((session: any) => {
      const row: { [key: string]: string } = {
        SessionID: session.id.substring(0, 8) + "...", // Partial ID only
        CompletedAt:
          session.completedAt instanceof Timestamp
            ? session.completedAt.toDate().toISOString()
            : session.completedAt?.toISOString() || "",
        StartTime: "",
        EndTime: "",
      };

      // Decrypt and organize responses
      const responses: { [questionId: string]: string | string[] } = {};
      const sessionResponses = session.responses || [];
      for (const response of sessionResponses) {
        try {
          const decrypted = decryptJson<{
            questionId: string;
            answer: string | string[];
            startTime?: string;
            endTime?: string;
            qualityWarnings?: string[];
          }>(response.encryptedData);

          responses[response.questionId] = decrypted.answer;
          if (decrypted.startTime) row.StartTime = decrypted.startTime;
          if (decrypted.endTime) row.EndTime = decrypted.endTime;
        } catch (error) {
          console.error(`Error decrypting response:`, error);
        }
      }

      // Add question responses to row
      questions.forEach((question) => {
        const answer = responses[question.id];
        if (answer) {
          if (Array.isArray(answer)) {
            row[question.questionText] = answer.join("; ");
          } else {
            row[question.questionText] = String(answer);
          }
        } else {
          row[question.questionText] = "";
        }
      });

      return row;
    });

    if (format === "xlsx") {
      // Generate Excel file
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Survey Responses");

      // Generate buffer
      const buffer = XLSX.write(workbook, {
        type: "buffer",
        bookType: "xlsx",
      });

      return new NextResponse(buffer, {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="survey-responses-${new Date().toISOString().split("T")[0]}.xlsx"`,
        },
      });
    } else {
      // Generate CSV
      const csv = Papa.unparse(exportData);

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="survey-responses-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }
  } catch (error) {
    console.error("Error exporting data:", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}

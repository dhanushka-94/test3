import { z } from "zod";
import { Question, QuestionType, SurveyResponse } from "@/app/types/survey";

/**
 * Validates a survey response based on question requirements
 */
export function validateResponse(
  response: SurveyResponse,
  question: Question
): { valid: boolean; error?: string } {
  // Check if required question is answered
  if (question.required) {
    if (question.questionType === "multiple_select") {
      if (
        !response.answer ||
        (Array.isArray(response.answer) && response.answer.length === 0)
      ) {
        return {
          valid: false,
          error: `Question "${question.questionText}" is required.`,
        };
      }
    } else {
      if (!response.answer || response.answer === "") {
        return {
          valid: false,
          error: `Question "${question.questionText}" is required.`,
        };
      }
    }
  }

  // Helper to check if an answer value is valid for the question
  const isValidOption = (answerValue: string): boolean => {
    return question.options.some((opt) => {
      if (typeof opt === "string") {
        return opt === answerValue;
      } else {
        // QuestionOption object
        return opt.value === answerValue || opt.label === answerValue;
      }
    });
  };

  // Validate answer format matches question type
  if (question.questionType === "multiple_choice") {
    if (Array.isArray(response.answer)) {
      return {
        valid: false,
        error: `Question "${question.questionText}" requires a single answer.`,
      };
    }
    if (!isValidOption(response.answer as string)) {
      return {
        valid: false,
        error: `Invalid answer for question "${question.questionText}".`,
      };
    }
  } else if (question.questionType === "multiple_select") {
    if (!Array.isArray(response.answer)) {
      return {
        valid: false,
        error: `Question "${question.questionText}" requires multiple answers.`,
      };
    }
    // Check all selected options are valid
    const invalidOptions = response.answer.filter(
      (option) => !isValidOption(option)
    );
    if (invalidOptions.length > 0) {
      return {
        valid: false,
        error: `Invalid answer options for question "${question.questionText}".`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validates all responses for a survey
 */
export function validateAllResponses(
  responses: SurveyResponse[],
  questions: Question[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  // Check all required questions are answered
  for (const question of questions) {
    if (question.required) {
      const response = responses.find((r) => r.questionId === question.id);
      if (!response || !response.answer) {
        errors.push(`Required question "${question.questionText}" is not answered.`);
      }
    }
  }

  // Validate each response
  for (const response of responses) {
    const question = questionMap.get(response.questionId);
    if (!question) {
      errors.push(`Unknown question ID: ${response.questionId}`);
      continue;
    }

    const validation = validateResponse(response, question);
    if (!validation.valid && validation.error) {
      errors.push(validation.error);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Quality check: Detects suspicious response patterns
 */
export function qualityCheck(
  responses: SurveyResponse[],
  startTime: Date,
  endTime: Date
): { passed: boolean; warnings: string[] } {
  const warnings: string[] = [];
  const duration = (endTime.getTime() - startTime.getTime()) / 1000; // Duration in seconds

  // Check minimum completion time (e.g., 60 seconds)
  const MIN_COMPLETION_TIME = 60;
  if (duration < MIN_COMPLETION_TIME) {
    warnings.push(
      `Survey completed in ${Math.round(duration)} seconds, which is unusually fast.`
    );
  }

  // Check if all questions have the same answer (pattern detection)
  if (responses.length > 0) {
    const firstAnswer = responses[0].answer;
    const allSame =
      typeof firstAnswer === "string" &&
      responses.every(
        (r) =>
          r.answer === firstAnswer ||
          (Array.isArray(r.answer) &&
            r.answer.length === 1 &&
            r.answer[0] === firstAnswer)
      );
    if (allSame && responses.length > 3) {
      warnings.push("All responses are identical, which may indicate non-serious responses.");
    }
  }

  return {
    passed: warnings.length === 0,
    warnings,
  };
}

/**
 * Schema for validating survey response input
 */
export const SurveyResponseSchema = z.object({
  questionId: z.string(),
  answer: z.union([z.string(), z.array(z.string())]),
});

/**
 * Schema for validating survey submission
 */
export const SurveySubmissionSchema = z.object({
  sessionToken: z.string(),
  responses: z.array(SurveyResponseSchema),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
});

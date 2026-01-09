"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { QuestionCard } from "@/app/components/survey/QuestionCard";
import { ProgressBar } from "@/app/components/survey/ProgressBar";
import { Button } from "@/components/ui/button";
import { Question, SurveyResponse } from "@/app/types/survey";
import { Card, CardContent } from "@/components/ui/card";

export default function SurveyPage() {
  const router = useRouter();
  const params = useParams();
  const sessionToken = params.sessionId as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<{ [questionId: string]: string | string[] }>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [startTime] = useState(new Date());
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load questions
  useEffect(() => {
    async function loadQuestions() {
      try {
        const response = await fetch("/api/survey/questions");
        if (!response.ok) {
          throw new Error("Failed to fetch questions");
        }
        const data = await response.json();
        setQuestions(data as Question[]);

        // Load saved progress from localStorage
        const savedProgress = localStorage.getItem(`survey_progress_${sessionToken}`);
        if (savedProgress) {
          try {
            const progress = JSON.parse(savedProgress);
            setResponses(progress.responses || {});
            // Optionally restore question index if saved
          } catch (e) {
            console.error("Error loading saved progress:", e);
          }
        }
      } catch (error) {
        console.error("Error loading questions:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (sessionToken) {
      loadQuestions();
    }
  }, [sessionToken]);

  // Auto-save to localStorage every 5 seconds
  useEffect(() => {
    if (questions.length > 0) {
      saveIntervalRef.current = setInterval(() => {
        const progress = {
          sessionToken,
          responses,
          lastSaved: new Date().toISOString(),
        };
        localStorage.setItem(`survey_progress_${sessionToken}`, JSON.stringify(progress));

        // Also save to server (fire and forget)
        saveToServer();
      }, 5000);

      return () => {
        if (saveIntervalRef.current) {
          clearInterval(saveIntervalRef.current);
        }
      };
    }
  }, [responses, sessionToken, questions.length]);

  const saveToServer = async () => {
    try {
      const surveyResponses: SurveyResponse[] = Object.entries(responses).map(
        ([questionId, answer]) => ({
          questionId,
          answer,
        })
      );

      await fetch("/api/survey/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionToken,
          responses: surveyResponses,
        }),
      });
    } catch (error) {
      console.error("Error saving to server:", error);
      // Silent fail - user doesn't need to know
    }
  };

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setErrors([]);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setErrors([]);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrors([]);

    try {
      const surveyResponses: SurveyResponse[] = questions
        .filter((q) => responses[q.id] !== undefined)
        .map((q) => ({
          questionId: q.id,
          answer: responses[q.id] || (q.questionType === "multiple_select" ? [] : ""),
        }));

      const endTime = new Date();
      const response = await fetch("/api/survey/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionToken,
          responses: surveyResponses,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          setErrors(errorData.errors);
          setIsSubmitting(false);
          return;
        }
        throw new Error(errorData.error || "Failed to submit survey");
      }

      // Clear localStorage
      localStorage.removeItem(`survey_progress_${sessionToken}`);
      if (saveIntervalRef.current) {
        clearInterval(saveIntervalRef.current);
      }

      // Redirect to thank you page
      router.push("/thank-you");
    } catch (error) {
      console.error("Error submitting survey:", error);
      setErrors(["Failed to submit survey. Please try again."]);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading survey...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-gray-600">No questions available.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const answeredCount = Object.keys(responses).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <ProgressBar current={answeredCount} total={questions.length} />
        </div>

        {errors.length > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <ul className="list-disc list-inside space-y-1 text-sm text-red-800">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <QuestionCard
          question={currentQuestion}
          answer={responses[currentQuestion.id]}
          onChange={(answer) => handleAnswerChange(currentQuestion.id, answer)}
        />

        <div className="flex justify-between items-center gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>

          <div className="text-sm text-gray-500">
            Question {currentQuestionIndex + 1} of {questions.length}
          </div>

          {isLastQuestion ? (
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Survey"}
            </Button>
          ) : (
            <Button onClick={handleNext}>Next</Button>
          )}
        </div>

        <div className="text-center text-xs text-gray-400">
          Your progress is automatically saved
        </div>
      </div>
    </div>
  );
}

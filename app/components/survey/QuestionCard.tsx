"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Question, QuestionOption } from "@/app/types/survey";
import Image from "next/image";

interface QuestionCardProps {
  question: Question;
  answer?: string | string[];
  onChange: (answer: string | string[]) => void;
}

export function QuestionCard({ question, answer, onChange }: QuestionCardProps) {
  // Helper to normalize options (support both string[] and QuestionOption[])
  const getOptionValue = (option: string | QuestionOption): string => {
    return typeof option === "string" ? option : option.value;
  };

  const getOptionLabel = (option: string | QuestionOption): string => {
    return typeof option === "string" ? option : option.label;
  };

  const getOptionImage = (option: string | QuestionOption): string | undefined => {
    return typeof option === "object" && "imageUrl" in option ? option.imageUrl : undefined;
  };

  const showImages = question.showImages ?? false;

  const handleMultipleChoiceChange = (optionValue: string) => {
    onChange(optionValue);
  };

  const handleMultipleSelectChange = (optionValue: string, checked: boolean) => {
    const currentAnswers = Array.isArray(answer) ? answer : [];
    if (checked) {
      onChange([...currentAnswers, optionValue]);
    } else {
      onChange(currentAnswers.filter((a) => a !== optionValue));
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">
          {question.questionText}
          {question.required && <span className="text-destructive ml-1">*</span>}
        </CardTitle>
        {question.questionType === "multiple_select" && (
          <CardDescription>Select all that apply</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {question.questionType === "multiple_choice" ? (
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const optionValue = getOptionValue(option);
              const optionLabel = getOptionLabel(option);
              const optionImage = getOptionImage(option);
              const isSelected = answer === optionValue;

              return (
                <div
                  key={index}
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => handleMultipleChoiceChange(optionValue)}
                >
                  <div className="flex items-start space-x-3">
                    <input
                      type="radio"
                      id={`${question.id}-${index}`}
                      name={question.id}
                      value={optionValue}
                      checked={isSelected}
                      onChange={() => handleMultipleChoiceChange(optionValue)}
                      className="mt-1 w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                    />
                    <div className="flex-1">
                      {showImages && optionImage && (
                        <div className="mb-2 relative w-full h-32 rounded-md overflow-hidden bg-gray-100">
                          <Image
                            src={optionImage}
                            alt={optionLabel}
                            fill
                            className="object-cover"
                            unoptimized
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        </div>
                      )}
                      <Label
                        htmlFor={`${question.id}-${index}`}
                        className="text-sm font-normal cursor-pointer block"
                      >
                        {optionLabel}
                      </Label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const optionValue = getOptionValue(option);
              const optionLabel = getOptionLabel(option);
              const optionImage = getOptionImage(option);
              const isSelected = Array.isArray(answer) && answer.includes(optionValue);

              return (
                <div
                  key={index}
                  className={`border rounded-lg p-3 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id={`${question.id}-${index}`}
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        handleMultipleSelectChange(optionValue, checked === true)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      {showImages && optionImage && (
                        <div className="mb-2 relative w-full h-32 rounded-md overflow-hidden bg-gray-100">
                          <Image
                            src={optionImage}
                            alt={optionLabel}
                            fill
                            className="object-cover"
                            unoptimized
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        </div>
                      )}
                      <Label
                        htmlFor={`${question.id}-${index}`}
                        className="text-sm font-normal leading-relaxed cursor-pointer block"
                      >
                        {optionLabel}
                      </Label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

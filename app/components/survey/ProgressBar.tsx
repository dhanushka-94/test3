"use client";

import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-sm text-muted-foreground">
        <span>Progress</span>
        <span>
          {current} of {total} questions ({percentage}%)
        </span>
      </div>
      <Progress value={percentage} className="w-full" />
    </div>
  );
}

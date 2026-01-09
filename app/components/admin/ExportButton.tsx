"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ExportButtonProps {
  adminKey: string;
}

export function ExportButton({ adminKey }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async (format: "csv" | "xlsx") => {
    setIsExporting(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/export?format=${format}`, {
        headers: {
          "X-Admin-Key": adminKey,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError("Unauthorized - Invalid admin key");
        } else {
          setError("Failed to export data");
        }
        return;
      }

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `survey-responses-${new Date().toISOString().split("T")[0]}.${format}`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error exporting data:", error);
      setError("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Data</CardTitle>
        <CardDescription>
          Download survey responses in CSV or Excel format for analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
        <div className="flex gap-4">
          <Button
            onClick={() => handleExport("csv")}
            disabled={isExporting}
            variant="outline"
          >
            {isExporting ? "Exporting..." : "Export as CSV"}
          </Button>
          <Button
            onClick={() => handleExport("xlsx")}
            disabled={isExporting}
            variant="outline"
          >
            {isExporting ? "Exporting..." : "Export as Excel"}
          </Button>
        </div>
        <p className="text-xs text-gray-500">
          Note: All exported data is anonymized. Session IDs are partially masked.
        </p>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConsentForm } from "@/app/components/survey/ConsentForm";

export default function LandingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleConsent = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/survey/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to start survey");
      }

      const data = await response.json();
      router.push(`/survey/${data.sessionToken}`);
    } catch (error) {
      console.error("Error starting survey:", error);
      alert("Failed to start survey. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Research Survey
          </h1>
          <p className="text-lg text-gray-600">
            Master's Research Study - Anonymous Participation
          </p>
          <p className="text-sm text-gray-500 mt-2">
            <a href="/privacy" className="underline hover:no-underline">
              Privacy Policy
            </a>
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <p className="mt-4 text-gray-600">Preparing survey...</p>
          </div>
        ) : (
          <ConsentForm onConsent={handleConsent} />
        )}
      </div>
    </div>
  );
}

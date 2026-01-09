import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl mb-2">Thank You!</CardTitle>
            <CardDescription className="text-lg">
              Your response has been submitted successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <p className="text-gray-700">
                Thank you for participating in this research survey. Your anonymous response has been
                recorded and will contribute valuable data to this academic research project.
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <h3 className="font-semibold text-blue-900 mb-2">About Your Participation</h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Your responses are completely anonymous</li>
                  <li>No personal information was collected</li>
                  <li>Your data will be used solely for research purposes</li>
                  <li>No individual responses will be identifiable in any publications</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
                <p className="text-sm text-gray-600">
                  If you have any questions or concerns about this research, please contact:
                </p>
                <p className="text-sm text-gray-800 mt-2">
                  [Researcher Name]<br />
                  [Researcher Email]<br />
                  [Institution Name]
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  This research has been approved by [Institution] Ethics Committee
                  [IRB Number if applicable]
                </p>
              </div>

              <div className="pt-4">
                <Link href="/">
                  <Button variant="outline">Return to Home</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

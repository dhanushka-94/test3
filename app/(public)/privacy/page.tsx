import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Privacy Policy</CardTitle>
            <CardDescription>How we protect your anonymity and data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Our Commitment to Privacy</h3>
              <p className="text-sm text-muted-foreground">
                This survey is designed with privacy and anonymity as our top priority. We are committed
                to protecting your personal information and ensuring your responses remain completely
                anonymous.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Information We Collect</h3>
              <p className="text-sm text-muted-foreground mb-2">
                We collect only the survey responses you provide. We do NOT collect:
              </p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4">
                <li>Your name or any personal identifiers</li>
                <li>Email addresses or contact information</li>
                <li>IP addresses (they are not logged or stored)</li>
                <li>Browser cookies for tracking purposes</li>
                <li>Location data</li>
                <li>Any other personal information</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Data Encryption</h3>
              <p className="text-sm text-muted-foreground">
                All survey responses are encrypted using industry-standard AES-256 encryption before being
                stored in our database. This ensures that even if data were accessed, it would be
                unreadable without the encryption key.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Session Management</h3>
              <p className="text-sm text-muted-foreground">
                Your survey session is managed using an anonymous, randomly generated session token. This
                token cannot be linked to your identity and is only used to maintain your progress during
                the survey. Session data is automatically deleted after completion or expiration (within
                48 hours).
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Data Usage</h3>
              <p className="text-sm text-muted-foreground">
                Your anonymous responses will be used solely for academic research purposes. The data may
                be:
              </p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4 mt-2">
                <li>Analyzed for research findings</li>
                <li>Included in academic publications or presentations</li>
                <li>Used to generate aggregated statistics</li>
              </ul>
              <p className="text-sm text-muted-foreground mt-2">
                No individual responses will be identifiable in any publication or report.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Data Retention</h3>
              <p className="text-sm text-muted-foreground">
                Survey data will be retained for the duration of the research project, which is expected
                to be [X years/months]. After the research period, data may be securely deleted or
                retained in an anonymized, aggregated format. You have the right to request information
                about your data or request its deletion (though we cannot identify individual responses
                due to the anonymous nature of the survey).
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Your Rights</h3>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4">
                <li>You have the right to participate or withdraw at any time</li>
                <li>You have the right to skip any questions you do not wish to answer</li>
                <li>You have the right to close your browser and exit the survey at any time</li>
                <li>You have the right to request information about how your data is used</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Security Measures</h3>
              <p className="text-sm text-muted-foreground">
                We implement multiple security measures to protect your data:
              </p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4 mt-2">
                <li>HTTPS encryption for all data transmission</li>
                <li>Database encryption at rest</li>
                <li>No IP address logging</li>
                <li>Rate limiting to prevent abuse</li>
                <li>Regular security audits</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
              <p className="text-sm text-muted-foreground">
                If you have any questions or concerns about this privacy policy or how your data is
                handled, please contact:
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                [Researcher Name]<br />
                [Researcher Email]<br />
                [Institution Name]<br />
                [Institution Address]
              </p>
            </div>

            <div className="pt-4">
              <Link href="/">
                <Button variant="outline">Return to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

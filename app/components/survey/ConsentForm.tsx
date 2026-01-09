"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface ConsentFormProps {
  onConsent: () => void;
}

export function ConsentForm({ onConsent }: ConsentFormProps) {
  const [consented, setConsented] = useState(false);
  const [understood, setUnderstood] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consented && understood) {
      onConsent();
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Research Survey - Informed Consent</CardTitle>
        <CardDescription>
          Please read the following information carefully before participating in this research study.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Purpose of the Research</h3>
            <p className="text-sm text-muted-foreground">
              This survey is being conducted as part of a master's research project to gather information
              about viewing interests and preferences. Your participation will contribute to academic research
              in this field.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">What You Will Be Asked to Do</h3>
            <p className="text-sm text-muted-foreground">
              You will be asked to complete an online survey consisting of multiple-choice and multiple-select
              questions. The survey should take approximately 10-15 minutes to complete.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Privacy and Confidentiality</h3>
            <p className="text-sm text-muted-foreground">
              Your participation in this survey is completely anonymous. We do not collect any information
              that could identify you personally, including:
            </p>
            <ul className="list-disc list-inside mt-2 text-sm text-muted-foreground space-y-1 ml-4">
              <li>No names, email addresses, or contact information</li>
              <li>No IP addresses are logged or stored</li>
              <li>No cookies used for tracking</li>
              <li>All responses are encrypted before storage</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Rights as a Participant</h3>
            <p className="text-sm text-muted-foreground">
              Your participation is completely voluntary. You have the right to:
            </p>
            <ul className="list-disc list-inside mt-2 text-sm text-muted-foreground space-y-1 ml-4">
              <li>Refuse to participate or withdraw at any time without penalty</li>
              <li>Skip any questions you do not wish to answer</li>
              <li>Close your browser at any time to exit the survey</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Data Usage and Retention</h3>
            <p className="text-sm text-muted-foreground">
              Your anonymous responses will be used solely for research purposes and will be stored securely.
              Data will be retained for the duration of the research project and may be used in academic
              publications, presentations, or reports. No individual responses will be identifiable.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
            <p className="text-sm text-muted-foreground">
              If you have any questions or concerns about this research, please contact the principal
              investigator at [RESEARCHER EMAIL] or [RESEARCHER PHONE]. This research has been approved
              by [INSTITUTION NAME] Ethics Committee [IRB NUMBER if applicable].
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              For more information about how your data is protected, please see our{" "}
              <a href="/privacy" className="text-primary underline hover:no-underline">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start space-x-2">
            <Checkbox
              id="consent"
              checked={consented}
              onCheckedChange={(checked) => setConsented(checked === true)}
              className="mt-1"
            />
            <Label htmlFor="consent" className="text-sm font-normal leading-relaxed cursor-pointer">
              I have read and understood the information above. I voluntarily agree to participate in this
              research study and understand that my participation is anonymous.
            </Label>
          </div>

          <div className="flex items-start space-x-2">
            <Checkbox
              id="understood"
              checked={understood}
              onCheckedChange={(checked) => setUnderstood(checked === true)}
              className="mt-1"
            />
            <Label htmlFor="understood" className="text-sm font-normal leading-relaxed cursor-pointer">
              I understand that I can withdraw from this study at any time by closing my browser, and that
              my responses will remain anonymous.
            </Label>
          </div>

          <Button
            type="submit"
            disabled={!consented || !understood}
            className="w-full"
            size="lg"
          >
            I Consent - Begin Survey
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

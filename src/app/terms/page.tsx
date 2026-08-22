import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions — ContentEngine",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <h1 className="text-3xl font-bold tracking-tight mb-2">Terms &amp; Conditions</h1>
      <p className="text-sm text-muted-foreground mb-10">Last updated: April 2026</p>

      <div className="prose prose-sm max-w-none space-y-8 text-foreground">
        <section>
          <h2 className="text-lg font-semibold mb-3">1. Acceptance of Terms</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            By installing or using any GenieLabs product (&quot;Job Genie&quot; or related extensions), you agree
            to these Terms &amp; Conditions. If you do not agree, please uninstall the extension.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">2. Use of the Extension</h2>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-2">
            <li>Job Genie is provided for personal, non-commercial use.</li>
            <li>You may not reverse engineer, copy, or redistribute the extension.</li>
            <li>
              You may not use the extension to scrape, harvest, or aggregate data from job platforms
              in violation of those platforms&apos; terms.
            </li>
            <li>You are responsible for the accuracy of the resume and profile data you enter.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">3. Intellectual Property</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            All content, code, and branding associated with GenieLabs and Job Genie are the property of
            GenieLabs. You may not use our name, logo, or assets without written permission.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">4. Disclaimer of Warranties</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Job Genie is provided &quot;as is&quot; without warranties of any kind. We do not guarantee that ATS
            scores reflect actual ATS system results. Scores are estimates based on our simulation logic
            and should be used as guidance only.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">5. Limitation of Liability</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            GenieLabs shall not be liable for any indirect, incidental, or consequential damages arising
            from the use of our products, including job application outcomes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">6. Third-Party Services</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Job Genie integrates with Google Sheets (via Google OAuth) and uses the Jina AI embedding model
            (running locally). Your use of these third-party services is governed by their respective terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">7. Termination</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We reserve the right to discontinue or modify any GenieLabs product at any time. You may stop
            using the extension at any time by uninstalling it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">8. Governing Law</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            These terms are governed by the laws of India. Any disputes shall be resolved in the courts of India.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">9. Contact</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Questions? Email us at{" "}
            <a href="mailto:support.genielabs@gmail.com" className="text-primary underline">
              support.genielabs@gmail.com
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}

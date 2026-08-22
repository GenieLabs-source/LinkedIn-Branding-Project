import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy — ContentEngine",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <h1 className="text-3xl font-bold tracking-tight mb-2">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground mb-10">Last Updated: June 2026</p>

      <div className="prose prose-sm max-w-none space-y-8 text-foreground">
        <section>
          <h2 className="text-lg font-semibold mb-3">1. Overview</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            GenieLabs (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) develops privacy-first productivity tools.
            This Privacy Policy explains how Job Genie collects, uses, stores, and protects information
            when you use our Chrome extension.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">2. Information We Collect</h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            Job Genie collects only the information necessary to provide its functionality.
          </p>

          <h3 className="text-sm font-semibold mb-2">Resume Information</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            Resume text uploaded or pasted by the user is stored locally within the user&apos;s browser
            using Chrome storage.
          </p>

          <h3 className="text-sm font-semibold mb-2">Job Information</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            The extension may collect job-related information from supported job portals, including:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-4">
            <li>Job title</li>
            <li>Company name</li>
            <li>Job description</li>
            <li>Job posting URL</li>
            <li>Application status and notes</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            This information is stored in the user&apos;s Google Sheet when the user chooses to save a job.
          </p>

          <h3 className="text-sm font-semibold mb-2">Google Account Information</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            When users authenticate with Google, we may access:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-2">
            <li>Email address</li>
            <li>Basic profile information required for authentication</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            We never collect or store Google account passwords or credentials.
          </p>

          <h3 className="text-sm font-semibold mb-2">Bug Reports</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            If a user submits a bug report through the extension, the extension may send:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-2">
            <li>User-provided bug description</li>
            <li>Extension version information</li>
            <li>Current page URL (when relevant for troubleshooting)</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            to{" "}
            <a href="mailto:support.genielabs@gmail.com" className="text-primary underline">
              support.genielabs@gmail.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">3. How We Use Information</h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            We use collected information solely to provide Job Genie&apos;s functionality, including:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-4">
            <li>Resume-job matching and analysis</li>
            <li>Job application tracking</li>
            <li>Google Sheets integration</li>
            <li>User authentication</li>
            <li>Customer support and bug resolution</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground mb-1">
            We do not sell, rent, or share user data with advertisers or third parties.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground mb-1">
            We do not use Google user data for advertising purposes.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We do not use Google user data to train artificial intelligence or machine learning models.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">4. Google API Services and User Data</h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            Job Genie uses Google APIs only for features explicitly initiated by the user.
          </p>

          <h3 className="text-sm font-semibold mb-2">Google Sheets Access</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            Google Sheets permissions are used solely to create, update, and manage the user&apos;s job
            tracking spreadsheet.
          </p>

          <h3 className="text-sm font-semibold mb-2">Gmail Access</h3>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            Job Genie requests Gmail sending permission solely for the &quot;Report a Bug&quot; feature. When a user
            clicks &quot;Send Report,&quot; the extension sends a single support email from the user&apos;s Gmail account
            to{" "}
            <a href="mailto:support.genielabs@gmail.com" className="text-primary underline">
              support.genielabs@gmail.com
            </a>
            .
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            Job Genie does not:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-4">
            <li>Read emails</li>
            <li>Access inbox contents</li>
            <li>Access sent messages</li>
            <li>Modify emails</li>
            <li>Delete emails</li>
            <li>Download attachments</li>
            <li>Access contacts</li>
            <li>Monitor email activity</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            The Gmail permission is used only after an explicit user action.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Job Genie&apos;s use and transfer of information received from Google APIs adheres to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">5. Data Storage and Protection</h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            We take reasonable technical and organizational measures to protect user information.
            These measures include:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-4">
            <li>Secure Google OAuth authentication</li>
            <li>HTTPS encryption for data transmission</li>
            <li>Restricted access controls</li>
            <li>Local browser storage whenever possible</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Most user-generated data remains within the user&apos;s browser or their own Google Sheet.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">6. Data Retention and Deletion</h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            Job Genie stores most data locally in the user&apos;s browser or within the user&apos;s own Google Sheet.
            Users may delete their data at any time by:
          </p>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1 mb-4">
            <li>Deleting the generated Google Sheet</li>
            <li>Clearing extension storage</li>
            <li>Uninstalling the extension</li>
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground mb-2">
            Users may also request deletion of any account-related information by contacting{" "}
            <a href="mailto:support.genielabs@gmail.com" className="text-primary underline">
              support.genielabs@gmail.com
            </a>
            .
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We do not maintain permanent server-side copies of resumes, job tracking data, or Gmail content.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">7. Children&apos;s Privacy</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Job Genie is not intended for children under the age of 13. We do not knowingly collect
            personal information from children.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">8. Changes to This Policy</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We may update this Privacy Policy periodically. The updated version will always be posted
            with a revised &quot;Last Updated&quot; date.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">9. Contact Us</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            If you have questions regarding this Privacy Policy, please contact:{" "}
            <a href="mailto:support.genielabs@gmail.com" className="text-primary underline">
              support.genielabs@gmail.com
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}

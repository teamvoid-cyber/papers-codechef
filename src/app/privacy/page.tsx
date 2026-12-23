import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | DSU Papers",
  description:
    "Learn how DSU Papers collects, uses, and handles information.",
};

export default function PrivacyPolicy() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="space-y-8">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground">
            Last updated: December 23, 2026
          </p>
          <p className="text-muted-foreground">
            DSU Papers is a student-led academic resource platform
            for discovering and sharing previous-year question papers
            and academic materials.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            1. Information We Collect
          </h2>
          <p className="text-muted-foreground">
            When you use DSU Papers, we may collect the following
            information:
          </p>
          <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
            <li>
              Academic details associated with uploaded papers,
              such as subject, semester, school, campus and exam type.
            </li>
            <li>
              Files submitted through the paper upload feature.
            </li>
            <li>
              Usage information, such as pages visited, interactions,
              browser type and device information.
            </li>
            <li>
              Information you voluntarily provide when contacting us.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            2. How We Use Information
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
            <li>Provide and maintain the paper repository.</li>
            <li>Review and publish submitted papers.</li>
            <li>Understand platform usage and improve the experience.</li>
            <li>Prevent abuse and maintain service reliability.</li>
            <li>Respond to support and removal requests.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            3. Accounts and Paper Submissions
          </h2>
          <p className="text-muted-foreground">
            Students do not need to create an account to browse
            the repository. Submitted papers may be reviewed by
            administrators before publication.
          </p>
          <p className="text-muted-foreground">
            Please avoid uploading documents containing unnecessary
            personal or sensitive information.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            4. Analytics and Cookies
          </h2>
          <p className="text-muted-foreground">
            We use Google Analytics and PostHog to understand how
            the platform is used and improve its functionality.
            These services may use cookies or similar technologies
            and process usage and device information.
          </p>
          <p className="text-muted-foreground">
            You can manage cookies through your browser settings.
            Disabling certain cookies may affect some functionality.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            5. Third-Party Services
          </h2>
          <p className="text-muted-foreground">
            We use third-party infrastructure and services to operate
            DSU Papers, including:
          </p>
          <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
            <li>Vercel — website hosting.</li>
            <li>MongoDB Atlas — database storage.</li>
            <li>Backblaze B2 — uploaded paper storage.</li>
            <li>Upstash — service functionality and rate limiting.</li>
            <li>Google Analytics and PostHog — usage analytics.</li>
          </ul>
          <p className="text-muted-foreground">
            These providers may process information as needed to
            deliver their services, subject to their respective
            privacy policies.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            6. Data Retention
          </h2>
          <p className="text-muted-foreground">
            Academic papers and associated metadata may remain
            available while relevant to the repository. Other
            information is retained as needed for platform
            operation, analytics and handling requests.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            7. Paper Removal and Privacy Requests
          </h2>
          <p className="text-muted-foreground">
            If you believe a paper contains personal information,
            was uploaded without permission, or should be removed,
            please contact us. Include the paper title and its
            page URL so we can review your request.
          </p>
          <p>
            <a
              href="mailto:dsupapers.team@gmail.com"
              className="font-medium text-primary underline underline-offset-4"
            >
              dsupapers.team@gmail.com
            </a>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            8. Policy Updates
          </h2>
          <p className="text-muted-foreground">
            This policy may be updated as the platform evolves.
            Changes will be reflected on this page with an
            updated date.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            9. Contact Us
          </h2>
          <p className="text-muted-foreground">
            For privacy questions or requests, email us at{" "}
            <a
              href="mailto:dsupapers.team@gmail.com"
              className="font-medium text-primary underline underline-offset-4"
            >
              dsupapers.team@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="border-t pt-6">
          <Link
            href="/"
            className="text-sm font-medium text-primary hover:underline"
          >
            ← Back to DSU Papers
          </Link>
        </div>
      </div>
    </main>
  );
}
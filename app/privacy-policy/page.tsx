
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Gihan Chathuranga",
  description:
    "Learn how Gihan Chathuranga collects, uses, stores and protects personal information.",
  alternates: {
    canonical: "https://www.gihanchathuranga.com/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-20 md:px-8">
      <p className="text-sm font-medium uppercase tracking-[.2em] text-accent">
        Your Privacy Matters
      </p>

      <h1 className="mt-4 font-serif text-5xl leading-tight tracking-tight md:text-7xl">
        Privacy Policy
      </h1>

      <div className="mt-10 max-w-3xl space-y-6 text-lg leading-relaxed text-muted">
        <p>
          Your privacy is important to us. It is Gihan Chathuranga&apos;s
          policy to respect your privacy regarding any information we may
          collect from you across our website,{" "}
          <a
            href="https://www.gihanchathuranga.com/"
            className="underline underline-offset-4"
          >
            https://www.gihanchathuranga.com/
          </a>
          , and other sites we own and operate.
        </p>

        <p>
          We only ask for personal information when we truly need it to
          provide a service to you. We collect it by fair and lawful means,
          with your knowledge and consent. We also let you know why we are
          collecting it and how it will be used.
        </p>

        <p>
          We only retain collected information for as long as necessary
          to provide you with your requested service. What data we store,
          we protect using commercially reasonable measures to prevent
          loss, theft, unauthorised access, disclosure, copying, use or
          modification.
        </p>

        <p>
          We do not share personally identifying information publicly or
          with third parties, except when required to do so by law.
        </p>

        <p>
          Our website may link to external sites that are not operated by
          us. Please be aware that we have no control over the content and
          practices of these sites, and cannot accept responsibility or
          liability for their respective privacy policies.
        </p>

        <p>
          You are free to refuse our request for your personal
          information, with the understanding that we may be unable to
          provide you with some of your desired services.
        </p>

        <p>
          Your continued use of our website will be regarded as acceptance
          of our practices around privacy and personal information.
        </p>

        <p>
          If you have any questions about how we handle user data and
          personal information, please feel free to contact us through
          our Contact page.
        </p>
      </div>
    </section>
  );
}

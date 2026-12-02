import React from "react";
import Head from "@docusaurus/Head";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import SupportCta from "../../components/ctas/support-cta";
import {
  AuditTierCards,
  AuditCoverage,
  AiReviewCallout,
  AuditFaq,
} from "../../components/security-audit/audit-sections";

const HERO_BG_STYLE = {
  backgroundImage:
    "radial-gradient(52.86% 64.72% at 50% 6.64%, color-mix(in srgb, var(--ifm-color-secondary) 40%, transparent) 0%, transparent 100%)",
  backgroundRepeat: "no-repeat",
};

const TITLE = "Keycloak Security Audit";
const DESCRIPTION =
  "Audit your Keycloak configuration and deployment against ISO 27001, SOC 2, NIST 800-63B, OWASP ASVS, and NIS2. Automated scans, engineer-reviewed findings, and full deployment audits from the Phase Two team.";

export default function KeycloakSecurityAudit() {
  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <Head>
        <meta
          name="keywords"
          content="keycloak security audit, keycloak audit, keycloak deployment audit, keycloak iso 27001, keycloak soc 2, keycloak compliance, keycloak security review"
        />
      </Head>
      <main className="hosting-page">
        {/* Hero */}
        <section className="subpage-section subpage-hero-section">
          <div
            className="relative isolate overflow-hidden"
            style={HERO_BG_STYLE}
          >
            <div className="mx-auto max-w-7xl px-6 py-24 sm:py-28 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-base/7 font-semibold text-p2blue-400">
                  Security &amp; compliance
                </p>
                <h1 className="mt-2 text-balance text-white">{TITLE}</h1>
                <p className="text--body-large mb-0 mt-6 text-balance font-normal text-gray-300">
                  Your auditor will ask how your identity system is configured,
                  who can change it, and how you&apos;d know if someone tried.
                  We audit Keycloak against ISO 27001, SOC 2, NIST 800-63B,
                  OWASP ASVS, and NIS2, so you have the answers, and the
                  evidence, before they ask.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What we check */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading mb-8">
              <h2 className="text-white">What we check</h2>
              <p className="subpage-section-intro mt-3 text-gray-300">
                Keycloak rarely fails loudly. A misconfiguration usually returns
                success and waits. Every finding names the setting, why it
                matters, how to fix it, and the controls it maps to.
              </p>
            </div>
            <AuditCoverage />
          </div>
        </section>

        {/* Tiers */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading mb-8">
              <h2 className="text-white">
                Start with a scan. Go as deep as your audit needs.
              </h2>
              <p className="subpage-section-intro mt-3 text-gray-300">
                A realm scan finds configuration problems. An audit-ready
                deployment also needs the infrastructure, the upgrade path, the
                logs, and the recovery plan reviewed together. That is the
                Deployment Audit, and it is part of{" "}
                <Link to="/pricing/support" className="link-accent">
                  Silver and Gold support
                </Link>
                .
              </p>
            </div>
            <AuditTierCards />
          </div>
        </section>

        {/* Hosted */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-white">Included with Phase Two hosting</h2>
              <p className="text-gray-300">
                Hosted customers get an automated Keycloak audit of their realms
                as part of their plan. Starter clusters get a simple version. We
                hold SOC 2 Type II and ISO 27001 for the platform underneath, so
                your auditor can rely on our reports for the infrastructure and
                use the audit for the configuration you own. Reports are
                available through our{" "}
                <a
                  href="https://trust.phasetwo.io/"
                  className="link-accent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Trust Center
                </a>
                .
              </p>
              <Link to="/hosting">
                <button
                  type="button"
                  className="btnSecondary mt-2 min-w-[200px]"
                >
                  Explore hosting
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* AI review */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <AiReviewCallout />
          </div>
        </section>

        {/* FAQ */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading mb-8">
              <h2 className="text-white">Questions</h2>
            </div>
            <AuditFaq />
            <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-gray-400">
              Want to fix things before you scan? Start with{" "}
              <Link to="/docs/security" className="link-accent">
                Securing Keycloak in production
              </Link>
              .
            </p>
          </div>
        </section>

        <SupportCta
          sectionClassName="subpage-section cta-section-gradient-secondary"
          primaryText="Have an audit coming up?"
          secondaryText="Let's get you ready for it."
        />
      </main>
    </Layout>
  );
}

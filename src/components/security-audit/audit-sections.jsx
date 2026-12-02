import React, { useState } from "react";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import DemoModal from "../DemoModal";

export const AUDIT_PAGE = "/support/keycloak-security-audit";
const SKILLS_REPO = "https://github.com/p2-inc/keycloak-skills";
const SKILLS_POST = "/blog/keycloak-skills-mcp-launch";
const CLIENT_CHECKER = "/tools/keycloak-client-checker";

const CheckIcon = () => (
  <span
    className="mt-0.5 inline-flex size-5 flex-shrink-0 items-center justify-center rounded-full border-[1.5px] border-p2blue-400 bg-p2blue-500"
    aria-hidden="true"
  >
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
      <path
        d="M10.1791 1.10639C10.4179 0.94065 10.7419 0.968577 10.952 1.19004L11.8198 2.10514C12.0601 2.35857 12.0601 2.76937 11.8198 3.02277L4.43508 10.81C4.19476 11.0633 3.80519 11.0633 3.56488 10.81L0.18022 7.24085C-0.0600894 6.98744 -0.0600573 6.57664 0.18022 6.32321L1.04802 5.40811L1.14417 5.32446C1.38281 5.15833 1.70789 5.18687 1.91822 5.40811L3.99998 7.597L10.0818 1.19004L10.1791 1.10639Z"
        fill="black"
      />
    </svg>
  </span>
);

function useDemoModalConfig() {
  const { siteConfig: { customFields = {} } = {} } = useDocusaurusContext();
  return {
    demoRequestEndpoint:
      typeof customFields.demoRequestEndpoint === "string"
        ? customFields.demoRequestEndpoint
        : undefined,
    turnstileSiteKey:
      typeof customFields.turnstileSiteKey === "string"
        ? customFields.turnstileSiteKey
        : undefined,
  };
}

const TIERS = [
  {
    name: "Free Check",
    price: "Free",
    per: "no account needed",
    desc: "A quick pass over a realm export, run entirely in your browser.",
    features: [
      "Core rule set against one realm",
      "Score and top findings on screen",
      "Full findings report sent to your email",
      "Your realm export never leaves your browser",
    ],
    cta: { label: "Try the Client Checker", to: CLIENT_CHECKER },
    note: "The full realm check is on the way. The Client Checker covers client configuration today.",
  },
  {
    name: "Automated Audit",
    price: "$399",
    per: "first scan",
    desc: "The full rule suite, mapped to the controls your auditor asks about.",
    features: [
      "Up to 3 realms per scan",
      "Every finding with severity and fix steps",
      "Mapped to ISO 27001, SOC 2, NIST 800-63B, OWASP ASVS, and NIS2",
      "Evidence checklist for your audit",
      "$149 per rescan",
      "$99 / month for monitoring: weekly rescans and alerts on drift and new CVEs",
    ],
    cta: { label: "Request an audit", modal: true },
    note: "Included with Phase Two hosting.",
  },
  {
    name: "Reviewed Audit",
    price: "$1,500",
    per: "one time",
    popular: true,
    desc: "The Automated Audit, read and prioritized by a Phase Two engineer.",
    features: [
      "Everything in Automated Audit",
      "60–90 minute review session with a Phase Two engineer",
      "Written, prioritized remediation plan",
      "Credited toward a support engagement started within 60 days",
    ],
    cta: { label: "Request an audit", modal: true },
  },
  {
    name: "Deployment Audit",
    price: "Included",
    per: "with Silver & Gold",
    desc: "A review of your whole Keycloak system, for teams preparing for an audit.",
    features: [
      "Realms, clients, flows, federation, and extensions",
      "Infrastructure, database, caching, network, and secrets",
      "Logging and SIEM, backup and recovery, upgrade path",
      "Control matrix and evidence pack for your auditor",
      "Remediation guided or done for you, then a rescan",
      "Help answering your auditor's questions",
    ],
    cta: { label: "Contact sales", modal: true },
    note: "Part of a support engagement (three-month minimum).",
  },
];

export function AuditTierCards() {
  const [modalOpen, setModalOpen] = useState(false);
  const modalConfig = useDemoModalConfig();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
      {TIERS.map((tier) => (
        <section
          key={tier.name}
          className={
            "relative flex flex-col rounded-[32px] border border-white/10 bg-[var(--ifm-background-surface-color)] p-7 " +
            (tier.popular
              ? "ring-2 ring-secondary-500"
              : "ring-1 ring-white/10")
          }
        >
          {tier.popular && (
            <span className="absolute -top-3 left-7 rounded-full bg-secondary-500 px-3 py-1 text-xs font-semibold text-white">
              Recommended
            </span>
          )}
          <h3 className="mb-0 text-xl font-bold text-white">{tier.name}</h3>
          <p className="mt-3 min-h-[4.5rem] text-sm text-gray-400">
            {tier.desc}
          </p>
          <div className="mt-2">
            <span className="block text-3xl font-bold text-white">
              {tier.price}
            </span>
            <span className="mt-1 block text-sm text-gray-400">
              {tier.per}
            </span>
          </div>
          {tier.cta.modal ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={
                tier.popular
                  ? "btnPrimary btnSupport mt-5 w-full"
                  : "btnPrimary mt-5 w-full"
              }
            >
              {tier.cta.label}
            </button>
          ) : (
            <Link to={tier.cta.to} className="mt-5 block">
              <button type="button" className="btnSecondary w-full">
                {tier.cta.label}
              </button>
            </Link>
          )}
          <ul
            role="list"
            className="ml-0 mt-6 list-none space-y-3 pl-0 text-sm text-gray-300"
          >
            {tier.features.map((f) => (
              <li key={f} className="flex items-start gap-x-2.5">
                <CheckIcon />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          {tier.note && (
            <p className="mb-0 mt-auto pt-6 text-xs text-gray-400">
              {tier.note}
            </p>
          )}
        </section>
      ))}

      <DemoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        demoRequestEndpoint={modalConfig.demoRequestEndpoint}
        turnstileSiteKey={modalConfig.turnstileSiteKey}
      />
    </div>
  );
}

const COVERAGE = [
  {
    t: "Authentication",
    d: "Password policy, brute-force and lockout settings, MFA and passkey enforcement, flow structure, and recovery paths.",
    maps: "ISO 27001 A.5.17, A.8.5 · SOC 2 CC6.1 · NIST 800-63B · NIS2 Art. 21",
  },
  {
    t: "Clients and tokens",
    d: "PKCE, redirect URI wildcards, implicit and password grants, full-scope tokens, service accounts, client policies, and token and session lifetimes.",
    maps: "ISO 27001 A.8.5, A.8.24 · SOC 2 CC6.1, CC6.7 · OWASP ASVS OAuth and OIDC",
  },
  {
    t: "Privileged access",
    d: "Who can administer the master realm and each customer realm, admin role sprawl, and admin-cli exposure.",
    maps: "ISO 27001 A.5.15, A.5.18, A.8.2 · SOC 2 CC6.2, CC6.3",
  },
  {
    t: "Federation",
    d: "Identity provider trust settings, mapper behavior, account linking, and first-login flows.",
    maps: "ISO 27001 A.5.16, A.8.5 · SOC 2 CC6.1",
  },
  {
    t: "Logging and monitoring",
    d: "Login and admin events, what is stored and for how long, and whether events reach your SIEM.",
    maps: "ISO 27001 A.8.15, A.8.16 · SOC 2 CC7.2",
  },
  {
    t: "Versions and extensions",
    d: "Keycloak version and known CVEs, installed extensions, and your upgrade path.",
    maps: "ISO 27001 A.8.8, A.8.9 · SOC 2 CC7.1, CC8.1",
  },
];

export function AuditCoverage() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {COVERAGE.map((c) => (
        <div
          key={c.t}
          className="flex flex-col rounded-2xl border border-white/10 bg-[var(--ifm-background-surface-color)] p-6"
        >
          <h3 className="mb-2 text-base font-semibold text-white">{c.t}</h3>
          <p className="mb-4 text-sm text-gray-400">{c.d}</p>
          <p className="mb-0 mt-auto text-xs text-p2blue-400">{c.maps}</p>
        </div>
      ))}
    </div>
  );
}

export function AiReviewCallout() {
  return (
    <div className="mx-auto max-w-3xl rounded-[24px] border border-white/10 bg-[var(--ifm-background-surface-color)] p-8">
      <h2 className="text-white">
        An AI review is a good start. It will miss things.
      </h2>
      <p className="text-gray-300">
        Asking an AI assistant to look over your Keycloak configuration is a
        reasonable first pass. But Keycloak fails quietly. Mix{" "}
        <code>ALTERNATIVE</code> and <code>REQUIRED</code> executions at the
        same level of a flow and Keycloak drops the alternatives. Create
        executions through the Admin API and their order isn&apos;t the order
        you asked for. Every call returns <code>204</code>, and a
        general-purpose model sees nothing wrong.
      </p>
      <p className="text-gray-300">
        Our open-source{" "}
        <a
          href={SKILLS_REPO}
          className="link-accent"
          target="_blank"
          rel="noopener noreferrer"
        >
          Keycloak skills
        </a>{" "}
        teach your agent these traps, and each one ships with a benchmark.
        Install them for more accurate Keycloak work, then run an audit to catch
        what was still missed.
      </p>
      <div className="mt-6 flex flex-wrap gap-4">
        <a href={SKILLS_REPO} target="_blank" rel="noopener noreferrer">
          <button type="button" className="btnPrimary min-w-[200px]">
            Install the Keycloak skills
          </button>
        </a>
        <Link to={SKILLS_POST}>
          <button type="button" className="btnSecondary min-w-[200px]">
            Read the launch post
          </button>
        </Link>
      </div>
    </div>
  );
}

const FAQ = [
  {
    q: "Will an audit make us compliant?",
    a: "No audit can do that, and we aren't your auditor. It makes you audit-ready: you know where your Keycloak configuration stands against the controls your auditor will test, what to fix first, and what evidence to collect.",
  },
  {
    q: "Is the audit included with hosting?",
    a: "Yes. Phase Two hosting includes an automated Keycloak audit of your realms. Starter clusters get a simple version. For the hosting infrastructure itself, your auditor can rely on our SOC 2 Type II report and ISO 27001 certificate in the Trust Center.",
  },
  {
    q: "Why can't I buy the Deployment Audit on its own?",
    a: "Because it covers your whole Keycloak system, not one realm export: infrastructure, upgrades, logging, recovery, and the remediation that follows. That work takes more than a single session, so it runs inside a Silver or Gold support engagement, which has a three-month minimum.",
  },
  {
    q: "Does my realm export leave my browser?",
    a: "Not for the Free Check, which runs entirely in your browser; we only email you the findings. The Automated Audit runs the full rule suite on our side, under the same SOC 2 and ISO 27001 controls that protect our hosted customers.",
  },
  {
    q: "Which frameworks do you map findings to?",
    a: "ISO 27001 Annex A, SOC 2 Trust Services Criteria, NIST SP 800-63B, OWASP ASVS, and NIS2 Article 21. If your auditor works from another framework, tell us and we'll map to it during a Reviewed or Deployment Audit.",
  },
  {
    q: "Do you audit self-hosted Keycloak and Red Hat build of Keycloak?",
    a: "Yes. The automated tiers work from a realm export of any recent Keycloak version, and the Deployment Audit covers self-hosted infrastructure as well as configuration.",
  },
];

export function AuditFaq() {
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
      {FAQ.map((item) => (
        <div
          key={item.q}
          className="rounded-2xl border border-white/10 bg-[var(--ifm-background-surface-color)] p-6"
        >
          <h3 className="mb-2 text-base font-semibold text-white">{item.q}</h3>
          <p className="mb-0 text-sm text-gray-400">{item.a}</p>
        </div>
      ))}
    </div>
  );
}

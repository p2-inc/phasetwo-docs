import React, { useState } from "react";
import Layout from "@theme/Layout";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Link from "@docusaurus/Link";
import { InlineIcon } from "@iconify/react";
import CardWithIcon from "../../components/CardWithIcon";
import CardWithImage from "../../components/CardWithImage";
import Section from "../../components/Section";
import Cta from "../../components/ctas/homepage-dual-line-cta";
import DemoModal from "../../components/DemoModal";
import { KeycloakSupportPackages } from "../../components/keycloak-support-packages";
import supportStyles from "./styles.module.css";

const HERO_BG_STYLE = {
  backgroundImage:
    "radial-gradient(52.86% 64.72% at 50% 6.64%, color-mix(in srgb, var(--ifm-color-secondary) 40%, transparent) 0%, transparent 100%)",
  backgroundRepeat: "no-repeat",
};

const TOP_METRICS = [
  { value: "< 30 days", label: "average implementation time" },
  { value: "1,000's", label: "of successful deployments" },
  { value: "110%", label: "customer satisfaction" },
];

const TOP_BENEFIT_IMAGES = [
  "/img/structured-project-process.svg",
  "/img/architecture-review-and-scaling.svg",
  "/img/migration-from-any-provider.svg",
];

const TOP_BENEFITS = [
  {
    title: "Structured Project Process",
    description: (
      <p>
        After hundreds of successful projects, we have a proven process for
        executing Keycloak implementations. You'll receive an Onboarding Kit and
        Project Plan with clear deliverables, ownership, and regular cadence
        meetings.
      </p>
    ),
    reverseHorizontal: false,
  },
  {
    title: "Architecture Review and Scaling",
    description: (
      <p>
        Avoid outages, trim costs, and scale your infrastructure to meet demand.
        We've configured systems handling 100K+ active users globally, including
        Kubernetes configurations and{" "}
        <Link
          to="/support/architecture-review-and-scaling"
          className="link-accent"
        >
          deployment strategies
        </Link>
        .
      </p>
    ),
    reverseHorizontal: true,
  },
  {
    title: "Migration from any Provider",
    description: (
      <p>
        <Link to="/support/migrate-to-keycloak" className="link-accent">
          Migrate from Okta, Auth0, WorkOS, PingIdentity
        </Link>
        , or other providers with confidence. We support any Keycloak version,
        including RHBK, from initial testing through production launch.
      </p>
    ),
    reverseHorizontal: false,
  },
];

const SUPPORT_SERVICES = [
  {
    title: "Installation & Configuration",
    description: (
      <>
        Tailored setup to meet your specific needs, including managed testing
        clusters with{" "}
        <Link to="/product/keycloak-and-phase-two" className="link-accent">
          Phase Two extensions
        </Link>{" "}
        and sample applications for rapid integration testing.
      </>
    ),
    icon: "lucide:settings",
  },
  {
    title: "Health Assessment",
    description:
      "Assessment of your current infrastructure and implementation—cluster management, token usage, CLI configuration, upgrade paths, and ongoing periodic reviews.",
    icon: "lucide:git-branch",
  },
  {
    title: "Custom Development",
    description: (
      <>
        <Link to="/blog/customizing-login-pages" className="link-accent">
          Custom login flows
        </Link>
        , authenticators, and full Keycloak extension development.{" "}
        <Link to="/blog/shadcn-keycloak-theme" className="link-accent">
          Brand customization
        </Link>{" "}
        including styles, colors, logos, and CSS.
      </>
    ),
    icon: "lucide:code-2",
  },
  {
    title: "SSO & IdP Onboarding",
    description:
      "Simplified identity provider configuration with our Connect wizards and dashboards. Domain associations, organization structures, and role management.",
    icon: "lucide:headphones",
  },
  {
    title: "Version Upgrades",
    description: (
      <>
        Upgrade support from legacy versions (even{" "}
        <Link to="/support/zero-downtime-upgrades" className="link-accent">
          10+ versions behind
        </Link>
        ) to the latest release. Fast-follow upgrades with new major releases to
        keep you current.
      </>
    ),
    icon: "lucide:graduation-cap",
  },
  {
    title: "Security Audit",
    description: (
      <>
        A{" "}
        <Link to="/support/keycloak-security-audit" className="link-accent">
          Keycloak Security Audit
        </Link>{" "}
        of your configuration and deployment, mapped to ISO 27001, SOC 2, NIST
        800-63B, and NIS2, so you go into your compliance audit ready.
      </>
    ),
    icon: "lucide:shield-check",
  },
  {
    title: "Incident Management",
    description: (
      <>
        <Link to="/support/emergency-support" className="link-accent">
          Emergency escalation
        </Link>{" "}
        to Phase Two when critical authentication incidents occur. Fast triage,
        coordinated response, and expert guidance to restore service quickly.
      </>
    ),
    icon: "lucide:triangle-alert",
  },
];

const FRAMEWORK_LINKS = [
  {
    label: "Next.js",
    href: "https://phasetwo.io/blog/instant-user-managemenet-and-sso-for-nextjs/",
    icon: "devicon:nextjs",
  },
  {
    label: "React",
    href: "https://phasetwo.io/blog/instant-user-managemenet-and-sso-for-reactjs/",
    icon: "simple-icons:react",
  },
  {
    label: "Django",
    href: "https://phasetwo.io/blog/secure-django/",
    icon: "devicon-plain:django",
  },
  {
    label: "Spring Boot + Angular",
    href: "https://phasetwo.io/blog/secure-spring-boot/",
    icon: "simple-icons:spring",
  },
  {
    label: "Nuxt",
    href: "https://phasetwo.io/blog/instant-user-managemenet-and-sso-for-nuxt/",
    icon: "devicon-plain:nuxtjs",
  },
  {
    label: "Vue",
    href: "https://phasetwo.io/blog/instant-user-managemenet-and-sso-for-vue/",
    icon: "ion:logo-vue",
  },
  {
    label: "Svelte",
    href: "https://phasetwo.io/blog/instant-user-management-and-sso-for-sveltekit/",
    icon: "simple-icons:svelte",
  },
  {
    label: "Remix",
    href: "https://phasetwo.io/blog/instant-user-management-and-sso-for-remix/",
    icon: "simple-icons:remix",
  },
];

export default function Support() {
  const { siteConfig: { customFields = {} } = {} } = useDocusaurusContext();
  const demoRequestEndpoint =
    typeof customFields.demoRequestEndpoint === "string"
      ? customFields.demoRequestEndpoint
      : undefined;
  const turnstileSiteKey =
    typeof customFields.turnstileSiteKey === "string"
      ? customFields.turnstileSiteKey
      : undefined;
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <Layout
      title="Enterprise Support for Keycloak"
      description="Phase Two provides Expert Keycloak Support without the enterprise price tag. We help with migration, configuration, and maintenance for hosted and on-prem deployments."
    >
      <main className="hosting-page">
        {/* Hero */}
        <section className="subpage-section subpage-hero-section">
          <div
            className="relative isolate overflow-hidden"
            style={HERO_BG_STYLE}
          >
            <div className="mx-auto max-w-7xl px-6 py-24 sm:py-28 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <h1 className="text-balance text-white">
                  Enterprise Keycloak Support Without the Enterprise Price Tag
                </h1>
                <h4 className="mb-0 mt-6 text-balance font-normal text-gray-300">
                  Migration, scaling, custom development, and 24/7 support for
                  any Keycloak deployment—including RHBK. Get teams productive
                  faster with experts who've completed hundreds of successful
                  projects.
                </h4>

                <div className="mt-10 flex flex-col items-center justify-center gap-4">
                  <button
                    type="button"
                    className="btnPrimary btnSupport min-w-[160px]"
                    onClick={() => setDemoModalOpen(true)}
                  >
                    Let&apos;s talk
                  </button>
                  <Link to="/support/#experts" className="link-primary">
                    Show me pricing <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Top Metrics */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
              {TOP_METRICS.map((metric) => (
                <div key={metric.label} className="px-6 py-8 text-center">
                  <div className="text-2xl font-semibold text-white md:text-3xl">
                    {metric.value}
                  </div>
                  <p className="mb-0 mt-2 text-sm text-gray-300">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top Benefits: Why Organizations Choose Phase Two Support */}
        <section className="subpage-section texture-plus">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading">
              <h2 className="text-white">
                Why Organizations Choose Phase Two Support
              </h2>
            </div>
            <div className="mt-14 flex flex-col gap-12">
              {TOP_BENEFITS.map((benefit, idx) => (
                <CardWithImage
                  key={benefit.title}
                  title={benefit.title}
                  description={benefit.description}
                  imageSrc={TOP_BENEFIT_IMAGES[idx]}
                  imageAlt=""
                  layout="horizontal"
                  reverseHorizontal={benefit.reverseHorizontal}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Other Benefits: Complete Keycloak Support Services */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading">
              <h2 className="text-white">Complete Keycloak Support Services</h2>
            </div>
            <div className="hosting-bento-grid mt-14">
              {SUPPORT_SERVICES.map((service) => (
                <CardWithIcon
                  key={service.title}
                  heading={service.title}
                  description={service.description}
                  icon={
                    <InlineIcon
                      icon={service.icon}
                      className="size-8"
                      style={{ color: "var(--ifm-color-secondary)" }}
                      aria-hidden="true"
                    />
                  }
                  layout="stacked"
                />
              ))}
            </div>

            {/* SSO Connections and Identity Provider (IdP) Onboarding */}
            <p className="text--body-large mb-6 mt-14 text-center text-gray-300">
              SSO Connections and Identity Provider (IdP) Onboarding
            </p>
            <div className={supportStyles.frameworkGrid} role="list">
              {FRAMEWORK_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={supportStyles.frameworkGridCol}
                  role="listitem"
                  title={link.label}
                >
                  <InlineIcon
                    icon={link.icon}
                    style={{ fontSize: "1.68rem", marginRight: "0.4rem" }}
                    aria-hidden="true"
                  />
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Happy Customers */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-[var(--content-width-narrow)] text-center">
              <h3 className="mb-0 text-balance font-normal text-gray-300">
                Phase Two supports customers globally including Tier 1 CDNs,
                global transport companies, digital security providers, and
                digital signage platforms. Our customers have saved hundreds of
                thousands of dollars migrating to Keycloak while delivering
                better user experiences.
              </h3>
            </div>
          </div>
        </section>

        {/* Plans / Pricing Table */}
        <Section id="experts" className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="subpage-section-heading">
              <h2 className="text-white">Support Plans</h2>
            </div>
            <div className={`mt-10 ${supportStyles.supportPagePlansTable}`}>
              <KeycloakSupportPackages />
            </div>
          </div>
        </Section>

        {/* CTA - secondary color */}
        <Cta
          sectionClassName="subpage-section cta-section-gradient-secondary"
          background="secondary"
          primaryText="Working With Your Team is Easy."
          secondaryText="Let Us Show You How."
          showCta
          ctaLabel="See How"
          ctaHref="https://calendar.app.google/tKAMghq8QwTreugS6"
        />

        <DemoModal
          isOpen={demoModalOpen}
          onClose={() => setDemoModalOpen(false)}
          demoRequestEndpoint={demoRequestEndpoint}
          turnstileSiteKey={turnstileSiteKey}
        />
      </main>
    </Layout>
  );
}

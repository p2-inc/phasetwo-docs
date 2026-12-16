import React, { useState } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { InlineIcon } from "@iconify/react";

import Section from "../../components/Section";
import styles from "./styles.module.css";

import CardWithIcon from "../../components/CardWithIcon";
import CardWithImage from "../../components/CardWithImage";
import Cta from "../../components/ctas/homepage-dual-line-cta";
import DemoModal from "../../components/DemoModal";

const HERO = {
  title: "Managed Keycloak Hosting on Dedicated Clusters",
  description:
    "Keep Keycloak and stop operating it. Hosted Keycloak, run as a managed service: your realms, extensions and themes run on a cluster of your own, and we handle the upgrades, backups and monitoring.",
  trialNote:
    "Every Starter cluster starts with a 30-day free trial, then $149/month with unlimited users.",
  imageSrc: "/img/hero-dedicated-clusters.svg",
  primaryCtaLabel: "Try for Free",
  primaryCtaHref: "https://dash.phasetwo.io/",
  contactCtaLabel: "Talk to an Engineer",
  secondaryCtaLabel: "Learn more",
  secondaryCtaHref: "#built-by-experts",
};

const WE_RUN = {
  title: "What We Run for You",
  intro:
    "Self-hosting Keycloak means owning its upgrades, its backups and the pager. With Keycloak as a service on a dedicated cluster, those are ours.",
  cards: [
    {
      title: "Upgrades",
      description:
        "We roll new Keycloak releases out to your cluster, so you aren't scheduling and testing every upgrade yourself.",
      icon: "lucide:refresh-cw",
    },
    {
      title: "Backups",
      description:
        "Your cluster's data is backed up for you. You don't build or maintain a backup job.",
      icon: "lucide:database-backup",
    },
    {
      title: "Monitoring",
      description:
        "We watch every cluster, and the metrics and logs are in Dash for your team as well.",
      icon: "lucide:activity",
    },
    {
      title: "Resilient by design",
      description:
        "Clusters are built from infrastructure as code with multi-zone configurations, so a failure is recovered, not rebuilt by hand.",
      icon: "lucide:layers",
    },
    {
      title: "Moving in",
      description:
        "Already running Keycloak yourself? We help move your existing realms and users onto your new cluster.",
      icon: "lucide:arrow-right-left",
    },
  ],
  compareLabel: "Compare self-hosted and managed",
  compareHref: "/hosting/self-host-vs-managed/",
};

const BUILT_BY_EXPERTS = {
  title: "Built by Keycloak Experts",
  intro:
    "Running Keycloak is the whole company. We write the extensions, we contribute upstream, and we run Keycloak in production for teams that would rather not.",
  cards: [
    {
      title: "Extension authors",
      description:
        "We wrote and maintain Organizations, Magic Links, Events and Webhooks, the Admin Portal and the IdP Wizard. They run on every cluster we host, and they're free to run yourself.",
      icon: "lucide:puzzle",
    },
    {
      title: "Upstream contributors",
      description:
        "Merged pull requests in Keycloak core, moderation on Keycloak Discourse, and talks at KeyConf and Keycloak DevDay. We see changes and regressions early, before they reach your cluster.",
      icon: "lucide:git-pull-request",
    },
    {
      title: "Production operators",
      description:
        "We run Keycloak for customers every day, and we're the official CockroachDB partner for clusters that have to survive losing a region. What we learn on one cluster goes into how we run all of them.",
      icon: "lucide:server-cog",
    },
  ],
  linkLabel: "How we work with the Keycloak community",
  linkHref: "/support/community",
};

const ENHANCED_FEATURES = {
  title: "Enhanced Features that Focus on Application Use Cases",
  intro:
    "Our deployed image extends core (vanilla) Keycloak with open-source extensions for common enterprise application use cases. The image and the extensions are open source, so the community can run them too.",
  cards: [
    {
      title: "Multi-SSO Linking",
      description:
        "Enable users to authenticate using multiple, distinct Identity Providers (IdPs), providing flexibility and ease of use.",
      imageSrc: "/img/multi-sso-linking.svg",
    },
    {
      title: "Self-Management",
      description:
        "Manage your identity across multiple apps without the limitations of connection counts. Self-serve using intuitive dashboards saves time.",
      imageSrc: "/img/self-manage.svg",
    },
    {
      title: "Tenant Isolation & Access Boundaries",
      description:
        "Keep customer organizations cleanly separated with dedicated realms, policies, and access controls built for multi-tenant SaaS.",
      imageSrc: "/img/org-specific-configuration.svg",
    },
  ],
  learnMoreLabel: "Learn More",
  learnMoreHref: "/docs/self-service/dedicated-clusters",
};

const DRIVEN_BY_USAGE = {
  title: "Unlimited Users, Sized for Your Load",
  intro: "Focus on what's important, not on billing.",
  leftLead:
    "Many enterprise authentication solutions (including other managed Keycloak providers) charge by user count. We don’t. Users are unlimited on every tier — what differs is the authentication load each cluster is sized for.",
  leftBody:
    "Hosting is priced per cluster, not per user. Starter is $149/month.",
  cards: [
    {
      title: "",
      description:
        "Starter, Premium, and Enterprise clusters are sized for 5K, 100K, and 500K active users respectively — with no cap on how many users you actually have.",
      icon: "lucide:gauge",
    },
    {
      title: "",
      description:
        "Sizing assumes an active user logs in 30 times and refreshes their token 1,000 times a month. Lighter traffic goes further; heavier traffic goes less far.",
      icon: "lucide:receipt",
    },
    {
      title: "",
      description:
        "These are soft limits — nothing is blocked or surcharged. If performance degrades we work with you to tune the use case or resize the cluster.",
      icon: "lucide:trending-up",
    },
  ],
};

const DASH_MANAGEMENT = {
  title: "Dash-Based Cluster Management",
  intro: "Manage clusters, deployments, access, and operations from one place.",
  cards: [
    {
      title: "Access & roles",
      description:
        "Invite teammates and control permissions with organization roles.",
      icon: "lucide:users",
    },
    {
      title: "Custom domains",
      description:
        "Add a custom domain for a consistent, production-ready login experience.",
      icon: "lucide:globe",
    },
    {
      title: "Themes & extensions",
      description:
        "Upload and roll out themes and extensions with safe, repeatable workflows.",
      icon: "lucide:palette",
    },
    {
      title: "Configuration",
      description:
        "Apply environment variables and deployment settings without manual drift.",
      icon: "lucide:settings-2",
    },
    {
      title: "Billing & invoices",
      description:
        "View invoices and manage payment methods in the billing portal.",
      icon: "lucide:credit-card",
    },
    {
      title: "Observability",
      description:
        "Monitor performance and usage with built-in metrics and logging.",
      icon: "lucide:bar-chart-2",
    },
  ],
};

const NO_LIMITS = {
  title: "No Limits as You Scale",
  intro:
    "Bring your whole team, support every customer identity provider, and grow without per-seat surprises.",
  cards: [
    {
      title: "Unlimited Team Members",
      description:
        "Get your whole team involved without managing individual licenses. Connect your SSO provider for easy login, and control access securely by assigning roles to team members.",
      imageSrc: "/img/unlimited-team-members.svg",
    },
    {
      title: "Unlimited SSO and Federated Logins",
      description:
        "Scale without surprise costs as you onboard new customers. Support thousands of SSO connections for the price of one, handle setup and save time.",
      imageSrc: "/img/unlimited-sso-logins.svg",
    },
  ],
};

const GLOBAL_DEPLOYMENT = {
  title: "Global Deployments",
  intro: "Run Keycloak in the cloud, in any major region around the world.",
  headline:
    "Our clusters are set up to withstand failure and outage with multi-zone and multi-region configurations. Our approach with IaC means that even if something goes horribly wrong, we can get your system back within minutes.",
  imageSrc: "/img/global-deployments.svg",
  residency:
    "Running in Europe? EU clusters are hosted in Frankfurt with backups in Ireland, and your users, credentials and events are never replicated outside the EU.",
  residencyLinkLabel: "EU data residency",
  residencyLinkHref: "/hosting/eu-data-residency/",
};

const COMPLIANCE_HEADLINE =
  "SOC 2 Type II and ISO 27001 certified, with a published GDPR Article 28 data processing agreement.";

const PAGE_CTA = {
  primaryText: "Ready to Try Dedicated Clusters?",
  secondaryText: "Create Your Dedicated Cluster Today.",
  ctaLabel: "Try for Free",
  ctaHref: "https://dash.phasetwo.io/",
};

function SectionHeading({ title, intro, align = "left", introClassName }) {
  return (
    <div
      className={align === "center" ? "text-center" : "subpage-section-heading"}
    >
      <h2 className="text-white">{title}</h2>
      {intro ? (
        <p
          className={[
            "mt-6",
            "text-gray-300",
            introClassName,
            align === "center"
              ? "subpage-section-intro mx-auto"
              : "subpage-section-intro",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {intro}
        </p>
      ) : null}
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon,
  iconNode,
  variant = "default",
  layout = "horizontal",
}) {
  return (
    <CardWithIcon
      variant={variant}
      layout={layout}
      icon={
        iconNode ??
        (icon ? (
          <InlineIcon
            icon={icon}
            className="size-8 text-sky-300"
            aria-hidden="true"
          />
        ) : null)
      }
      iconAlt=""
      heading={title}
      description={description}
    />
  );
}

export default function DedicatedClusters() {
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
      // Canonical page for the "managed keycloak" / "keycloak hosting" cluster. Eight of
      // our URLs were competing for "managed keycloak" and none ranked; this one is the
      // designated target, so it carries the phrase in its title.
      title="Managed Keycloak Hosting on Dedicated Clusters"
      description="Managed Keycloak hosting on dedicated clusters — isolated compute, network and storage for production Keycloak, operated by the authors of the most widely used Keycloak extensions."
    >
      <main className="hosting-page">
        {/* Hero */}
        <section className="subpage-section subpage-hero-section">
          <div
            className="relative isolate overflow-hidden"
            style={{
              backgroundImage:
                "radial-gradient(52.86% 64.72% at 50% 6.64%, color-mix(in srgb, var(--ifm-color-primary) 40%, transparent) 0%, transparent 100%)",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="mx-auto max-w-7xl px-6 py-24 sm:py-28 lg:px-8">
              <div className="mx-auto max-w-2xl text-center">
                <div className="hero-box-image mb-6">
                  <img
                    src={HERO.imageSrc}
                    alt=""
                    className="hero-box-image-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <h1 className="text-white">{HERO.title}</h1>
                <p className="text--body-large mt-6 text-gray-300">
                  {HERO.description}
                </p>

                <div className="mt-10 flex flex-col items-center justify-center gap-4">
                  <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                    <a
                      href={HERO.primaryCtaHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <button className="btnPrimary min-w-[160px]">
                        {HERO.primaryCtaLabel}
                      </button>
                    </a>
                    <button
                      type="button"
                      className="btnSecondary min-w-[160px]"
                      onClick={() => setDemoModalOpen(true)}
                    >
                      {HERO.contactCtaLabel}
                    </button>
                  </div>
                  <p className="mb-0 text-sm text-gray-400">
                    {HERO.trialNote}{" "}
                    <Link to="/pricing/hosting/" className="ilink">
                      See pricing
                    </Link>
                  </p>
                  <Link href={HERO.secondaryCtaHref} className="link-primary">
                    {HERO.secondaryCtaLabel} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What we run for you */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading title={WE_RUN.title} intro={WE_RUN.intro} />

            <div className="mx-auto mt-14 grid max-w-[var(--content-width-narrow)] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {WE_RUN.cards.map((card) => (
                <FeatureCard
                  key={card.title}
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                  layout="stacked"
                />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link to={WE_RUN.compareHref}>
                <button className="btnSecondary min-w-[160px]">
                  {WE_RUN.compareLabel}
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* Built by experts */}
        <Section id="built-by-experts" className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={BUILT_BY_EXPERTS.title}
              intro={BUILT_BY_EXPERTS.intro}
            />

            <div className="mx-auto mt-14 grid max-w-[var(--content-width-narrow)] grid-cols-1 gap-6 md:grid-cols-3">
              {BUILT_BY_EXPERTS.cards.map((card) => (
                <FeatureCard
                  key={card.title}
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                  layout="stacked"
                />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link to={BUILT_BY_EXPERTS.linkHref}>
                <button className="btnSecondary min-w-[160px]">
                  {BUILT_BY_EXPERTS.linkLabel}
                </button>
              </Link>
            </div>
          </div>
        </Section>

        {/* Enhanced features */}
        <section className="subpage-section texture-plus">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={ENHANCED_FEATURES.title}
              intro={ENHANCED_FEATURES.intro}
            />

            <div
              className={[
                "mx-auto mt-14 grid grid-cols-1 gap-6 md:grid-cols-3",
                styles.bentoWide,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {ENHANCED_FEATURES.cards.map((card) => (
                <CardWithImage
                  key={card.title}
                  title={card.title}
                  description={<p className="mb-0">{card.description}</p>}
                  imageSrc={card.imageSrc}
                  imageAlt=""
                />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link to={ENHANCED_FEATURES.learnMoreHref}>
                <button className="btnSecondary min-w-[160px]">
                  {ENHANCED_FEATURES.learnMoreLabel}
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* Driven by usage */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={DRIVEN_BY_USAGE.title}
              intro={DRIVEN_BY_USAGE.intro}
            />

            <div className="mx-auto mt-14 grid max-w-[var(--content-width-narrow)] grid-cols-1 gap-10 lg:grid-cols-10 lg:gap-14">
              <div className="text-gray-300 lg:col-span-4">
                <p className="text--body-large mb-6">
                  {DRIVEN_BY_USAGE.leftLead}
                </p>
                <p className="mb-0">
                  {DRIVEN_BY_USAGE.leftBody}{" "}
                  <Link to="/pricing/hosting/" className="ilink">
                    Compare Premium and Enterprise
                  </Link>
                </p>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-6">
                {DRIVEN_BY_USAGE.cards.map((card, idx) => (
                  <FeatureCard
                    key={card.title || idx}
                    title={card.title}
                    description={card.description}
                    icon={card.icon}
                    layout="horizontal"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dash-based management */}
        <section className="subpage-section texture-plus">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={DASH_MANAGEMENT.title}
              intro={DASH_MANAGEMENT.intro}
            />

            <div className="mx-auto mt-14 grid max-w-[var(--content-width-narrow)] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {DASH_MANAGEMENT.cards.map((card, idx) => (
                <FeatureCard
                  key={card.title || idx}
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                  layout="stacked"
                />
              ))}
            </div>
          </div>
        </section>

        {/* No limits */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={NO_LIMITS.title}
              intro={NO_LIMITS.intro}
              introClassName="text--body-large"
            />

            <div className="mx-auto mt-14 grid max-w-[var(--content-width-narrow)] grid-cols-1 gap-6 lg:grid-cols-2">
              {NO_LIMITS.cards.map((card) => (
                <CardWithImage
                  key={card.title}
                  titleAs="h3"
                  title={card.title}
                  description={<p className="mb-0">{card.description}</p>}
                  imageSrc={card.imageSrc}
                  imageAlt=""
                />
              ))}
            </div>
          </div>
        </section>

        {/* Global deployment */}
        <section
          className={`subpage-section texture-plus ${styles.noBottomPadding}`}
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              title={GLOBAL_DEPLOYMENT.title}
              intro={GLOBAL_DEPLOYMENT.intro}
            />

            <div className="mx-auto max-w-[var(--content-width-narrow)]">
              <h2 className="mb-16 mt-16 text-balance text-center text-white">
                {GLOBAL_DEPLOYMENT.headline}
              </h2>

              <div className="flex justify-center">
                <img
                  src={GLOBAL_DEPLOYMENT.imageSrc}
                  alt=""
                  className="h-auto w-full max-w-[920px]"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <p className="mt-12 text-center text-gray-300">
                {GLOBAL_DEPLOYMENT.residency}{" "}
                <Link
                  to={GLOBAL_DEPLOYMENT.residencyLinkHref}
                  className="ilink"
                >
                  {GLOBAL_DEPLOYMENT.residencyLinkLabel}
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Compliance */}
        <section className="subpage-section">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <h2 className="mx-auto max-w-[640px] text-balance text-center text-white">
              {COMPLIANCE_HEADLINE}
            </h2>
            <p className="mx-auto mt-4 max-w-[640px] text-balance text-center text-gray-300">
              Every hosted plan also includes an{" "}
              <Link
                to="/support/keycloak-security-audit"
                className="link-accent"
              >
                automated Keycloak audit
              </Link>
              , so your own audit covers the configuration as well as the
              platform.
            </p>
          </div>
        </section>

        {/* CTA */}
        <Cta
          sectionClassName="subpage-section cta-section-gradient"
          background="primary"
          primaryText={PAGE_CTA.primaryText}
          secondaryText={PAGE_CTA.secondaryText}
          showCta
          ctaLabel={PAGE_CTA.ctaLabel}
          ctaHref={PAGE_CTA.ctaHref}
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

const path = require("path");

// Google Tag Manager container for phasetwo.io. The production build gets it from
// the GTM_CONTAINER_ID Actions variable; unset, as in a local build, the site loads
// no Google tag at all and src/analytics.js pushes into an array nobody reads.
const GTM_CONTAINER_ID = process.env.GTM_CONTAINER_ID || "";

// Consent Mode defaults go in before the container loads; src/theme/Layout updates
// them from the TermsFeed banner, and the 500ms wait lets a returning visitor's
// stored choice land before the first hit.
//
// The defaults are regional. In the EEA, the UK and Switzerland, where analytics
// cookies need opt-in, every storage type starts denied. Everywhere else analytics
// starts granted and ad storage stays denied. A visitor who rejects tracking in the
// banner is still set to denied, wherever they are.
//
// Do not collapse this back to one global "denied" default. That makes GA4 count
// only visitors who click Accept, worldwide, and the counts drop from the day it
// ships. That is what happened between #461 and this change.
const CONSENT_OPT_IN_REGIONS = [
  // EU member states
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // rest of the EEA, then the UK and Switzerland
  "IS", "LI", "NO", "GB", "CH",
];
const consentDefaultScript = [
  "window.dataLayer = window.dataLayer || [];",
  "function gtag(){dataLayer.push(arguments);}",
  `gtag('consent', 'default', {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_OPT_IN_REGIONS)}, wait_for_update: 500});`,
  "gtag('consent', 'default', {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted', wait_for_update: 500});",
].join("");

// The standard GTM loader, verbatim apart from the container id.
const gtmLoaderScript = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');`;

const googleTagHeadTags = GTM_CONTAINER_ID
  ? [
      { tagName: "script", attributes: {}, innerHTML: consentDefaultScript },
      { tagName: "script", attributes: {}, innerHTML: gtmLoaderScript },
    ]
  : [];

// Manrope is the body and heading face; Inter and JetBrains Mono are used by the
// comparison pages, diagrams and code labels.
const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap";

module.exports = {
  // future: {
  //   experimental_faster: true,
  //   v4: true,
  // },
  title: "Managed Keycloak Hosting and Enterprise Keycloak Support",
  tagline:
    "Fully managed, multi-region, high-availability, Keycloak deployments with top extensions to run for any enterprise. 99.95% uptime SLA. 24/7 support. Built by top Keycloak experts and contributors.",
  url: "https://phasetwo.io",
  baseUrl: "/",
  favicon: "img/favicon.svg",
  trailingSlash: true,
  // "throw", matching the default for onBrokenLinks. It was "log" because the
  // report was 519 false positives from <section id> anchors in src/pages/ that
  // the checker could not see -- see src/components/Section. With those
  // registered the report is empty, so it can gate instead of scroll past.
  onBrokenAnchors: "throw",
  customFields: {
    caseStudyRequestEndpoint:
      process.env.CASE_STUDY_REQUEST_ENDPOINT ||
      "https://marketing-dl.phasetwo-iam.io/api/case-studies/request",
    demoRequestEndpoint:
      process.env.DEMO_REQUEST_ENDPOINT ||
      "https://marketing-dl.phasetwo-iam.io/api/demo-request",
    turnstileSiteKey:
      process.env.TURNSTILE_SITE_KEY || "0x4AAAAAACjXlnccRgW3nXgA",
  },
  headTags: [
    ...googleTagHeadTags,
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossorigin: "anonymous",
      },
    },
    // One request for all three families, loaded without blocking render:
    // every face is display=swap, so text already paints in the fallback
    // font first; the stylesheet only has to arrive before the swap.
    {
      tagName: "link",
      attributes: {
        rel: "preload",
        as: "style",
        href: GOOGLE_FONTS_URL,
        onload: "this.onload=null;this.rel='stylesheet'",
      },
    },
    {
      tagName: "noscript",
      attributes: {},
      innerHTML: `<link rel="stylesheet" href="${GOOGLE_FONTS_URL}">`,
    },
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://www.google-analytics.com",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://www.googletagmanager.com",
      },
    },
  ],
  scripts: [
    {
      src: "https://www.termsfeed.com/public/cookie-consent/4.1.0/cookie-consent.js",
      type: "text/javascript",
      charset: "UTF-8",
      defer: true,
    },
    // Turnstile is not loaded here: src/turnstile.js loads it when a form
    // that needs it opens.
  ],
  themeConfig: {
    announcementBar: {
      id: "keycloak_skills_plugin",
      content:
        'New: <a href="/docs/management-api/ai-agents/">Keycloak Skills</a> - the Phase Two plugin for Claude Code, Cursor and Codex. Fully manage your Keycloak from your coding agent.',
      backgroundColor: "#3fa1e3",
      textColor: "#fff",
      isCloseable: false,
    },
    metadata: [
      { name: "keywords", content: "keycloak, iam, sso" },
      { property: "og:logo", content: "/img/appstore.png", size: "1024x1024" },
      {
        property: "og:image",
        content: "/img/og_image.jpg",
        size: "1200x630",
      },
      { property: "og:logo", content: "/img/playstore.png", size: "512x512" },
    ],
    navbar: {
      title: "",
      logo: {
        alt: "Phase Two",
        src: "img/logo_phase_slash.svg",
      },
      items: [
        // Left side items: Solutions (mega-menu), Developers, Pricing, Resources, Blog
        {
          type: "dropdown",
          label: "Solutions",
          position: "left",
          items: [
            // Platform
            {
              to: "product/keycloak-and-phase-two",
              label: "What are Keycloak and Phase Two",
            },
            {
              to: "product/sso",
              label: "SSO",
            },
            {
              to: "product/sso#idp-wizard",
              label: "IdP Wizard",
            },
            {
              to: "product/identity",
              label: "Identity",
            },
            {
              to: "product/organizations",
              label: "Organizations",
            },
            {
              to: "product/adminportal",
              label: "Admin Portal",
            },
            {
              to: "product/integrations",
              label: "Integrations",
            },
            {
              to: "product/cockroachdb",
              label: "CockroachDB",
            },
            // Hosting
            {
              to: "product/open-source-vs-commercial-offering",
              label: "Open Source vs Commercial Offering",
            },
            {
              to: "product/onprem",
              label: "On-Premise Deployment",
            },
            {
              to: "hosting/dedicated-clusters",
              label: "Dedicated Clusters",
            },
            {
              to: "hosting/self-host-vs-managed",
              label: "Self Host vs Managed",
            },
            {
              to: "hosting/support",
              label: "Hosting Support",
            },
            {
              to: "hosting/configure",
              label: "Dashboard",
            },
            {
              href: "https://trust.phasetwo.io",
              label: "Security & Compliance",
            },
            {
              to: "pricing/hosting",
              label: "Hosting Pricing",
            },
            // Support
            {
              to: "support",
              label: "Enterprise Support",
            },
            {
              to: "contact#rfps",
              label: "RFPs",
            },
            {
              to: "pricing/support",
              label: "Pricing",
            },
            {
              to: "support/migrate-to-keycloak",
              label: "Migration to Keycloak",
            },
            {
              to: "support/emergency-support",
              label: "Emergency Keycloak Assistance",
            },
          ],
          megaMenu: {
            sections: [
              {
                title: "Platform",
                description: "What we ship, end-to-end.",
                accent: "blue",
                links: [
                  {
                    to: "product/keycloak-and-phase-two",
                    activeBasePath: "product/keycloak-and-phase-two",
                    label: "What are Keycloak and Phase Two",
                    sub: "The platform, in one paragraph",
                    icon: "shield",
                  },
                  {
                    to: "product/sso",
                    activeBasePath: "product/sso",
                    label: "SSO",
                    sub: "Standards-based SSO out of the box",
                    icon: "key",
                  },
                  {
                    to: "product/sso#idp-wizard",
                    activeBasePath: "product/sso",
                    label: "IdP Wizard",
                    sub: "Customer self-serve SSO setup",
                    icon: "wand",
                  },
                  {
                    to: "product/identity",
                    activeBasePath: "product/identity",
                    label: "Identity",
                    sub: "Users, groups, federation",
                    icon: "users",
                  },
                  {
                    to: "product/organizations",
                    activeBasePath: "product/organizations",
                    label: "Organizations",
                    sub: "Multi-tenant by design",
                    icon: "org",
                  },
                  {
                    to: "product/adminportal",
                    activeBasePath: "product/adminportal",
                    label: "Admin Portal",
                    sub: "Customer-safe admin UI",
                    icon: "panel",
                  },
                  {
                    to: "product/integrations",
                    activeBasePath: "product/integrations",
                    label: "Integrations",
                    sub: "OIDC, SAML, SCIM",
                    icon: "plug",
                  },
                  {
                    to: "product/cockroachdb",
                    activeBasePath: "product/cockroachdb",
                    label: "CockroachDB",
                    sub: "Distributed storage option",
                    icon: "db",
                  },
                ],
              },

              {
                title: "Managed Hosting",
                description: "How we run it for you.",
                accent: "blue",
                links: [
                  {
                    label: "Open Source vs Commercial Offering",
                    to: "product/open-source-vs-commercial-offering",
                    sub: "What you get with each",
                    icon: "scale",
                  },
                  {
                    label: "On-Premise Deployment",
                    to: "product/onprem",
                    sub: "Run it inside your perimeter",
                    icon: "servers",
                  },
                  {
                    label: "Dedicated Clusters",
                    to: "hosting/dedicated-clusters",
                    sub: "Isolated infra, audited SLA",
                    icon: "cloud",
                  },
                  {
                    label: "Self Host vs Managed",
                    to: "hosting/self-host-vs-managed",
                    sub: "Choosing your operating model",
                    icon: "globe",
                  },
                  {
                    label: "Support",
                    to: "hosting/support",
                    sub: "What's included with hosting",
                    icon: "life",
                  },
                  {
                    label: "Dashboard",
                    to: "hosting/configure",
                    sub: "Operate clusters and realms",
                    icon: "layout",
                  },
                  {
                    label: "Security & Compliance",
                    href: "https://trust.phasetwo.io",
                    sub: "trust.phasetwo.io",
                    icon: "lock",
                    ext: true,
                  },
                  {
                    label: "Pricing",
                    to: "pricing/hosting",
                    sub: "Plans, terms, contact",
                    icon: "bolt",
                  },
                ],
              },
              {
                title: "Enterprise Support",
                description: "When you run it yourself.",
                accent: "magenta",
                links: [
                  {
                    to: "support/enterprise-support",
                    label: "Enterprise Support",
                    sub: "24/7 production SLA",
                    icon: "shield",
                  },
                  {
                    to: "support/24-7-incident-support",
                    label: "24/7 Incident Support",
                    sub: "Named engineers, paged response",
                    icon: "alert",
                  },
                  {
                    label: "Emergency Keycloak Assistance",
                    to: "support/emergency-support",
                    sub: "One-off rescue engagements",
                    icon: "bolt",
                  },
                  {
                    to: "support/on-prem-deployment",
                    label: "On-Prem Deployment",
                    sub: "We deploy, you operate",
                    icon: "servers",
                  },
                  {
                    label: "Migration to Keycloak",
                    to: "support/migrate-to-keycloak",
                    sub: "Move off Auth0, Okta, WorkOS",
                    icon: "migrate",
                  },
                  {
                    to: "support/zero-downtime-upgrades",
                    label: "Zero-Downtime Upgrades",
                    sub: "Stay current, stay live",
                    icon: "refresh",
                  },
                  {
                    to: "support/keycloak-security-audit",
                    label: "Keycloak Security Audit",
                    sub: "Audit-ready for ISO 27001 and SOC 2",
                    icon: "shield",
                  },
                  {
                    to: "support/architecture-review-and-scaling",
                    label: "Architecture Review and Scaling",
                    sub: "Plan for the next 10×",
                    icon: "scale",
                  },
                  {
                    to: "support/community",
                    label: "Community",
                    sub: "Free help, forums, Discord",
                    icon: "community",
                  },
                ],
              },
            ],
            featured: [
              {
                tag: "Security",
                title: "Securing Keycloak in production.",
                desc: "Every common attack on a public realm, what Keycloak covers, and what you configure.",
                cta: "Read the guide",
                to: "docs/security",
              },
              {
                tag: "Data residency",
                title: "Where your Keycloak data lives.",
                desc: "Frankfurt and Ireland, who can reach it, and what runs in the US.",
                cta: "Read post",
                to: "blog/where-your-keycloak-data-lives",
              },
              {
                tag: "Migration",
                title: "Migrating from Okta to Keycloak.",
                desc: "The app inventory that sets the schedule, and how to run both at once.",
                cta: "Read post",
                to: "blog/migrate-okta-to-keycloak",
              },
            ],
            footer: {
              left: "SOC 2 Type 2 · ISO 27001",
              links: [
                {
                  label: "Try it out",
                  href: "https://dash.phasetwo.io/",
                  variant: "try",
                },
                {
                  label: "Talk to sales",
                  to: "contact",
                  variant: "sales",
                },
                {
                  label: "Pricing",
                  to: "pricing/hosting",
                },
              ],
            },
          },
        },
        {
          type: "dropdown",
          label: "Developers",
          position: "left",
          items: [
            {
              to: "docs/introduction",
              activeBasePath: "docs",
              label: "Docs",
            },
            {
              to: "api/",
              activeBasePath: "api",
              label: "API",
            },
            {
              to: "extensions",
              activeBasePath: "extensions",
              label: "Keycloak Extensions",
            },
            {
              to: "tutorials",
              activeBasePath: "tutorials",
              label: "Tutorials",
            },
            {
              href: "https://github.com/p2-inc/",
              label: "GitHub",
            },
          ],
          megaMenu: {
            sections: [
              {
                title: "Build",
                description: "Reference and resources.",
                accent: "blue",
                links: [
                  {
                    to: "docs/introduction",
                    activeBasePath: "docs",
                    label: "Docs",
                    sub: "Guides, recipes, reference",
                    icon: "doc",
                  },
                  {
                    // The section root, not the Extensions API's generated intro:
                    // /api/ now forks into the Management API and the Extensions
                    // API, and the fork page is what explains which one a reader
                    // wants.
                    to: "api/",
                    activeBasePath: "api",
                    label: "API",
                    sub: "Phase Two Management and Extensions APIs",
                    icon: "api",
                  },
                  {
                    to: "tutorials",
                    activeBasePath: "tutorials",
                    label: "Tutorials",
                    sub: "Keycloak deep dives & how-tos",
                    icon: "article",
                  },
                  {
                    to: "tools/login-tracer",
                    activeBasePath: "tools/login-tracer",
                    label: "Login Tracer",
                    sub: "Chrome DevTools extension",
                    icon: "puzzle",
                  },
                  {
                    href: "https://github.com/p2-inc/",
                    label: "GitHub",
                    sub: "github.com/p2-inc",
                    icon: "github",
                    ext: true,
                  },
                ],
              },
              {
                title: "Extensions",
                description: "Open source pieces of the suite.",
                accent: "blue",
                links: [
                  {
                    to: "extensions",
                    activeBasePath: "extensions",
                    label: "Overview",
                    sub: "All Phase Two extensions",
                    icon: "grid",
                  },
                  {
                    to: "extensions/organizations",
                    activeBasePath: "extensions/organizations",
                    label: "Organizations",
                    sub: "Multi-tenant identity",
                    icon: "org",
                  },
                  {
                    to: "extensions/idp-wizard",
                    activeBasePath: "extensions/idp-wizard",
                    label: "IdP Wizard",
                    sub: "Customer-managed SSO",
                    icon: "wand",
                  },
                  {
                    to: "extensions/admin-portal",
                    activeBasePath: "extensions/admin-portal",
                    label: "Admin Portal",
                    sub: "Customer-safe UI",
                    icon: "panel",
                  },
                  {
                    to: "extensions/magic-link",
                    activeBasePath: "extensions/magic-link",
                    label: "Magic Link",
                    sub: "Passwordless email login",
                    icon: "mail",
                  },
                  {
                    to: "extensions/events",
                    activeBasePath: "extensions/events",
                    label: "Events & Webhooks",
                    sub: "Identity event routing",
                    icon: "webhook",
                  },
                  {
                    to: "extensions/themes",
                    activeBasePath: "extensions/themes",
                    label: "Themes",
                    sub: "Login + account UI",
                    icon: "brush",
                  },
                  {
                    to: "extensions/user-migration",
                    activeBasePath: "extensions/user-migration",
                    label: "User Migration",
                    sub: "Zero-reset cutover",
                    icon: "migrate",
                  },
                  {
                    to: "extensions/containers",
                    activeBasePath: "extensions/containers",
                    label: "Containers",
                    sub: "Production K8s images",
                    icon: "box",
                  },
                ],
              },
              {
                title: "Tools",
                description: "Free, and they run in your browser.",
                accent: "blue",
                links: [
                  {
                    to: "tools/jwt-decoder",
                    label: "JWT Decoder",
                    icon: "code",
                  },
                  {
                    to: "tools/jwt-generator",
                    label: "JWT Generator",
                    icon: "key",
                  },
                  {
                    to: "tools/jwks-verifier",
                    label: "JWKS Verifier",
                    icon: "shield",
                  },
                  {
                    to: "tools/oidc-playground",
                    label: "OIDC Playground",
                    icon: "play",
                  },
                  {
                    to: "tools/oidc-discovery",
                    label: "OIDC Discovery",
                    icon: "search",
                  },
                  {
                    to: "tools/oidc-url-inspector",
                    label: "OIDC URL Inspector",
                    icon: "link",
                  },
                  {
                    to: "tools/pkce-generator",
                    label: "PKCE Generator",
                    icon: "hash",
                  },
                  {
                    to: "tools/saml-decoder",
                    label: "SAML Decoder",
                    icon: "doc",
                  },
                  {
                    to: "tools/certificate-decoder",
                    label: "Certificate Decoder",
                    icon: "cert",
                  },
                  {
                    to: "tools/keycloak-client-checker",
                    label: "Client Checker",
                    icon: "check",
                  },
                  {
                    to: "tools/keycloak-docker-compose-generator",
                    label: "Compose Generator",
                    icon: "box",
                  },
                ],
              },
            ],
            featured: [
              {
                tag: "New",
                title: "Free developer tools.",
                desc: "Decode and verify JWTs, SAML, and certificates, and test OIDC flows in your browser.",
                cta: "Open the tools",
                to: "tools/",
              },
              {
                tag: "What's new",
                title: "Keycloak clusters as code.",
                desc: "The Phase Two Management API, API credentials, and a Terraform provider.",
                cta: "Read post",
                to: "blog/phasetwo-management-api",
              },
              {
                tag: "AI",
                title: "Keycloak Skills and the Phase Two MCP server.",
                desc: "Teach Claude to configure Keycloak properly, then let it run the admin work.",
                cta: "Read post",
                to: "blog/keycloak-skills-mcp-launch",
              },
            ],
            footer: {
              left: "Open source, built in public.",
              links: [
                {
                  label: "Try it out",
                  href: "https://dash.phasetwo.io/",
                  variant: "try",
                },
                {
                  label: "View on GitHub",
                  href: "https://github.com/p2-inc/",
                },
                {
                  label: "Read changelog",
                  to: "blog",
                },
              ],
            },
          },
        },
        {
          type: "dropdown",
          label: "Pricing",
          position: "left",
          to: "pricing",
          activeBasePath: "pricing",
          items: [
            {
              label: "Hosting",
              to: "pricing/hosting",
            },
            {
              label: "Support",
              to: "pricing/support",
            },
            {
              label: "Keycloak Alternatives",
              to: "keycloak-alternatives",
            },
          ],
          megaMenu: {
            sections: [
              {
                title: "Plans",
                description: "Choose what you're buying.",
                accent: "blue",
                links: [
                  {
                    to: "pricing/hosting",
                    label: "Hosting",
                    sub: "Managed Keycloak plans",
                    icon: "cloud",
                  },
                  {
                    to: "pricing/support",
                    label: "Support",
                    sub: "Enterprise support tiers",
                    icon: "life",
                  },
                ],
              },
              {
                title: "Compare Keycloak",
                description: "Keycloak vs. commercial IAM.",
                accent: "blue",
                links: [
                  {
                    to: "keycloak-alternatives",
                    activeBasePath: "keycloak-alternatives",
                    label: "All Alternatives",
                    sub: "Compare Keycloak to commercial IAM",
                    icon: "grid",
                  },
                  {
                    to: "keycloak-alternatives/auth0",
                    label: "vs Auth0",
                    sub: "Open-source alternative to Auth0",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/okta",
                    label: "vs Okta",
                    sub: "Open-source alternative to Okta",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/workos",
                    label: "vs WorkOS",
                    sub: "Open-source alternative to WorkOS",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/ping-identity",
                    label: "vs Ping Identity",
                    sub: "Open-source alternative to Ping",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/frontegg",
                    label: "vs FrontEgg",
                    sub: "Open-source alternative to FrontEgg",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/onelogin",
                    label: "vs OneLogin",
                    sub: "Open-source alternative to OneLogin",
                    icon: "scale",
                  },
                  {
                    to: "keycloak-alternatives/azure-ad-b2c",
                    label: "vs Azure AD B2C",
                    sub: "Where to land after B2C's end of sale",
                    icon: "scale",
                  },
                  {
                    to: "blog/open-source-iam",
                    label: "Open-Source IAM",
                    sub: "The roundup",
                    icon: "doc",
                  },
                ],
              },
            ],
            featured: [
              {
                tag: "Estimate",
                title: "What you'd pay vs Auth0.",
                desc: "Most teams save 80%+ moving to managed Keycloak.",
                cta: "See pricing",
                to: "pricing/hosting",
              },
              {
                tag: "Switching?",
                title: "Leaving Azure AD B2C.",
                desc: "What end of sale really means, and the three destinations worth considering.",
                cta: "Read post",
                to: "blog/azure-ad-b2c-end-of-sale",
              },
            ],
            footer: {
              left: "SOC 2 Type 2 · ISO 27001",
              links: [
                {
                  label: "Try it out",
                  href: "https://dash.phasetwo.io/",
                  variant: "try",
                },
                {
                  label: "Talk to sales",
                  to: "contact",
                  variant: "sales",
                },
              ],
            },
          },
        },
        {
          type: "dropdown",
          label: "Resources",
          position: "left",
          items: [
            {
              to: "blog",
              activeBasePath: "blog",
              label: "Blog",
            },
            {
              to: "resources/case-studies",
              activeBasePath: "case-studies",
              label: "Case Studies",
            },
            {
              to: "contact",
              activeBasePath: "contact",
              label: "Contact",
            },
            {
              label: "About",
              to: "company/about",
            },
            {
              label: "Trust Center",
              href: "https://trust.phasetwo.io",
            },
          ],
          megaMenu: {
            sections: [
              {
                title: "Resources",
                description: "Learn, evaluate, get in touch.",
                accent: "blue",
                links: [
                  {
                    to: "blog",
                    activeBasePath: "blog",
                    label: "Blog",
                    sub: "Product news & deep dives",
                    icon: "article",
                  },
                  {
                    to: "resources/case-studies",
                    activeBasePath: "case-studies",
                    label: "Case Studies",
                    sub: "How teams ship with Phase Two",
                    icon: "doc",
                  },
                  {
                    to: "contact",
                    activeBasePath: "contact",
                    label: "Contact",
                    sub: "Talk to the team",
                    icon: "mail",
                  },
                  {
                    to: "company/about",
                    label: "About",
                    sub: "Who we are",
                    icon: "community",
                  },
                  {
                    href: "https://trust.phasetwo.io",
                    label: "Trust Center",
                    sub: "trust.phasetwo.io",
                    icon: "lock",
                    ext: true,
                  },
                ],
              },
            ],
            featured: [
              {
                tag: "Customer",
                title: "Modernizing Keycloak at healthcare scale.",
                desc: "Dexcom upgraded 22→26 with zero customer impact and lower infra cost.",
                cta: "Read case studies",
                to: "resources/case-studies",
              },
              {
                tag: "Case study",
                title: "Modernizing identity at Toppan Merrill.",
                desc: "Replaced Ping + Okta, big budget savings, global rollout.",
                cta: "Read case studies",
                to: "resources/case-studies",
              },
              {
                tag: "Trust",
                title: "ISO 27001 + SOC 2 Type II.",
                desc: "Information security management, audited and certified.",
                cta: "Visit Trust Center",
                href: "https://trust.phasetwo.io",
              },
            ],
            footer: {
              left: "SOC 2 Type 2 · ISO 27001",
              links: [
                {
                  label: "Try it out",
                  href: "https://dash.phasetwo.io/",
                  variant: "try",
                },
                {
                  label: "Talk to sales",
                  to: "contact",
                  variant: "sales",
                },
                {
                  label: "Pricing",
                  to: "pricing/hosting",
                },
              ],
            },
          },
        },
        // Right side items: Log in
        {
          href: "https://dash.phasetwo.io/",
          label: "Log in",
          position: "right",
          buttonType: "btnPrimary",
          title: "Login or Register",
        },
      ],
    },
    footer: {
      style: "light",
      links: [
        {
          title: "Phase Two",
          items: [
            {
              label: "About",
              to: "company/about",
            },
            {
              label: "Blog",
              to: "blog",
            },
            {
              label: "Monthly Updates",
              to: "updates",
            },
            {
              label: "Careers",
              to: "company/careers",
            },
          ],
        },
        {
          title: "Product",
          items: [
            {
              to: "hosting/dedicated-clusters/",
              activeBasePath: "hosting",
              label: "Hosting",
            },
            {
              to: "keycloak-alternatives",
              activeBasePath: "keycloak-alternatives",
              label: "Keycloak Alternatives",
            },
            {
              to: "product/sso",
              activeBasePath: "product/sso",
              label: "SSO",
            },
            {
              to: "product/identity",
              activeBasePath: "product/identity",
              label: "Identity",
            },
            {
              to: "product/organizations",
              activeBasePath: "product/organizations",
              label: "Organizations",
            },
            {
              to: "product/adminportal",
              activeBasePath: "product/adminportal",
              label: "Admin Portal",
            },
            {
              to: "product/onprem",
              activeBasePath: "product/onprem",
              label: "On-Prem",
            },
            {
              to: "product/cockroachdb",
              activeBasePath: "product/cockroachdb",
              label: "CockroachDB",
            },
          ],
        },
        {
          title: "Developers",
          items: [
            {
              label: "Documentation",
              to: "docs/introduction",
            },
            {
              label: "Tutorials",
              to: "tutorials",
            },
            {
              label: "Getting Started",
              to: "docs/getting-started",
            },
            {
              label: "API",
              to: "api/",
            },
            {
              label: "Developer Tools",
              to: "tools/",
            },
            {
              label: "GitHub",
              href: "https://github.com/p2-inc",
            },
            {
              label: "Migrate to Keycloak",
              to: "support/migrate-to-keycloak",
            },
          ],
        },
        {
          title: "Support",
          items: [
            {
              label: "Contact",
              to: "contact",
            },
            {
              label: "Enterprise Support",
              to: "support",
            },
            {
              label: "Bugs & Feature Requests",
              href: "https://github.com/p2-inc/phasetwo/issues",
            },
            {
              label: "support@phasetwo.io",
              href: "mailto:support@phasetwo.io",
            },
            {
              label: "DEV.to",
              href: "https://dev.to/phasetwo",
            },
            {
              label: "Youtube",
              href: "https://www.youtube.com/channel/UCUY2ZvxI0hxpTWO_8w7MjVw",
            },
            {
              label: "Forum Archive",
              href: "https://phasetwo.io/forum/",
            },
          ],
        },
        {
          title: "Legal",
          items: [
            {
              label: "Trust Center",
              href: "https://trust.phasetwo.io",
            },
            {
              label: "Privacy Policy",
              to: "company/privacy",
            },
            {
              label: "Data Processing",
              to: "company/data-processing",
            },
            {
              label: "Government Requests",
              to: "company/government-requests",
            },
            {
              label: "EU Data Residency",
              to: "hosting/eu-data-residency",
            },
            {
              label: "Terms of Use",
              to: "company/terms",
            },
            {
              label: "Subprocessors",
              to: "https://trust.phasetwo.io/subprocessors",
            },
            {
              label: "Service Agreement",
              to: "company/service-agreement",
            },
            {
              label: "SLA",
              to: "company/sla",
            },
            {
              label: "Cookies Policy",
              id: "open_preferences_center",
              to: "#open_preferences_center",
            },
          ],
        },
        {
          title: " ",
          items: [
            {
              html: `
                <img class="footer-logo" src="/img/logo_phase_slash.svg" alt="PhaseTwo" width="114" height="51" />
              `,
            },
            {
              html: `
                <div class="flex space-x-2 mt-2">
                <img class="soc-2-footer block" src="/img/soc2_type2/sensiba-soc2.png" alt="SOC 2 Type 2" width="70px" height="auto" />
                <img class="soc-2-footer block" src="/img/iso27001/Sensiba-ISO-IEC-27001_HighRes_bw_sm.png" alt="ISO 27001" width="70px" height="auto" />
                <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="none" viewBox="-18 -1 142 142" width="70" height="auto"><path fill="#274DD8" d="M.84 13.293c0-7.18 5.82-13 13-13h78.747c7.18 0 13 5.82 13 13v114.351c0 7.18-5.82 13-13 13H13.84c-7.18 0-13-5.82-13-13z"></path><path fill="#191F2C" d="M.84 87.496h104.747v40.148c0 7.179-5.82 13-13 13H13.84c-7.18 0-13-5.82-13-13z"></path><path fill="url(#gdpr_badge_svg__a)" d="M20.303 12.709h65.821V78.53H20.303z"></path><path fill="#fff" d="M60.795 45.62c0-1.046-.85-1.896-1.896-1.896h-.947v-2.842a4.743 4.743 0 0 0-4.738-4.738 4.743 4.743 0 0 0-4.738 4.738v2.842h-.948c-1.045 0-1.895.85-1.895 1.896v7.58c0 1.045.85 1.895 1.895 1.895H58.9c1.045 0 1.895-.85 1.895-1.895zM50.37 40.882a2.846 2.846 0 0 1 2.843-2.843 2.846 2.846 0 0 1 2.843 2.843v2.842H50.37zm-16.428 68.952q-1.584 0-2.826-.702-1.224-.702-1.908-2.07t-.684-3.33q0-1.908.72-3.276a5 5 0 0 1 2.052-2.124q1.35-.738 3.168-.738 2.034 0 3.258.738 1.242.72 1.926 2.304l-2.862 1.134q-.234-.918-.828-1.332t-1.476-.414q-1.332 0-2.07.954-.72.936-.72 2.736 0 1.908.738 2.844.738.918 2.214.918 1.026 0 1.71-.486t.684-1.494v-.18H34.32v-2.07h5.346v6.408H37.56l-.126-1.458a3.35 3.35 0 0 1-1.386 1.224q-.864.414-2.106.414m13.133-12.06q2.79 0 4.266 1.548 1.494 1.548 1.494 4.392t-1.494 4.392q-1.476 1.548-4.266 1.548h-5.04v-11.88zm-.306 9.54q1.512 0 2.196-.9.702-.918.702-2.7t-.702-2.682q-.684-.918-2.196-.918h-1.638v7.2zm13.641-9.54q2.16 0 3.365 1.044Q65 99.844 65 101.734t-1.224 2.934q-1.206 1.026-3.366 1.026h-2.358v3.96h-3.096v-11.88zm-.487 5.598q1.962 0 1.962-1.638t-1.962-1.638h-1.872v3.276zm12.726-5.598q2.124 0 3.294.99 1.188.99 1.188 2.664 0 1.332-.63 2.196-.612.846-1.764 1.242l3.096 4.788h-3.42l-2.538-4.338H70.02v4.338h-3.042v-11.88zm-.432 5.346q.9 0 1.35-.36t.45-1.152q0-1.494-1.8-1.494H70.02v3.006zM22.85 123.555q-.377 1.352-1.39 1.976-1.002.61-2.367.611-1.313 0-2.262-.52a3.6 3.6 0 0 1-1.443-1.521q-.507-.989-.507-2.379 0-1.392.507-2.379a3.5 3.5 0 0 1 1.443-1.508q.949-.533 2.25-.533 1.338 0 2.34.572 1 .571 1.325 1.794l-1.963.793q-.181-.794-.598-1.092-.402-.312-1.027-.312-.936 0-1.469.676-.52.675-.52 1.989 0 1.313.494 1.989.507.675 1.508.676.624 0 1.053-.338.442-.351.598-1.066zm5.092-6.253q1.3 0 2.236.533a3.5 3.5 0 0 1 1.456 1.508q.507.987.507 2.379 0 1.39-.507 2.379a3.6 3.6 0 0 1-1.456 1.521q-.936.52-2.236.52-1.314 0-2.262-.52a3.6 3.6 0 0 1-1.443-1.521q-.507-.989-.507-2.379 0-1.392.507-2.379a3.5 3.5 0 0 1 1.443-1.508q.948-.533 2.262-.533m0 1.755q-.936 0-1.43.676-.495.663-.494 1.989 0 1.326.494 2.002.494.663 1.43.663.922 0 1.417-.663.494-.676.494-2.002t-.494-1.989q-.495-.676-1.417-.676m15.668-1.625v8.58h-1.975v-3.939l.065-2.639h-.026l-2.12 6.578h-1.806l-2.12-6.578h-.025l.065 2.639v3.939h-1.99v-8.58h3.186l1.352 4.368.48 1.82h.027l.494-1.807 1.339-4.381zm5.84 0q1.56 0 2.43.754.885.741.885 2.106t-.884 2.119q-.87.741-2.431.741h-1.703v2.86H45.51v-8.58zm-.351 4.043q1.416 0 1.417-1.183 0-1.183-1.417-1.183h-1.352v2.366zm7.331 2.808h4.303v1.729h-6.539v-8.58h2.236zm7.82-6.851v8.58h-2.235v-8.58zm1.006 8.58 3.016-8.58h2.678l3.003 8.58h-2.3l-.586-1.937h-2.964l-.598 1.937zm3.965-5.525-.65 2.067H70.6l-.624-2.054-.377-1.352h-.026zm13.465-3.055v8.58h-2.483l-2.665-4.641-.65-1.274h-.013l.052 1.586v4.329h-1.976v-8.58h2.483l2.665 4.641.65 1.274h.013l-.052-1.586v-4.329zm9.116 0v1.729h-2.795v6.851H86.77v-6.851h-2.808v-1.729z"></path><defs><pattern id="gdpr_badge_svg__a" width="1" height="1" patternContentUnits="objectBoundingBox"><use xlink:href="#gdpr_badge_svg__b" transform="scale(.00167)"></use></pattern><image xlink:href="data:image/png;base64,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" id="gdpr_badge_svg__b" width="600" height="600"></image></defs></svg>
                </div>
              `,
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Phase Two, Inc.`,
    },
    colorMode: {
      // "light" | "dark"
      defaultMode: "dark",
      disableSwitch: true,
    },
    docs: {
      sidebar: {
        autoCollapseCategories: true,
      },
    },
    algolia: {
      appId: "W4PN7W5A70",
      apiKey: "0a2a3edf5aedd6c4ec8388acc22b2a04",
      indexName: "phasetwo",
      // Optional: see doc section below
      contextualSearch: true,
      exclusionPatterns: ["/landing/**"],
    },
    prism: {
      additionalLanguages: ["java", "yaml", "dart"],
    },
    mermaid: {
      options: {
        themeVariables: {},
      },
    },
  },
  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve("./sidebars.js"),
          editUrl: "https://github.com/p2-inc/phasetwo-docs/tree/main",
          // Feeds a real <lastmod> into the sitemap. Without it Docusaurus has
          // no modification date for a page and the sitemap falls back to build
          // time, which stamps every URL with today.
          showLastUpdateTime: true,
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
        blog: {
          blogSidebarTitle: "News",
          blogSidebarCount: "ALL",
          showLastUpdateTime: true,
          blogDescription:
            "Learn more about how we make Keycloak Hosting and Authentication easy.",
        },
        sitemap: {
          // Emit a real <lastmod> per URL. Without it every page looked equally stale
          // to crawlers, and both competitors were sending the signal while we weren't.
          lastmod: "date",
          // Suppress the blanket priority/changefreq the defaults applied to all ~485
          // URLs. Uniform values on every page carry no information; per-route priority
          // is set in createSitemapItems below.
          changefreq: null,
          priority: null,
          ignorePatterns: [
            // Patterns are matched against the route as generated, which ends in a
            // slash. "/search" alone therefore does NOT exclude "/search/", which is
            // why that URL was still being submitted. The entries below list both
            // forms for anything without a "/**" suffix.
            "/search",
            "/search/",
            "/blog/tags/**",
            "/blog/page/**",
            "/blog/archive/**",
            // Author archives. Adding real bylines in #353 made Docusaurus generate a
            // paginated archive per author -- 10 URLs of nothing but post titles that
            // already have canonical homes. Exactly the same class of thin archive as
            // the tag pages above, and it slipped in with the byline change.
            "/blog/authors",
            "/blog/authors/",
            "/blog/authors/**",
            // Category landing pages: a generated list of links with no content of
            // its own. One per docs plugin instance -- the API reference has twelve.
            "/tutorials/category/**",
            "/docs/category/**",
            "/api/category/**",
            "/updates/category/**",
            // Routes with no indexable content of their own. These also carry noindex;
            // keeping them out of the sitemap stops us asking Google to crawl a page we
            // know is empty. Remove each entry as its page gets real content.
            "/access", // bare Google Form iframe
            "/pricing", // redirect stub -> /pricing/hosting/
          ],
          createSitemapItems: async ({
            defaultCreateSitemapItems,
            ...rest
          }) => {
            const items = await defaultCreateSitemapItems(rest);
            // Commercial and hub pages first, then reference content, then posts.
            const priorityFor = (url) => {
              const { pathname } = new URL(url);
              if (pathname === "/") return 1.0;
              if (
                /^\/(hosting|pricing|product|support|extensions|keycloak-alternatives|tools)\//.test(
                  pathname,
                )
              )
                return 0.9;
              if (/^\/(docs|tutorials|api|guides|articles)\//.test(pathname))
                return 0.8;
              if (/^\/blog\//.test(pathname)) return 0.6;
              // The archive hub is worth crawling; a four-year-old digest is not, so the
              // month pages sit below the blog rather than beside it.
              if (pathname === "/updates/") return 0.7;
              if (/^\/updates\//.test(pathname)) return 0.4;
              return 0.5;
            };
            return items.map((item) => ({
              ...item,
              priority: priorityFor(item.url),
            }));
          },
        },
      }),
    ],
  ],
  plugins: [
    // Generates /llms.txt at build time from the built pages.
    require.resolve("./plugins/llms-txt"),
    [
      // Publishes a raw markdown twin of each content page at the same URL with ".md"
      // appended, and renders the "Copy as Markdown" control that reads it.
      require.resolve("./plugins/markdown-source"),
      {
        // Sections whose pages are written as markdown. Everything else -- landing
        // pages, the search page, category indexes -- has no markdown source to serve.
        include: ["/docs/", "/tutorials/", "/guides/", "/updates/", "/blog/"],
        // The API reference is generated from the OpenAPI specs into React components
        // wrapped around a payload, so its "markdown source" is a title and a sentence.
        // A .md twin there would be an empty page rather than the reference. Both
        // generated trees (/api/ and /api/management/) are covered by the one prefix.
        exclude: ["/api/"],
      },
    ],
    [
      "@docusaurus/plugin-client-redirects",
      {
        // Comparison blog posts migrated to evergreen /keycloak-alternatives/<vendor>/ pages.
        // Preserve link equity from the old (ranking) blog URLs.
        redirects: [
          // /about is being requested and has no page; the about page has always
          // lived under /company/. Conventional path -> real page.
          {
            from: ["/about", "/about-us"],
            to: "/company/about/",
          },
          // The docs section has no page at its root, so /docs/ was a 404. Send it
          // to the introduction, which is the first page of the docs sidebar --
          // the same section-root pattern as /articles -> /tutorials/ below.
          { from: "/docs", to: "/docs/introduction/" },
          // These four Extensions API endpoints had no operationId, so their pages were
          // named after their summaries. They now have operationIds (which the SDKs use
          // as method names), and the generated pages are named after those.
          { from: "/api/list-organizations-for-the-given-user", to: "/api/list-user-organizations/" },
          { from: "/api/list-organization-roles-for-the-given-user-and-org", to: "/api/list-user-roles-in-organization/" },
          { from: "/api/grant-a-user-organization-roles", to: "/api/grant-user-roles-in-organization/" },
          { from: "/api/revoke-organization-roles-from-a-user", to: "/api/revoke-user-roles-in-organization/" },
          // The extension was renamed from SSO Tracer before launch; its privacy
          // policy had already been published at the old URL.
          { from: "/company/sso-tracer-privacy", to: "/company/login-tracer-privacy/" },
          // Dead URLs still being requested, from the 2026-09-07 coverage export.
          // Each target was checked to return 200 before being written here.
          {
            from: "/product/hosting",
            to: "/hosting/",
          },
          {
            from: "/product/magic-link",
            to: "/extensions/magic-link/",
          },
          {
            from: "/product/webhooks",
            to: "/extensions/events/",
          },
          {
            // Misspelled slug with real inbound traffic -- "keyclaok". Points at
            // the final destination, not at the correctly-spelled slug, because
            // that is itself a redirect and a chain is worse than a hop.
            from: "/blog/keyclaok-vs-workos-open-source-alternative",
            to: "/keycloak-alternatives/workos/",
          },
          // The eleven placeholder pages deleted in #353 were deleted but never
          // redirected, so every one of them has been a 404 since 2026-08-31. They sat
          // in the main nav for months, which means the links to them are other
          // people's -- a directory listing, a review, a blog post -- and those cannot
          // be repointed the way the five internal ones were. A 404 throws that away.
          //
          // Each goes to the page that now covers its subject, not to a generic parent:
          // a redirect to something unrelated is treated as a soft 404 and is worth
          // about as much as the 404 it replaced.
          // The Phase Two Connect page was folded into the Self-Hosting section's
          // on-prem distribution page.
          { from: "/docs/hosting/connect", to: "/docs/hosting/on-prem/" },
          { from: "/hosting/backups", to: "/docs/self-service/backups-and-data-retention/" },
          { from: "/hosting/version-upgrades", to: "/docs/self-service/upgrades/" },
          { from: "/hosting/monitoring", to: "/hosting/dedicated-clusters/" },
          { from: "/hosting/customize", to: "/hosting/dedicated-clusters/" },
          { from: "/hosting/security", to: "/hosting/dedicated-clusters/" },
          { from: "/support/theming", to: "/support/" },
          { from: "/support/custom-extensions", to: "/support/" },
          { from: "/support/24-7-on-call", to: "/support/" },
          { from: "/support/version-upgrades", to: "/support/" },
          { from: "/support/guidance-for-scale", to: "/support/" },
          { from: "/support/infrastructure-implementation", to: "/support/" },
          // Stale docs removed in the 2026-10 refresh. Each goes to the page that now
          // covers its subject: the orphaned API description duplicated the
          // Authentication API page, IP allow/deny lists shipped as cluster
          // restrictions, the system audit-event page described events that are
          // not offered, and the guides section and affiliate page were
          // "Coming soon!" placeholders.
          { from: "/docs/api-description", to: "/docs/api/authentication/" },
          { from: "/docs/security/allow-deny-lists", to: "/docs/self-service/restrictions/" },
          { from: "/docs/audit-logs/system", to: "/docs/audit-logs/" },
          { from: "/docs/affiliate", to: "/docs/getting-started/" },
          { from: "/guides", to: "/tutorials/" },
          // The /articles/ section was folded into /tutorials/. These are high-traffic
          // URLs, so every old path redirects rather than 404s. plugin-client-redirects
          // emits meta-refresh + rel=canonical, which is the strongest signal available
          // on static hosting — the same mechanism that carried the vs-vendor blog posts
          // to /keycloak-alternatives/ without losing their positions.
          { from: "/articles", to: "/tutorials/" },
          { from: "/articles/introduction", to: "/tutorials/" },
          { from: "/articles/jwts", to: "/tutorials/jwts/" },
          {
            from: "/articles/category/json-web-tokens-jwt",
            to: "/tutorials/jwts/",
          },
          {
            from: "/articles/jwts/decoding-jwt-structure",
            to: "/tutorials/jwts/decoding-jwt-structure/",
          },
          {
            from: "/articles/jwts/jwt-benefits-drawbacks",
            to: "/tutorials/jwts/jwt-benefits-drawbacks/",
          },
          {
            from: "/articles/jwts/jwt-security-best-practices",
            to: "/tutorials/jwts/jwt-security-best-practices/",
          },
          {
            from: "/blog/keycloak-vs-auth0-open-source-alternative",
            to: "/keycloak-alternatives/auth0/",
          },
          {
            from: "/blog/keycloak-vs-okta-open-source-alternative",
            to: "/keycloak-alternatives/okta/",
          },
          {
            from: "/blog/keycloak-vs-workos-open-source-alternative",
            to: "/keycloak-alternatives/workos/",
          },
          {
            from: "/blog/keycloak-vs-PingIdentity-open-source-alternative",
            to: "/keycloak-alternatives/ping-identity/",
          },
          {
            from: "/blog/keycloak-vs-frontegg-open-source-alternative",
            to: "/keycloak-alternatives/frontegg/",
          },
          {
            from: "/blog/keycloak-vs-onelogin-open-source-alternative",
            to: "/keycloak-alternatives/onelogin/",
          },
          // The framework how-to for Spring Boot moved to the vendor-neutral
          // /tutorials/ section, which is where task-oriented content belongs. One
          // URL owns the topic; the product docs keep the product-specific material.
          {
            from: "/docs/securing-applications/springboot",
            to: "/tutorials/securing-applications/spring-boot",
          },
          // Free shared realms were retired 2026-07-30. The realm docs moved to
          // a cluster-scoped name, and the standalone hosting page they fed was
          // folded into the dedicated-clusters page.
          {
            from: "/docs/self-service/deployments",
            to: "/docs/self-service/realms",
          },
          {
            from: "/hosting/deployments",
            to: "/hosting/dedicated-clusters",
          },
        ],
      },
    ],
    [
      "docusaurus-plugin-openapi-docs",
      {
        id: "openapi",
        docsPluginId: "api",
        config: {
          // The Extensions API -- Phase Two's additions to the Keycloak Admin
          // REST API, served from the customer's own Keycloak realm. Kept at the
          // top of api/ so the 84 published endpoint URLs do not move.
          phasetwo: {
            specPath: "openapi.yaml", // Path to designated spec file
            outputDir: "api", // Output directory for generated .mdx docs
            sidebarOptions: {
              groupPathsBy: "tag",
              categoryLinkSource: "tag",
            },
          },
          // The Management API -- the Phase Two control plane, which manages
          // clusters themselves rather than what is inside them. Different
          // server, different credentials; see api/management-api-index.mdx.
          management: {
            specPath: "openapi-management.yaml",
            outputDir: "api/management",
            sidebarOptions: {
              groupPathsBy: "tag",
              categoryLinkSource: "tag",
            },
          },
        },
      },
    ],
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "api",
        path: "api",
        routeBasePath: "api",
        include: ["**/*.md", "**/*.mdx"],
        sidebarPath: require.resolve("./api-sidebar.js"),
        docItemComponent: "@theme/ApiItem",
      },
    ],
    [
      // Vendor-neutral Keycloak tutorials. These teach open-source Keycloak and run on any
      // deployment; Phase Two appears only in the shared <ProductionNote/> closing block.
      "@docusaurus/plugin-content-docs",
      {
        id: "tutorials",
        path: "tutorials",
        routeBasePath: "tutorials",
        include: ["**/*.md", "**/*.mdx"],
        sidebarPath: require.resolve("./sidebars.tutorials.js"),
        editUrl: "https://github.com/p2-inc/phasetwo-docs/tree/main",
        showLastUpdateTime: true,
      },
    ],
    [
      // The monthly customer update archive. One page a month, each summarising what
      // shipped in Phase Two, what changed in official Keycloak including CVEs, and what
      // we published. The email that goes out on the 1st is built from the same page, so
      // this route is also the email's "view online" link -- see
      // content-marketing/automation/monthly-update/.
      "@docusaurus/plugin-content-docs",
      {
        id: "updates",
        path: "updates",
        routeBasePath: "updates",
        include: ["**/*.md", "**/*.mdx"],
        sidebarPath: require.resolve("./sidebars.updates.js"),
        showLastUpdateTime: true,
      },
    ],
    require.resolve("./plugins/docusaurus-tailwindcss-loader"),
    require.resolve("./sitePlugin"),
  ],
  themes: [
    "@docusaurus/theme-live-codeblock",
    "docusaurus-theme-openapi-docs",
    "@docusaurus/theme-mermaid",
  ],
  markdown: {
    mermaid: true,
  },
};

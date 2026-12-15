import Head from "@docusaurus/Head";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import React from "react";
import Section from "../components/Section";
import Icon from "../components/comparison/Icon";

const SITE = "https://phasetwo.io";
const DASH = "https://dash.phasetwo.io/";

// Every vendor row below was read from that vendor's own pricing and
// documentation pages on 2026-12-14. The Keycloak row was tested on a running
// quay.io/keycloak/keycloak:26.8.2 container the same day -- see the "How the
// Keycloak row was tested" section further down the page.
const CHECKED = "14 December 2026";

const PAGE_META = {
  title: "Keycloak Alternatives: 14 IAM Platforms Compared",
  description:
    "Compare 14 Keycloak alternatives on licence, self-hosting, managed cloud, SAML 2.0 and SCIM 2.0 — and which platforms charge extra for enterprise login.",
  keywords:
    "keycloak alternatives, keycloak alternative, open source keycloak alternative, self hosted keycloak alternative, managed keycloak alternative, keycloak competitors, keycloak vs auth0, keycloak vs okta, keycloak vs cognito, keycloak vs firebase auth, zitadel vs keycloak, authentik vs keycloak, fusionauth vs keycloak, keycloak vs clerk, managed keycloak",
  url: "https://phasetwo.io/keycloak-alternatives/",
};

// ---------------------------------------------------------------------------
// The matrix.
//
// saml / scim are tri-state:
//   "incl"  — available on the entry plan with no add-on, connection fee or
//             per-federated-user meter
//   "gated" — capped, metered, tier-gated, sold as an add-on, or only
//             available under a quote
//   "no"    — the vendor does not offer it in this product
//
// price is tri-state:
//   "yes"     — a rate you can act on is published
//   "partial" — a free allowance is published but the rate above it is not
//   "quote"   — no list pricing published at all
// ---------------------------------------------------------------------------
const ROWS = [
  {
    vendor: "Keycloak (with Phase Two)",
    us: true,
    to: "/hosting/dedicated-clusters/",
    toLabel: "Managed hosting",
    licence: "Open source, Apache 2.0",
    licenceNote: "No licence key, no editions, no paid feature flags",
    oss: true,
    selfHost: true,
    managed: true,
    saml: "incl",
    samlNote: "IdP and SP in the core server",
    scim: "incl",
    scimNote: "Inbound SCIM 2.0 in core since 26.8; outbound via an open-source extension",
    pricing: "Infrastructure. Managed from $149/month, not per user",
    price: "yes",
    priceSrc: "/pricing/hosting/",
    priceSrcLabel: "pricing/hosting",
  },
  {
    vendor: "Auth0",
    to: "/keycloak-alternatives/auth0/",
    licence: "Proprietary",
    licenceNote: "Okta-owned since 2021",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "Enterprise Connections: 1 on Free, 3 on B2B Essentials, 5 on B2B Professional, more as an add-on; none on the B2C tiers",
    scim: "incl",
    scimNote: "Inbound SCIM listed as included on every plan, Free upward",
    pricing: "Per MAU and plan. Free to 25,000 MAU; Essentials from $35/mo (B2C) or $150/mo (B2B)",
    price: "yes",
    priceSrc: "https://auth0.com/pricing",
    priceSrcLabel: "auth0.com/pricing",
  },
  {
    vendor: "Okta (Workforce Identity)",
    to: "/keycloak-alternatives/okta/",
    licence: "Proprietary",
    licenceNote: "Cloud service only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "incl",
    samlNote: "Federation is the product",
    scim: "gated",
    scimNote: "Lifecycle Management: an add-on on Starter, included from Essentials up",
    pricing: "Per user/month. Starter $6, Core Essentials $14, Essentials $17, with a $1,500 annual contract minimum",
    price: "yes",
    priceSrc: "https://www.okta.com/pricing/",
    priceSrcLabel: "okta.com/pricing",
  },
  {
    vendor: "WorkOS",
    to: "/keycloak-alternatives/workos/",
    licence: "Proprietary",
    licenceNote: "Cloud service only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "$125 per SSO connection per month for the first 15, falling to $65 above 50",
    scim: "gated",
    scimNote: "Directory Sync, billed on the same per-connection tiers as SSO",
    pricing: "AuthKit free to 1M MAU, then $2,500/mo per extra 1M; enterprise features per connection",
    price: "yes",
    priceSrc: "https://workos.com/pricing",
    priceSrcLabel: "workos.com/pricing",
  },
  {
    vendor: "Ping Identity",
    to: "/keycloak-alternatives/ping-identity/",
    licence: "Proprietary",
    licenceNote: "PingFederate and Advanced Identity Software run on your own infrastructure",
    oss: false,
    selfHost: true,
    managed: true,
    saml: "gated",
    samlNote: "Capability of the suite, but every capability is a line on a quote",
    scim: "gated",
    scimNote: "SCIM outbound provisioning in PingOne and PingFederate, same caveat",
    pricing: "Quote-based annual contracts, assembled per capability and identity type",
    price: "quote",
    priceSrc: "https://www.pingidentity.com/en/platform/pricing.html",
    priceSrcLabel: "pingidentity.com/pricing",
  },
  {
    vendor: "FrontEgg",
    to: "/keycloak-alternatives/frontegg/",
    licence: "Proprietary",
    licenceNote: "Cloud service only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "Counted against a pooled allowance of 5 enterprise connections, shared with SCIM",
    scim: "gated",
    scimNote: "Draws on the same 5-connection pool as SSO",
    pricing: "Per MAU. Pay-as-you-go starts at $0/mo with 7,500 MAU and 5 enterprise connections; the rate above that is not published",
    price: "partial",
    priceSrc: "https://frontegg.com/pricing",
    priceSrcLabel: "frontegg.com/pricing",
  },
  {
    vendor: "OneLogin",
    to: "/keycloak-alternatives/onelogin/",
    licence: "Proprietary",
    licenceNote: "One Identity-owned; cloud service only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "incl",
    samlNote: "Workforce SSO is the product",
    scim: "gated",
    scimNote: "Provisioning is packaged as a separate module",
    pricing: "Per user, per module",
    price: "partial",
    priceSrc: "https://www.onelogin.com/product/pricing/",
    priceSrcLabel: "onelogin.com/pricing",
  },
  {
    vendor: "Microsoft Entra External ID",
    to: "/keycloak-alternatives/azure-ad-b2c/",
    toLabel: "vs Azure AD B2C",
    licence: "Proprietary",
    licenceNote: "Azure only. Azure AD B2C is end of sale, supported to at least May 2030",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "incl",
    samlNote: "SAML/WS-Fed identity provider federation, inbound",
    scim: "no",
    scimNote: "Microsoft documents no SCIM endpoint for provisioning into an external tenant",
    pricing: "Per MAU. First 50,000 free; the rate above that is a placeholder on Microsoft's own pricing page",
    price: "partial",
    priceSrc: "https://azure.microsoft.com/en-us/pricing/details/microsoft-entra-external-id/",
    priceSrcLabel: "azure.microsoft.com/pricing",
  },
  {
    vendor: "Zitadel",
    to: "/keycloak-alternatives/zitadel/",
    licence: "Open source, AGPL-3.0-only",
    licenceNote: "proto/ and docs Apache 2.0, login app and SDKs MIT; a commercial licence is sold alongside",
    oss: true,
    selfHost: true,
    managed: true,
    saml: "incl",
    samlNote: "IdP and SP in the core; Free and Pro cap you at 3 identity providers",
    scim: "incl",
    scimNote: "SCIM v2.0 inbound, labelled Preview in Zitadel's own docs",
    pricing: "Cloud per daily active user. Free to 100 DAU; Pro $100/mo including 25,000 DAU",
    price: "yes",
    priceSrc: "https://zitadel.com/pricing",
    priceSrcLabel: "zitadel.com/pricing",
  },
  {
    vendor: "authentik",
    to: "/keycloak-alternatives/authentik/",
    licence: "Open source, MIT core",
    licenceNote: "authentik/enterprise/ carries its own separate licence",
    oss: true,
    selfHost: true,
    managed: false,
    saml: "incl",
    samlNote: "Provider and source, both in the open-source edition",
    scim: "incl",
    scimNote: "Inbound source and outbound provider in open source; OAuth token auth to SCIM is Enterprise",
    pricing: "Free self-hosted. Enterprise $5/user/mo workforce or $0.02/user/mo customer, billed annually",
    price: "yes",
    priceSrc: "https://goauthentik.io/pricing/",
    priceSrcLabel: "goauthentik.io/pricing",
  },
  {
    vendor: "Clerk",
    to: "/keycloak-alternatives/clerk/",
    licence: "Proprietary",
    licenceNote: "Cloud service only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "1 connection on Pro and Business, then $75/mo each for connections 2–15; none on the free tier",
    scim: "gated",
    scimNote: "Directory Sync, counted and billed separately from SSO; extra connections $75/mo from 1 January 2027",
    pricing: "Per monthly retained user. Hobby free to 50,000 MRU; Pro $25/mo; Business $300/mo",
    price: "yes",
    priceSrc: "https://clerk.com/pricing",
    priceSrcLabel: "clerk.com/pricing",
  },
  {
    vendor: "FusionAuth",
    to: "/keycloak-alternatives/fusionauth/",
    licence: "Proprietary, source available",
    licenceNote: "Their own licence FAQ says it is not open source",
    oss: false,
    selfHost: true,
    managed: true,
    saml: "incl",
    samlNote: "SAML v2 in every edition; IdP-initiated login is not in Community",
    scim: "gated",
    scimNote: "Enterprise edition only",
    pricing: "Community free and self-hosted. Starter from $162/mo, Essentials and Enterprise from $2,970/mo, billed annually, MAU-driven",
    price: "yes",
    priceSrc: "https://fusionauth.io/pricing",
    priceSrcLabel: "fusionauth.io/pricing",
  },
  {
    vendor: "Amazon Cognito",
    licence: "Proprietary",
    licenceNote: "AWS only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "Metered apart from ordinary sign-ins: 50 federated MAU free per month, then $0.015 each",
    scim: "no",
    scimNote: "User pools expose no SCIM endpoint; AWS's SCIM 2.0 lives in IAM Identity Center, a different service",
    pricing: "Per MAU, by tier. Lite and Essentials free to 10,000 MAU; Essentials $0.015/MAU, Plus $0.020/MAU",
    price: "yes",
    priceSrc: "https://aws.amazon.com/cognito/pricing/",
    priceSrcLabel: "aws.amazon.com/cognito/pricing",
  },
  {
    vendor: "Firebase Auth / Google Identity Platform",
    licence: "Proprietary",
    licenceNote: "Google Cloud only",
    oss: false,
    selfHost: false,
    managed: true,
    saml: "gated",
    samlNote: "Only after upgrading to Identity Platform, SP-initiated only, and metered: free to 50 MAU per project, then $0.015 each",
    scim: "no",
    scimNote: "No SCIM interface in either product",
    pricing: "Per MAU. Email, phone, anonymous and social free to 50,000 MAU, then $0.0055; SAML and OIDC are a separate tier",
    price: "yes",
    priceSrc: "https://cloud.google.com/identity-platform/pricing",
    priceSrcLabel: "cloud.google.com/identity-platform/pricing",
  },
  {
    vendor: "Ory",
    licence: "Open source, Apache 2.0",
    licenceNote: "Kratos, Hydra, Keto and Polis are all Apache 2.0",
    oss: true,
    selfHost: true,
    managed: true,
    saml: "gated",
    samlNote: "Kratos does not speak SAML; self-hosting needs the Ory Polis bridge, and on Ory Network one-click SAML SSO is Enterprise",
    scim: "gated",
    scimNote: "Directory sync is Enterprise on Ory Network; Polis does it when you self-host",
    pricing: "Per average daily active user. Developer free; Production $770/yr plus $0.14/aDAU/mo; Growth $9,350/yr plus $0.12/aDAU/mo",
    price: "yes",
    priceSrc: "https://www.ory.com/pricing",
    priceSrcLabel: "ory.com/pricing",
  },
];

const FILTERS = [
  { key: "oss", label: "Open source", test: (r) => r.oss },
  { key: "selfHost", label: "You can self-host", test: (r) => r.selfHost },
  { key: "managed", label: "Vendor-operated cloud", test: (r) => r.managed },
  { key: "saml", label: "SAML 2.0, no add-on", test: (r) => r.saml === "incl" },
  { key: "scim", label: "SCIM 2.0, no add-on", test: (r) => r.scim === "incl" },
  { key: "price", label: "Publishes a usable price", test: (r) => r.price === "yes" },
];

const STATE_LABEL = { incl: "Included", gated: "Gated", no: "Not available" };
const STATE_CLASS = { incl: "mx-yes", gated: "mx-part", no: "mx-no" };

const VENDOR_LOGOS = [
  { name: "Auth0", src: "/customer-logos/auth0.svg", to: "/keycloak-alternatives/auth0/" },
  { name: "Okta", src: "/customer-logos/okta.svg", to: "/keycloak-alternatives/okta/" },
  { name: "WorkOS", src: "/customer-logos/workos.svg", to: "/keycloak-alternatives/workos/" },
  { name: "Ping Identity", src: "/customer-logos/ping-identity.svg", to: "/keycloak-alternatives/ping-identity/" },
  { name: "FrontEgg", src: "/customer-logos/frontegg.svg", to: "/keycloak-alternatives/frontegg/" },
  { name: "OneLogin", src: "/customer-logos/onelogin.svg", to: "/keycloak-alternatives/onelogin/" },
  { name: "Azure AD B2C", src: "/customer-logos/azure-ad-b2c.svg", to: "/keycloak-alternatives/azure-ad-b2c/" },
  { name: "Zitadel", src: "/customer-logos/zitadel.svg", to: "/keycloak-alternatives/zitadel/" },
  { name: "authentik", src: "/customer-logos/authentik.svg", to: "/keycloak-alternatives/authentik/" },
  { name: "Clerk", src: "/customer-logos/clerk.svg", to: "/keycloak-alternatives/clerk/" },
  { name: "FusionAuth", src: "/customer-logos/fusionauth.svg", to: "/keycloak-alternatives/fusionauth/" },
];

const CARDS = [
  { to: "/keycloak-alternatives/auth0/", logo: "/customer-logos/auth0.svg", title: "vs Auth0", desc: "Open-source alternative to Auth0 — without per-MAU pricing.", cta: "Compare" },
  { to: "/keycloak-alternatives/okta/", logo: "/customer-logos/okta.svg", title: "vs Okta", desc: "Open-source alternative to Okta — for cost and deployment control.", cta: "Compare" },
  { to: "/keycloak-alternatives/workos/", logo: "/customer-logos/workos.svg", title: "vs WorkOS", desc: "Open-source alternative to WorkOS — no per-connection toll.", cta: "Compare" },
  { to: "/keycloak-alternatives/ping-identity/", logo: "/customer-logos/ping-identity.svg", title: "vs Ping Identity", desc: "Open-source alternative to Ping — without the suite contract.", cta: "Compare" },
  { to: "/keycloak-alternatives/frontegg/", logo: "/customer-logos/frontegg.svg", title: "vs FrontEgg", desc: "Open-source alternative to FrontEgg — B2B without per-MAU cost.", cta: "Compare" },
  { to: "/keycloak-alternatives/onelogin/", logo: "/customer-logos/onelogin.svg", title: "vs OneLogin", desc: "Open-source alternative to OneLogin — no per-module pricing.", cta: "Compare" },
  { to: "/keycloak-alternatives/azure-ad-b2c/", logo: "/customer-logos/azure-ad-b2c.svg", title: "vs Azure AD B2C", desc: "Where to land after B2C's end of sale — and what it costs.", cta: "Compare" },
  { to: "/keycloak-alternatives/zitadel/", logo: "/customer-logos/zitadel.svg", title: "vs Zitadel", desc: "Open source on both sides — the licence and the extension model decide it.", cta: "Compare" },
  { to: "/keycloak-alternatives/authentik/", logo: "/customer-logos/authentik.svg", title: "vs authentik", desc: "MIT core with a paid Enterprise tier — against Apache 2.0 with no tiers.", cta: "Compare" },
  { to: "/keycloak-alternatives/clerk/", logo: "/customer-logos/clerk.svg", title: "vs Clerk", desc: "Drop-in components and one US region — against a SAML IdP you run anywhere.", cta: "Compare" },
  { to: "/keycloak-alternatives/fusionauth/", logo: "/customer-logos/fusionauth.svg", title: "vs FusionAuth", desc: "Free for unlimited users, but not open source — and 30 features sit behind a licence key.", cta: "Compare" },
  { to: "/blog/open-source-iam/", icon: "file-text", title: "Open-Source IAM", desc: "The roundup — why open standards beat vendor lock-in.", cta: "Read" },
  { to: "/hosting/dedicated-clusters/", icon: "cloud", title: "Managed Hosting", desc: "Run Keycloak with Phase Two — fixed cost, zero ops burden.", cta: "Learn more" },
];

const FAQS = [
  {
    q: "What are the main alternatives to Keycloak?",
    a: (
      <p>
        Fourteen platforms are worth evaluating, and they fall into three groups. Cloud-only commercial
        platforms: Auth0, Okta, WorkOS, Ping Identity, FrontEgg, OneLogin and Clerk. Hyperscaler services tied
        to one cloud: Microsoft Entra External ID, Amazon Cognito, and Firebase Authentication / Google Identity
        Platform. Other open-source or source-available servers you can run yourself: Zitadel, authentik, Ory
        and FusionAuth. On OAuth 2.0, OpenID Connect and SAML they are far more alike than the marketing
        suggests — the <Link to="#matrix" className="ilink">matrix above</Link> compares them on the things that
        actually differ.
      </p>
    ),
    text: "Fourteen platforms are worth evaluating, in three groups. Cloud-only commercial platforms: Auth0, Okta, WorkOS, Ping Identity, FrontEgg, OneLogin, Clerk. Hyperscaler services tied to one cloud: Microsoft Entra External ID, Amazon Cognito, Firebase Authentication / Google Identity Platform. Open-source or source-available servers you can run yourself: Zitadel, authentik, Ory, FusionAuth.",
  },
  {
    q: "Which Keycloak alternatives are open source and self-hostable?",
    a: (
      <p>
        Three of the fourteen are genuinely open source: Zitadel (AGPL-3.0-only for the server),{" "}
        <Link to="/keycloak-alternatives/authentik/" className="ilink">authentik</Link> (MIT, with a separately
        licensed enterprise directory), and Ory's components (Apache 2.0). FusionAuth is source-available and
        free to self-host, but its own licence FAQ says it is not open source. Ping Identity is proprietary but
        does sell software you run yourself. Keycloak is Apache 2.0 with no licence key and no paid feature
        flags, which is the weakest claim to make about it and also the one nothing else on the list matches.
      </p>
    ),
    text: "Zitadel (AGPL-3.0-only), authentik (MIT core) and Ory's components (Apache 2.0) are open source and self-hostable. FusionAuth is source-available and free to self-host but says it is not open source. Ping Identity is proprietary but sells self-managed software. Keycloak is Apache 2.0 with no licence key.",
  },
  {
    q: "Which Keycloak alternatives include SAML and SCIM without an add-on?",
    a: (
      <p>
        Very few. SAML 2.0 is included on the entry plan at Okta, OneLogin, Microsoft Entra External ID,
        Zitadel, authentik and FusionAuth; at Auth0, Clerk, WorkOS and FrontEgg it is capped or billed per
        connection; at Amazon Cognito and Google Identity Platform federated users are metered separately from
        ordinary ones; Ory needs its Polis bridge or an Enterprise plan; and Ping sells it as a line on a quote.
        SCIM 2.0 is the more reliably gated of the two — Enterprise-only at FusionAuth and on Ory Network, an
        add-on on Okta's entry tier, per-connection at WorkOS and Clerk, and absent from Cognito and Identity
        Platform entirely. Only Zitadel, authentik and Auth0 give it to you on the entry plan. Keycloak ships
        both in the core server.
      </p>
    ),
    text: "SAML 2.0 is on the entry plan at Okta, OneLogin, Microsoft Entra External ID, Zitadel, authentik and FusionAuth. It is capped or per-connection at Auth0, Clerk, WorkOS and FrontEgg, metered separately at Amazon Cognito and Google Identity Platform, bridged or Enterprise-only at Ory, and quoted per capability at Ping Identity. SCIM 2.0 is gated more often still: Enterprise-only at FusionAuth and Ory Network, an add-on on Okta Starter, per-connection at WorkOS and Clerk, and absent from Cognito and Identity Platform. Only Zitadel, authentik and Auth0 give it to you on the entry plan. Keycloak ships both in the core server.",
  },
  {
    q: "Is Keycloak cheaper than Auth0 or Okta?",
    a: (
      <p>
        Usually, but not always, and the reason is the unit rather than the rate. Commercial IAM is billed per
        user, per monthly active user, per daily active user or per connection, so the bill tracks your growth.
        Keycloak has no licence fee at all; what you pay for is the infrastructure it runs on, which is roughly
        flat as the user count rises. The crossover comes early for B2B products that sell SSO, because that is
        exactly where per-connection pricing bites. Below a few thousand users with no enterprise federation,
        a free hyperscaler tier is genuinely cheaper than running anything. Estimate your own case on the{" "}
        <Link to="/pricing/hosting/" className="ilink">hosting pricing</Link> page.
      </p>
    ),
    text: "Usually, because of the unit rather than the rate. Commercial IAM is billed per user, per monthly active user, per daily active user or per connection, so the bill tracks growth. Keycloak has no licence fee; you pay for infrastructure, which is roughly flat as the user count rises. Below a few thousand users with no enterprise federation, a free hyperscaler tier is genuinely cheaper.",
  },
  {
    q: "Can I migrate off Auth0, Okta, or WorkOS to Keycloak?",
    a: (
      <p>
        Yes. Keycloak can import your users and broker authentication to your existing provider during a phased
        cutover, so you can migrate incrementally without disrupting users. We've built tooling and a process
        for exactly this — see <Link to="/support/migrate-to-keycloak/" className="ilink">Migrate to Keycloak</Link>.
      </p>
    ),
    text: "Yes. Keycloak can import your users and broker authentication to your existing provider during a phased cutover, so you can migrate incrementally without disrupting users.",
  },
  {
    q: "What should Azure AD B2C customers migrate to?",
    a: (
      <p>
        Azure AD B2C is end of sale, not end of life — Microsoft supports it until at least May 2030. There are
        three realistic destinations: stay until 2030, move to Microsoft Entra External ID, or move to Keycloak.
        Because B2C custom policies have no converter on any destination, a tenant built on them is rebuilding
        its authentication logic whichever it picks. See{" "}
        <Link to="/keycloak-alternatives/azure-ad-b2c/" className="ilink">Keycloak vs. Azure AD B2C</Link>.
      </p>
    ),
    text: "Azure AD B2C is end of sale, not end of life — Microsoft supports it until at least May 2030. There are three realistic destinations: stay until 2030, move to Microsoft Entra External ID, or move to Keycloak. Because B2C custom policies have no converter on any destination, a tenant built on them is rebuilding its authentication logic whichever it picks.",
  },
];

function StateCell({ state, note }) {
  return (
    <>
      <span className={STATE_CLASS[state]}>{STATE_LABEL[state]}</span>
      <span className="mx-note">{note}</span>
    </>
  );
}

export default function KeycloakAlternatives() {
  const [active, setActive] = React.useState([]);

  const toggle = (key) =>
    setActive((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const tests = FILTERS.filter((f) => active.includes(f.key)).map((f) => f.test);
  const visible = ROWS.filter((r) => tests.every((t) => t(r)));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text } })),
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Keycloak alternatives, compared",
    itemListElement: ROWS.filter((c) => !c.us).map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.vendor,
      ...(c.to ? { url: `${SITE}${c.to}` } : {}),
    })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Keycloak Alternatives", item: PAGE_META.url },
    ],
  };

  return (
    <Layout title={PAGE_META.title} description={PAGE_META.description}>
      <Head>
        <meta name="keywords" content={PAGE_META.keywords} />
        <link rel="canonical" href={PAGE_META.url} />
        <meta property="og:title" content={PAGE_META.title} />
        <meta property="og:description" content={PAGE_META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_META.url} />
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Head>

      <div className="kcvs accent-blue">
        {/* Hero */}
        <header className="hero">
          <div className="glow"></div>
          <section className="hubHero">
            <div className="wrap">
              <div className="hub-mark">
                <span className="ring r3"></span><span className="ring r2"></span><span className="ring"></span>
                <span className="spark" style={{ top: 8, left: 18 }}></span>
                <span className="spark" style={{ top: 30, right: 6, background: "var(--primary-2)" }}></span>
                <span className="spark" style={{ bottom: 14, left: 0 }}></span>
                <span className="spark" style={{ bottom: 2, right: 26 }}></span>
                <div className="glyph"><img src="/img/comparison/phasetwo_logo_icon.svg" alt="" /></div>
              </div>
              <h1>Keycloak alternatives: 14 IAM platforms compared</h1>
              <p className="lede">
                There are about fourteen Keycloak alternatives worth evaluating, and on the core standards —
                OAuth 2.0, OpenID Connect and SAML 2.0 — they differ far less than their marketing does. What
                separates them is narrower and more expensive: which licence you inherit, whether anyone but the
                vendor can run the software, and which of SAML and SCIM you have to buy on top. The matrix below
                is all fourteen on exactly those axes, read from each vendor's own pricing and documentation
                pages on {CHECKED}, with the Keycloak row tested on a running server rather than described.
                New to Keycloak itself? <Link to="/docs/keycloak/" className="ilink">Start with what it is</Link> —
                the realm and client model — before comparing it feature by feature.
              </p>
              <div className="hero-cta">
                <a href="#matrix" className="btn btn-primary btn-lg">Go to the matrix <Icon name="arrow-down" /></a>
                <a href={DASH} target="_blank" rel="noreferrer"><button className="btn btn-ghost btn-lg"><Icon name="zap" /> Try for Free</button></a>
              </div>
              <div className="hero-logostrip">
                <span className="lbl">Compare Keycloak against</span>
                <div className="logos">
                  {VENDOR_LOGOS.map((v) => (
                    <Link key={v.name} to={v.to} title={`Keycloak vs. ${v.name}`}>
                      <img src={v.src} alt={`Keycloak vs. ${v.name}`} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </header>

        {/* Direct answer */}
        <section className="thesis section">
          <div className="wrap">
            <h2>
              Keycloak is an <span className="grad">Apache 2.0</span> identity provider you can self-host or buy
              managed, with SAML 2.0 and SCIM 2.0 in the core server and no licence key. Its alternatives split
              into cloud-only commercial platforms, hyperscaler services tied to one cloud, and other
              open-source servers — and the difference that costs the most money is whether enterprise login is
              included or metered.
            </h2>
          </div>
        </section>

        {/* The matrix */}
        <Section className="section" id="matrix" style={{ background: "var(--bg)" }}>
          <div className="wrap">
            <div className="head" style={{ textAlign: "center", marginBottom: 32 }}>
              <div className="eyebrow" style={{ marginBottom: 16 }}><span className="dot"></span>The matrix</div>
              <h2 className="h-sec">Licence, deployment, SAML, SCIM and what you actually pay for</h2>
              <p className="lede" style={{ maxWidth: 660, margin: "14px auto 0" }}>
                Filter to the shape you need. Combining filters narrows the list — four of the fifteen rows
                survive <em>open source</em> on its own.
              </p>
            </div>

            <div className="mx-filters" role="group" aria-label="Filter the comparison matrix">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={active.includes(f.key) ? "mx-chip on" : "mx-chip"}
                  aria-pressed={active.includes(f.key)}
                  onClick={() => toggle(f.key)}
                >
                  {active.includes(f.key) ? <Icon name="check" size={13} /> : <Icon name="plus" size={13} />}
                  {f.label}
                </button>
              ))}
              {active.length > 0 && (
                <button type="button" className="mx-chip clear" onClick={() => setActive([])}>
                  <Icon name="x" size={13} /> Reset
                </button>
              )}
            </div>

            <p className="mx-count" aria-live="polite">
              Showing {visible.length} of {ROWS.length} platforms
            </p>

            <div style={{ overflowX: "auto" }}>
              <table className="hubtable mx-table">
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Source &amp; licence</th>
                    <th>Self-host</th>
                    <th>Managed</th>
                    <th>SAML 2.0</th>
                    <th>SCIM 2.0</th>
                    <th>What you pay for</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.vendor} className={r.us ? "p2row" : undefined}>
                      <td className="plat">{r.vendor}</td>
                      <td>
                        {r.licence}
                        <span className="mx-note">{r.licenceNote}</span>
                      </td>
                      <td>{r.selfHost ? <span className="yes">Yes</span> : <span className="no">No</span>}</td>
                      <td>{r.managed ? <span className="yes">Yes</span> : <span className="no">No</span>}</td>
                      <td><StateCell state={r.saml} note={r.samlNote} /></td>
                      <td><StateCell state={r.scim} note={r.scimNote} /></td>
                      <td>
                        {r.pricing}
                        <span className="mx-note">
                          {r.price === "quote" && "No list pricing published. "}
                          {r.price === "partial" && "Only part of the rate card is published. "}
                          {r.priceSrc.startsWith("/") ? (
                            <Link to={r.priceSrc}>{r.priceSrcLabel}</Link>
                          ) : (
                            <a href={r.priceSrc} target="_blank" rel="noreferrer nofollow">{r.priceSrcLabel}</a>
                          )}
                        </span>
                      </td>
                      <td>
                        {r.to ? (
                          <Link to={r.to}>{r.toLabel || `Keycloak vs. ${r.vendor}`} →</Link>
                        ) : (
                          <span className="no">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center" }}>
                        Nothing matches every filter at once. That is the finding, not a bug — clear one and try
                        again.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="footnote" style={{ maxWidth: 820, margin: "18px auto 0" }}>
              Figures are each vendor's published list pricing on {CHECKED}, not a quote, and commercial pricing
              changes often — confirm with the vendor before you budget. A dash in the last column means we have
              not written the side-by-side page yet; the row's data was gathered the same way as every other.
            </p>
          </div>
        </Section>

        {/* Reading the matrix */}
        <section className="section-sm" style={{ background: "var(--bg-2)", borderTop: "1px solid var(--line)" }}>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <h2 className="h-sec" style={{ fontSize: 28, marginBottom: 20 }}>Four things the table shows that a feature list doesn't</h2>

            <h3>1. At both hyperscalers, enterprise login is a separate meter</h3>
            <p>
              Amazon Cognito gives you 10,000 monthly active users free on its Lite and Essentials tiers. Users
              who arrive through SAML 2.0 or OIDC federation get their own allowance: <strong>50 a month</strong>,
              after which they cost $0.015 each. Google Identity Platform has the same shape — 50,000 free MAU
              for email, phone, anonymous and social sign-in, and a separate "Tier 2" for OIDC and SAML that is
              free to <strong>50 MAU per project</strong> and then $0.015 each. Two unrelated vendors landed on
              an allowance for enterprise federation three orders of magnitude smaller than the one for consumer
              login. On Firebase the gap is wider still, because SAML is not in Firebase Authentication at all:
              you have to upgrade the project to Identity Platform first, and only the service-provider-initiated
              flow is supported.
            </p>

            <h3>2. SCIM is the most reliably gated feature in the category</h3>
            <p>
              Cross-domain provisioning is what makes an IdP usable by an IT department, and almost everyone
              charges for it: Enterprise edition only at FusionAuth and on Ory Network, an add-on on Okta's
              Starter plan, $125 per directory connection per month at WorkOS, $75 per connection at Clerk from
              1 January 2027, and drawn from a pooled five-connection allowance at FrontEgg. Amazon Cognito user
              pools have no SCIM endpoint at all — AWS's SCIM 2.0 implementation lives in IAM Identity Center,
              which is a different service with a different user store — and neither Firebase Authentication nor
              Identity Platform has one. Four platforms give you SCIM without a tier change:{" "}
              <Link to="/keycloak-alternatives/authentik/" className="ilink">authentik</Link>,{" "}
              <Link to="/keycloak-alternatives/zitadel/" className="ilink">Zitadel</Link> (whose own docs still
              label it Preview), Auth0 (inbound only), and Keycloak.
            </p>

            <h3>3. Six vendors, six different billing units</h3>
            <p>
              Okta bills per user per month. Auth0, FrontEgg, Cognito, Identity Platform and Microsoft bill per
              monthly active user, and each defines "active" slightly differently. Clerk bills per{" "}
              <em>monthly retained</em> user — someone who comes back at least 24 hours after signing up. Zitadel
              bills per daily active user. Ory bills per <em>average</em> daily active user, the month's daily
              counts divided by the days in the month. WorkOS mostly bills per connection. Comparing the headline
              numbers across those units is meaningless; take your own last 90 days of logins and run them
              through each definition before you trust any total.
            </p>

            <h3>4. Four of the fifteen do not publish a price you can act on</h3>
            <p>
              Ping Identity publishes no list pricing at all — the pricing page is a contact form. Microsoft
              publishes the 50,000-MAU free allowance for Entra External ID but renders the rate above it as a
              placeholder. FrontEgg publishes a $0 entry plan but not the rate past 7,500 MAU. OneLogin's
              pricing page did not return readable content to our automated request on {CHECKED}, so its row
              describes the model rather than a number. That is not a scandal, but it is a planning constraint:
              for those four, the budget cannot be estimated without a sales conversation.
            </p>
          </div>
        </section>

        {/* Keycloak row proof */}
        <section className="section-sm">
          <div className="wrap" style={{ maxWidth: 820 }}>
            <h2 className="h-sec" style={{ fontSize: 28, marginBottom: 20 }}>How the Keycloak row was tested</h2>
            <p>
              Every other row is a reading of someone's documentation. The Keycloak row is a reading of a running
              server: a stock <code>quay.io/keycloak/keycloak:26.8.2</code> container in <code>start-dev</code>,
              with no licence key, no feature flags and no configuration beyond the bootstrap admin.
            </p>
            <pre><code>{`docker run -d --name kc --memory 1536m -p 8080:8080 \\
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \\
  quay.io/keycloak/keycloak:26.8.2 start-dev

# SAML 2.0 IdP metadata, with nothing configured
curl -s -o /dev/null -w '%{http_code}\\n' \\
  http://localhost:8080/realms/master/protocol/saml/descriptor
# 200

# SCIM is on at server level in 26.8 but off per realm. Turn it on:
kcadm.sh update realms/myrealm -s scimApiEnabled=true

# then, with a confidential client whose token carries the SCIM base URL
# as its audience and the realm-management manage-users role:
curl -s -X POST -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/scim+json" \\
  -d '{"schemas":["urn:ietf:params:scim:schemas:core:2.0:User"],
       "userName":"scim.demo","active":true}' \\
  http://localhost:8080/realms/myrealm/scim/v2/Users
# 201 Created`}</code></pre>
            <p>
              Both worked, which is the claim in the row. The honest second half is what the server reports about
              itself. Its own <code>/ServiceProviderConfig</code> says <code>patch</code> and <code>filter</code>{" "}
              are supported with a <code>maxResults</code> of 100, and that <code>bulk</code>, <code>sort</code>,{" "}
              <code>etag</code> and <code>changePassword</code> are <strong>not</strong>. And the direction
              matters: Keycloak is a SCIM <em>service provider</em>, so external systems push users into it.
              Pushing users out to downstream applications is not in the core server — it comes from the
              open-source{" "}
              <Link to="/docs/organizations/scim/" className="ilink">Organizations SCIM extension</Link> we
              maintain, which gives each organization its own endpoint and is still marked experimental. If you
              want to try the inbound side yourself, the{" "}
              <Link to="/tutorials/scim/getting-started/" className="ilink">SCIM API tutorial</Link> walks
              through the client and audience setup the snippet above skips, and{" "}
              <Link to="/tutorials/scim/filtering/" className="ilink">SCIM filtering and pagination</Link> covers
              the <code>maxResults</code> limit in practice.
            </p>
          </div>
        </section>

        {/* When not to pick Keycloak */}
        <section className="section-sm" style={{ background: "var(--bg-2)", borderTop: "1px solid var(--line)" }}>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <h2 className="h-sec" style={{ fontSize: 28, marginBottom: 20 }}>When you should not pick Keycloak</h2>
            <p>Four cases where something else on this list is the better answer.</p>
            <ul>
              <li>
                <strong>You want a login box this week and will never sell to an enterprise.</strong> Clerk's
                prebuilt React and Next.js components, or Firebase Authentication on its free tier, will get a
                consumer product to production faster than any server you operate. Keycloak's value shows up at
                the point where you need federation, and if that point never arrives you have paid for a cluster
                for nothing.
              </li>
              <li>
                <strong>You are entirely inside one cloud and under its free tier.</strong> Under 10,000 monthly
                active users on AWS with no SAML, Cognito costs nothing. Under 50,000 on Azure, Entra External ID
                costs nothing. Running Keycloak costs a cluster either way. The calculation changes the moment
                federated users appear, because those are the ones that are metered — but until then, free is
                hard to beat.
              </li>
              <li>
                <strong>You need outbound provisioning into downstream SaaS today.</strong> Keycloak's built-in
                SCIM is inbound. authentik ships an outbound SCIM provider in its open-source edition, and
                PingFederate and PingOne do outbound provisioning as a product feature. Our extension does it
                too, per organization, but it is experimental and we would rather say so here than have you find
                out in a migration.
              </li>
              <li>
                <strong>Nobody on your team will own upgrades.</strong> Keycloak is a server. Someone has to
                patch it, upgrade across minor versions, and be awake when the database fails over. If that
                person does not exist, self-hosting is the wrong shape — though the answer to that is usually{" "}
                <Link to="/hosting/dedicated-clusters/" className="ilink">managed Keycloak</Link> rather than a
                per-user platform, and we wrote up{" "}
                <Link to="/hosting/self-host-vs-managed/" className="ilink">the self-host versus managed
                trade-off</Link> separately.
              </li>
            </ul>
          </div>
        </section>

        {/* Method */}
        <section className="section-sm">
          <div className="wrap" style={{ maxWidth: 820 }}>
            <h2 className="h-sec" style={{ fontSize: 28, marginBottom: 20 }}>How the other fourteen rows were checked</h2>
            <p>
              Each row was read from the vendor's own pricing page and product documentation on {CHECKED}, and
              every row links to the pricing page it came from so you can check our reading against theirs. We
              used no third-party pricing aggregators; several of them carry figures that the vendors' own pages
              contradict. Three things we could not confirm, and have marked as such rather than guessed:
              Microsoft's per-MAU rate above the first 50,000 (a placeholder on their page), FrontEgg's rate
              above 7,500 MAU, and OneLogin's current list tiers. Ping Identity publishes nothing to confirm.
            </p>
            <p>
              Where a vendor's wording and ours disagree, theirs is right and we would like to know — the page
              carries a date for that reason. The rationale for how this page is structured lives in our private
              content-marketing repository rather than here.
            </p>
          </div>
        </section>

        {/* Vendor card grid */}
        <section className="section-sm" style={{ background: "var(--bg-2)", borderTop: "1px solid var(--line)" }}>
          <div className="wrap">
            <div className="head" style={{ textAlign: "center", marginBottom: 36 }}>
              <h2 className="h-sec" style={{ fontSize: 26 }}>Pick a head-to-head comparison</h2>
            </div>
            <div className="cardgrid">
              {CARDS.map((c) => (
                <Link key={c.title} className="vcard" to={c.to}>
                  {c.logo ? (
                    <div className="vcard-logo"><img src={c.logo} alt="" /></div>
                  ) : (
                    <div className="vtile"><Icon name={c.icon} size={20} /></div>
                  )}
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  <span className="go">{c.cta} <Icon name="arrow-right" size={14} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Already using */}
        <section className="using section">
          <div className="wrap inner">
            <div className="eyebrow" style={{ marginBottom: 18 }}><span className="dot"></span>Migration</div>
            <h2 className="h-sec">Already on Auth0, Okta, or WorkOS?</h2>
            <p className="lede" style={{ margin: "16px auto 26px", maxWidth: 580 }}>Moving to Keycloak is more approachable than most teams expect. We import users, broker authentication during a phased cutover, and move you off your current vendor without disrupting access.</p>
            <Link to="/support/migrate-to-keycloak/" className="btn btn-primary btn-lg"><Icon name="arrow-right-left" /> See how we migrate teams to Keycloak</Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq section">
          <div className="wrap">
            <div className="head">
              <div className="eyebrow" style={{ marginBottom: 16 }}><span className="dot"></span>FAQ</div>
              <h2 className="h-sec">Frequently asked questions</h2>
            </div>
            <div className="faq-list">
              {FAQS.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q} <span className="pm"><Icon name="plus" /></span></summary>
                  <div className="ans">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bigcta section">
          <div className="wrap">
            <h2>Shortlisted Keycloak?<br />Start a 30-day Starter trial and run the thing.</h2>
            <p>A real cluster beats a comparison table, including this one. Spin one up, point your app at it, and see whether the row above holds.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 8 }}>
              <a href={DASH} target="_blank" rel="noreferrer"><button className="btn btn-primary btn-lg"><Icon name="zap" /> Try for Free</button></a>
              <Link to="/pricing/hosting/" className="btn btn-ghost btn-lg">See hosting pricing</Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

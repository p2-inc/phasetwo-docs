// sidebars.tutorials.js
//
// Track structure follows ideas/tutorials/tutorial-ideas.md in the content-marketing repo.
// Tracks are added as their first tutorials land — an empty category renders as a dead end.

module.exports = {
  tutorials: [
    "index",
    {
      type: "category",
      label: "Getting started",
      link: { type: "generated-index" },
      items: [
        "getting-started/run-keycloak-locally",
        "getting-started/first-realm-client-user",
        "getting-started/your-first-token",
        "getting-started/admin-cli",
      ],
    },
    {
      type: "category",
      label: "Securing applications",
      link: { type: "generated-index" },
      items: [
        "securing-applications/validating-tokens",
        "securing-applications/spring-boot",
        "securing-applications/express-passport",
        "securing-applications/gateway",
      ],
    },
    {
      type: "category",
      label: "Identity providers and federation",
      link: { type: "generated-index" },
      items: [
        "identity-providers/social-login",
        "identity-providers/ldap",
        "identity-providers/attribute-mapping",
        "identity-providers/saml-sp",
        "identity-providers/entra-id",
      ],
    },
    {
      type: "category",
      label: "Authentication",
      link: { type: "generated-index" },
      items: [
        "authentication/totp-mfa",
        "authentication/passkeys-webauthn",
        "authentication/custom-flows",
        "authentication/magic-links",
        "authentication/smtp",
      ],
    },
    {
      type: "category",
      label: "Authorization and multi-tenancy",
      link: { type: "generated-index" },
      items: [
        "authorization/roles-and-groups",
        "authorization/abac",
        "authorization/multi-tenancy",
      ],
    },
    {
      type: "category",
      label: "JSON Web Tokens (JWT)",
      link: { type: "doc", id: "jwts/index" },
      items: [
        "jwts/decoding-jwt-structure",
        "jwts/jwt-benefits-drawbacks",
        "jwts/jwt-security-best-practices",
      ],
    },
    {
      type: "category",
      label: "Users, profiles, and lifecycle",
      link: { type: "generated-index" },
      items: [
        "users/user-profile",
        "users/application-initiated-actions",
        "users/personal-data-gdpr",
      ],
    },
    {
      type: "category",
      label: "Clients, scopes, and mappers",
      link: { type: "generated-index" },
      items: [
        "clients/oidc-client-types",
        "clients/protocol-mappers",
        "clients/audience",
        "clients/service-accounts",
      ],
    },
    {
      type: "category",
      label: "Sessions and tokens",
      link: { type: "generated-index" },
      items: [
        "sessions/timeouts",
        "sessions/oidc-logout",
        "sessions/token-exchange",
      ],
    },
    {
      type: "category",
      label: "Mobile apps",
      link: { type: "generated-index" },
      items: ["mobile-apps/app-association-files"],
    },
    {
      type: "category",
      label: "SCIM provisioning",
      link: { type: "generated-index" },
      items: [
        "scim/getting-started",
        "scim/filtering",
        "scim/attribute-mapping",
      ],
    },
    {
      type: "category",
      label: "Workflows",
      link: { type: "generated-index" },
      items: [
        "workflows/getting-started",
        "workflows/user-onboarding",
        "workflows/user-offboarding",
      ],
    },
    {
      type: "category",
      label: "Realm administration",
      link: { type: "generated-index" },
      items: [
        "admin/fine-grained-permissions-v2",
        "admin/delegated-administration",
        "admin/realm-keys",
        "admin/email-xoauth2",
      ],
    },
    {
      type: "category",
      label: "Emerging standards",
      link: { type: "generated-index" },
      items: ["emerging/mcp-server-auth", "emerging/oid4vci-issuer"],
    },
    {
      type: "category",
      label: "Data protection and exit",
      link: { type: "generated-index" },
      items: [
        "data-protection/event-retention",
        "data-protection/exit-export",
        "data-protection/realm-key-management",
      ],
    },
    {
      type: "category",
      label: "Extending Keycloak",
      link: { type: "generated-index" },
      items: [
        "extending/first-spi",
        "extending/custom-authenticator",
        "extending/event-listener",
        "extending/user-storage-readonly",
        "extending/user-storage-advanced",
        "extending/custom-rest-endpoints",
      ],
    },
    {
      type: "category",
      label: "Customization",
      link: { type: "generated-index" },
      items: ["customization/login-theme"],
    },
    {
      type: "category",
      label: "Operations",
      link: { type: "generated-index" },
      items: [
        "operations/kubernetes-operator",
        "operations/reverse-proxy",
        "operations/config-as-code",
        "operations/backup-restore",
        "operations/upgrading",
        "operations/observability",
      ],
    },
  ],
};

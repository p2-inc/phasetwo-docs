---
id: index
title: Keycloak Tutorials
description: Practical, tested Keycloak tutorials — every one runs on plain open-source Keycloak, with the admin console and CLI steps side by side.
keywords: [keycloak tutorials, keycloak guide, how to use keycloak, keycloak how to]
---

# Keycloak Tutorials

Task-oriented guides for open-source Keycloak. Every tutorial here runs on a plain
`quay.io/keycloak/keycloak` container — nothing on this page requires a Phase Two account.

The official [Keycloak documentation](https://www.keycloak.org/documentation) is thorough and
we link to it constantly. What it is not is task-oriented: it is organized around the
software's features and it tells you what each option *does*, rarely what to set it to, in
what order, or what breaks when you get it wrong. These tutorials are the other half.

## What each tutorial gives you

- **A copy-pasteable start.** A `docker run` that gets you a working Keycloak in 30 seconds.
- **Both ways to do it.** The admin console clicks *and* the equivalent `kcadm.sh`, because
  one is how you learn it and the other is how you ship it.
- **A way to check it worked.** A concrete verification step, not "you should now see…".
- **The failure modes.** The three or four ways it actually goes wrong, and how to tell which
  one you hit.
- **A version.** Every tutorial states the Keycloak version it was tested against.

## Learning paths

**New to Keycloak** — start here, in order:

1. [Run Keycloak locally in 5 minutes](/tutorials/getting-started/run-keycloak-locally/)
2. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
3. [Get a Keycloak token and read every claim](/tutorials/getting-started/your-first-token/)
4. [Use kcadm.sh: the Keycloak admin CLI](/tutorials/getting-started/admin-cli/)

**Securing an application** — get a token, then learn to trust it:

1. [Get a Keycloak token and read every claim](/tutorials/getting-started/your-first-token/)
2. [Validating Keycloak tokens in any backend](/tutorials/securing-applications/validating-tokens/)
3. [Spring Boot Keycloak authentication](/tutorials/securing-applications/spring-boot/)
4. [Passport.js and Keycloak](/tutorials/securing-applications/express-passport/) — swap
   `passport-local` for Keycloak and migrate users as they log in
5. [Keycloak and oauth2-proxy: secure an app with a gateway](/tutorials/securing-applications/gateway/)
   — for the application that cannot speak OIDC at all, and what a header-injecting proxy
   does and does not protect

More framework-by-framework guides are next. *(Coming soon.)*

**Registering an application** — which kind of client it needs, and what the server does
when you pick wrong:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Keycloak client types: public, confidential, bearer-only](/tutorials/clients/oidc-client-types/)
3. [Keycloak audience: get the `aud` claim right](/tutorials/clients/audience/) — the claim
   that decides which APIs will accept the token
4. [Validating Keycloak tokens in any backend](/tutorials/securing-applications/validating-tokens/)
5. [Keycloak service accounts and the client credentials grant](/tutorials/clients/service-accounts/)
   — when the client *is* the caller and there is no user at all

[Protocol mappers](/tutorials/clients/protocol-mappers/) covers every other claim the same
objects emit. Client scopes build on them too. *(Coming soon.)*

**Deciding who may do what** — the four ways Keycloak models permissions, and what each one
puts in the token:

1. [Keycloak roles, composite roles, and groups](/tutorials/authorization/roles-and-groups/)
2. [Keycloak protocol mappers: a complete field guide](/tutorials/clients/protocol-mappers/) —
   how any of that reaches the token
3. [Spring Boot Keycloak authentication](/tutorials/securing-applications/spring-boot/)
4. [Keycloak fine-grained admin permissions V2](/tutorials/admin/fine-grained-permissions-v2/)

When the rule is about an attribute rather than a role, carry on to
[attribute-based access control (ABAC) in Keycloak](/tutorials/authorization/abac/) — what
the built-in policy types can decide, and the three things they cannot. Client scopes build
on the same objects. *(Coming soon.)*

**Adding a second factor, or dropping the password** — turn MFA on for everyone, not just
the people who opt in, then go passwordless:

1. [Set up TOTP multi-factor authentication](/tutorials/authentication/totp-mfa/)
2. [Passkeys and WebAuthn in Keycloak](/tutorials/authentication/passkeys-webauthn/)
3. [Build a custom Keycloak authentication flow](/tutorials/authentication/custom-flows/)
4. [Magic link passwordless email login in Keycloak](/tutorials/authentication/magic-links/) —
   the method Keycloak does not ship, what the extension puts in the link, and the three
   defaults to change before anyone uses it
5. [Keycloak application initiated actions (`kc_action`)](/tutorials/users/application-initiated-actions/)
   — inviting a user to enrol from your own application instead of blocking their login

Step-up authentication is next. *(Coming soon.)*

**Getting email out of Keycloak** — password resets and address verification do nothing
until a realm has a relay, and a broken one fails silently:

1. [Configure SMTP so Keycloak can send email](/tutorials/authentication/smtp/)
2. [Keycloak XOAUTH2 email: Microsoft 365 and Gmail](/tutorials/admin/email-xoauth2/) — an
   access token instead of a password, which Microsoft 365 is about to require
3. [What personal data Keycloak stores, and how to erase it](/tutorials/users/personal-data-gdpr/)
4. [Email bombing and registration abuse](/docs/security/email-abuse/) — what the forms you
   just enabled can be used for

Customizing the email templates themselves is next. *(Coming soon.)*

**Working with tokens** — what a JWT is, how to read one, and how to handle them safely:

1. [Get a Keycloak token and read every claim](/tutorials/getting-started/your-first-token/)
2. [Decoding a JWT — header, payload, and signature](/tutorials/jwts/decoding-jwt-structure/)
3. [JWT security best practices](/tutorials/jwts/jwt-security-best-practices/)
4. [Benefits and drawbacks of JWTs](/tutorials/jwts/jwt-benefits-drawbacks/)
5. [Keycloak protocol mappers: a complete field guide](/tutorials/clients/protocol-mappers/) —
   how a claim gets into a token in the first place
6. [Keycloak session and token timeouts, explained](/tutorials/sessions/timeouts/)
7. [Keycloak logout: back-channel, front-channel, RP-initiated](/tutorials/sessions/oidc-logout/) —
   ending a session on purpose, and getting every application to notice

Paste a token into our free [JWT decoder](/tools/jwt-decoder/) while you read.

**Storing data on a user** — what Keycloak will and will not keep on an account, and why a
custom attribute goes missing:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Keycloak managed vs unmanaged attributes](/tutorials/users/user-profile/)
3. [Get a Keycloak token and read every claim](/tutorials/getting-started/your-first-token/)
4. [Keycloak application initiated actions (`kc_action`)](/tutorials/users/application-initiated-actions/)
   — how an application asks the user to fill in or change one of those fields
5. [What personal data Keycloak stores, and how to erase it](/tutorials/users/personal-data-gdpr/)

Validators, progressive profiling and the registration form build on the second one.
*(Coming soon.)*

**Bringing in users you already have** — the directory keeps the accounts; Keycloak keeps the
protocols:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Connect Keycloak to LDAP or Active Directory](/tutorials/identity-providers/ldap/) — the
   two settings you cannot change afterwards, and the four ways a federation fails quietly
3. [Keycloak roles, composite roles, and groups](/tutorials/authorization/roles-and-groups/) —
   what to do with the groups once they are in
4. [Keycloak protocol mappers: a complete field guide](/tutorials/clients/protocol-mappers/) —
   getting directory attributes into the token

[Social login with Google, GitHub and Apple](/tutorials/identity-providers/social-login/) and
[Keycloak as a SAML service provider](/tutorials/identity-providers/saml-sp/) build on the same
track.

**Federating an external identity provider** — what crosses the boundary from their IdP
into your realm, and what silently does not:

1. [Add Google, GitHub and Apple social login](/tutorials/identity-providers/social-login/) —
   the two that are built in, the one that is not, and the Apple secret that expires
2. [Keycloak identity provider mappers: map external IdP claims](/tutorials/identity-providers/attribute-mapping/)
3. [Configure Keycloak as a SAML service provider](/tutorials/identity-providers/saml-sp/) —
   the three URLs the other side needs, and the principal setting that fails without an error
4. [Connect Microsoft Entra ID as a Keycloak identity provider](/tutorials/identity-providers/entra-id/) —
   OIDC and SAML, and the tenant authority that breaks the login on the way back
5. [Keycloak protocol mappers: a complete field guide](/tutorials/clients/protocol-mappers/) —
   the second hop, from the local user record into your application's token
6. [Keycloak managed vs unmanaged attributes](/tutorials/users/user-profile/) — the rule that
   decides whether an imported attribute is kept at all

Okta connections build on the same mappers. *(Coming soon.)*

**Provisioning users from an identity provider** — SSO gets people in; provisioning keeps the
account list honest:

1. [SCIM explained: what it is and when you need it](/blog/scim-explained/)
2. [Keycloak SCIM API: enable it and connect a client](/tutorials/scim/getting-started/)
3. [Keycloak SCIM filtering, pagination, and search](/tutorials/scim/filtering/)
4. [Keycloak SCIM attribute mapping: what your IdP sends](/tutorials/scim/attribute-mapping/)

**Automating the user lifecycle** — joiners, movers and leavers without a script on a cron:

1. [Keycloak Workflows: what they are and your first one](/tutorials/workflows/getting-started/)
2. [Automate user onboarding with a Keycloak workflow](/tutorials/workflows/user-onboarding/)
3. [Automate Keycloak offboarding and deprovisioning](/tutorials/workflows/user-offboarding/)

Inactivity policies build on the same engine. *(Coming soon.)*

**Designing for multiple tenants** — one customer per realm, per group, or per organization:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Keycloak multi-tenancy: realms, groups, or organizations?](/tutorials/authorization/multi-tenancy/)
3. [Keycloak SCIM API: enable it and connect a client](/tutorials/scim/getting-started/)

What each tenant model puts in the token is
[protocol mappers](/tutorials/clients/protocol-mappers/), and deciding access from those
claims is
[attribute-based access control (ABAC)](/tutorials/authorization/abac/). Client scopes build
on the same track. *(Coming soon.)*

**Delegating realm administration** — give someone admin rights over part of a realm without
giving them the realm:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Keycloak fine-grained admin permissions V2](/tutorials/admin/fine-grained-permissions-v2/)
3. [Keycloak tenant admins: let a customer manage users](/tutorials/admin/delegated-administration/)
   — the B2B case, in their own realm or as an organization in yours
4. [Use kcadm.sh: the Keycloak admin CLI](/tutorials/getting-started/admin-cli/) — how to
   grant that scoped role, and everything else, from a script

Realm key rotation and what to do when a key leaks is
[the key compromise runbook](/tutorials/admin/realm-keys/). Auditing builds on the same
track. *(Coming soon.)*

**Authorizing AI agents and MCP servers** — the tokens an agent presents, and what your
server has to check before trusting one:

1. [Get a Keycloak token and read every claim](/tutorials/getting-started/your-first-token/)
2. [Validating Keycloak tokens in any backend](/tutorials/securing-applications/validating-tokens/)
3. [Secure an MCP server with Keycloak](/tutorials/emerging/mcp-server-auth/)
4. [Keycloak token exchange, properly](/tutorials/sessions/token-exchange/) — how a
   service, or an agent, gets a token of its own to make that call, and the `act` claim
   that says who is really asking

**Issuing verifiable credentials** — the emerging standards track, where Keycloak hands a
user something they can present elsewhere without you being asked about it:

1. [Keycloak as an OID4VCI verifiable credential issuer](/tutorials/emerging/oid4vci-issuer/)
   — SD-JWT credentials end to end, obtained with `curl` and verified offline

Acting as a verifier (OID4VP) is still experimental upstream. *(Coming soon.)*

**Extending Keycloak with your own code** — when the configuration runs out, a provider jar
is the next step:

1. [Run Keycloak locally in 5 minutes](/tutorials/getting-started/run-keycloak-locally/)
2. [Build a custom Keycloak authentication flow](/tutorials/authentication/custom-flows/) —
   how far you get without writing any code
3. [Your first Keycloak SPI: build, package, deploy](/tutorials/extending/first-spi/)
4. [Keycloak custom authenticator, end to end](/tutorials/extending/custom-authenticator/) —
   a step inside the login itself: the form, the challenge calls, and where the execution has
   to sit
5. [Keycloak Event Listener SPI: ship events off-box](/tutorials/extending/event-listener/) —
   the first provider most people need, and the delivery problem it hands you
6. [Keycloak User Storage SPI: read-only lookup](/tutorials/extending/user-storage-readonly/)
   — a real provider, federating an external user store
7. [Keycloak User Storage SPI: writes, queries, caching](/tutorials/extending/user-storage-advanced/)
   — the same provider made searchable and writable, and what each capability costs
8. [Keycloak custom REST endpoints, done properly](/tutorials/extending/custom-rest-endpoints/)
   — your own API inside the server: the URL you get, and why it is open until you close it

Protocol mappers build on the same packaging. *(Coming soon.)*

**Branding the pages your users actually see** — the login screen is the one Keycloak page
every user looks at:

1. [Your first realm, client, and user](/tutorials/getting-started/first-realm-client-user/)
2. [Build a custom Keycloak login theme](/tutorials/customization/login-theme/) — colours,
   wording and a logo, without forking an upstream template
3. [Your first Keycloak SPI: build, package, deploy](/tutorials/extending/first-spi/) — the
   same `providers/` directory, for behaviour rather than appearance

Email templates and the account console build on the same theme system. *(Coming soon.)*

**Getting your data back out** — what an export actually contains, and proving you could
leave:

1. [Export a Keycloak realm, users, and credentials](/tutorials/data-protection/exit-export/)
2. [What personal data Keycloak stores, and how to erase it](/tutorials/users/personal-data-gdpr/)
3. [Keycloak event retention: expiration settings for GDPR](/tutorials/data-protection/event-retention/)
4. [Back up and restore Keycloak](/tutorials/operations/backup-restore/)
5. [Upgrade Keycloak safely](/tutorials/operations/upgrading/) — the dump is the only
   rollback a version upgrade has
6. [Use kcadm.sh: the Keycloak admin CLI](/tutorials/getting-started/admin-cli/)

Realm key management builds on the same track. *(Coming soon.)*

**Running Keycloak in production** — getting it deployed, getting the realm out of the admin
console and into a repository, and getting your data back out again:

1. [Run Keycloak locally in 5 minutes](/tutorials/getting-started/run-keycloak-locally/) —
   dev mode, and why it is not a starting point for production
2. [Deploy Keycloak on Kubernetes with the Operator](/tutorials/operations/kubernetes-operator/)
   — the custom resource, what it generates, and the five ways it fails quietly
3. [Use kcadm.sh: the Keycloak admin CLI](/tutorials/getting-started/admin-cli/)
4. [Keycloak configuration as code with Terraform](/tutorials/operations/config-as-code/) —
   the provider, realm JSON import, and which of the two destroys your users
5. [Export a Keycloak realm, users, and credentials](/tutorials/data-protection/exit-export/)
   — moving a realm to another server, and proving it arrived
6. [Back up and restore Keycloak](/tutorials/operations/backup-restore/) — why the export is
   not the backup, and the command for each of the four things that go missing
7. [Configure Keycloak behind a reverse proxy](/tutorials/operations/reverse-proxy/) — the
   four settings that decide whether the issuer, the admin console and the client IP survive
   the hop
8. [Upgrade Keycloak safely](/tutorials/operations/upgrading/) — the check that tells you
   whether you need downtime, what the schema migration deletes, and why putting the old
   image back is not a rollback
9. [Monitor Keycloak with Prometheus, Grafana, OpenTelemetry](/tutorials/operations/observability/)
   — the scrape config the official dashboards need, why the error panel is blank during a
   brute-force attack, and what the histograms cost you

Sizing builds on the same track. *(Coming soon.)*

## A note on scope

These tutorials cover Keycloak itself. Where a capability is not in core Keycloak — magic
links, per-organization SCIM endpoints, multi-tenant organizations in older versions — we say
so plainly and point at the open-source extension, rather than pretending the gap isn't
there.

Something missing or wrong? The edit link on every page goes to the repository.

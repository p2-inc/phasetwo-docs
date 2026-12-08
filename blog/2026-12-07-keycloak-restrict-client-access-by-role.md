---
title: Restrict access to one Keycloak client by role using the Keycloak MCP in one pass
slug: keycloak-restrict-client-access-by-role-using-the-keycloak-mcp-in-one-pass
date: 2026-12-07
authors: [jpatzer]
tags: [keycloak, authentication, authentication_flows, identity_brokering, mcp, ai, onyxia, open_source]
description: How to require a client role before Keycloak issues tokens to one app, behind a federated IdP, with a localized denial page. Configured in one pass by an AI agent over MCP.
keywords:
  [
    keycloak restrict client access by role,
    keycloak deny access authenticator,
    keycloak post login flow,
    keycloak client authentication flow override,
    keycloak mcp,
  ]
---

To restrict a Keycloak client to approved users, create a client role on that client and make the role a condition for finishing login to it: a per-client browser-flow override that denies an existing SSO session without the role, plus a check in the identity provider's post-login flow that does the same for fresh brokered logins. A stock **Deny access** step shows a translated "contact your administrator" message. No extension is needed. Joseph Garrone, who maintains oidc-spa, Keycloakify and much of Onyxia, built exactly this for a European Commission deployment of Onyxia, and an AI coding agent connected to the Phase Two MCP server configured it in one pass.

<!-- truncate -->

## What problem were they solving?

[Onyxia](https://github.com/InseeFrLab/onyxia) is the open-source data science platform developed by France's INSEE. In this deployment, Keycloak sits in front of EU Login, the European Commission's own identity platform. Keycloak acts as a compatibility layer and as the place where authorization is managed.

That setup has a gap that a lot of federated Keycloak realms share. Anyone with a valid upstream account can sign in, Keycloak creates a local user on the first brokered login, and the user lands in Onyxia with a personal space and the ability to launch services. The request, filed publicly as [onyxia#1074](https://github.com/InseeFrLab/onyxia/issues/1074), was:

- Only explicitly approved users get into Onyxia, not everyone with an EU Login account.
- Everyone else sees a message such as "You do not have access to this service yet. Please contact your administrator at …".
- That message appears in the user's own language.
- Other applications on the same realm and the same IdP keep working as before.

## Why is this harder than it sounds?

Keycloak has no "required role" setting on a client. You build it from authentication flows, and there are three ways for a user to reach the client, each of which needs its own check:

| Path into the client | What runs | Where the check goes |
| --- | --- | --- |
| Fresh login through the upstream IdP | The IdP's **Post login flow** after the broker callback | A role condition in the post-login flow, guarded so it only applies to this client |
| Existing Keycloak SSO session (cookie) | The client's **browser flow**, which the Cookie authenticator satisfies without showing a form | A role condition in the same branch as Cookie, not in Forms |
| Silent SSO (`prompt=none`) | Same browser flow, no UI allowed | Same check; Keycloak returns `login_required` and no code |

Miss any one of them and the restriction leaks. And several mistakes produce no error at all, only the wrong behavior.

## How the configuration works

Joseph's [keycloak-client-access-control](https://github.com/garronej/keycloak-client-access-control) repo is the full recipe, with a portable realm export tested on stock Keycloak 26.8.2. In short:

1. **Create a client role `user` on the `onyxia` client.** Do not make it a default role or attach it to a default group, or everyone is approved at first login. Approving someone means assigning `onyxia.user`.
2. **Create a marker client scope, `onyxia-access`,** with no mappers and "Include in token scope" off. Attach it as a **Default** scope to `onyxia` only. Because it's a default scope, the app can't opt out by leaving it off the request.
3. **Copy the browser flow and bind the copy to `onyxia` only** as a client authentication flow override. The realm's browser binding stays untouched. In the copy, Cookie and the role check sit together inside one alternative branch, and the IdP redirector is the other branch:

   ```text
   onyxia-browser-github-role
   ├─ onyxia-existing-session                  ALTERNATIVE
   │  ├─ Cookie                               REQUIRED
   │  └─ onyxia-session-reject-missing-role    CONDITIONAL
   │     ├─ Condition - user role             REQUIRED  (onyxia.user, negated)
   │     └─ Deny access                       REQUIRED  (onyxia-access-denied)
   └─ Identity Provider Redirector            ALTERNATIVE (default IdP)
   ```

4. **Add the same check to the IdP's Post login flow,** guarded by a **Condition - client scope** on `onyxia-access` so every other app using the IdP skips it:

   ```text
   onyxia-github-post-login
   ├─ Allow access                            REQUIRED
   └─ onyxia-post-login-only                  CONDITIONAL
      ├─ Condition - client scope             REQUIRED  (onyxia-access)
      ├─ onyxia-post-reject-missing-role       CONDITIONAL
      │  ├─ Condition - user role             REQUIRED  (onyxia.user, negated)
      │  └─ Deny access                       REQUIRED  (onyxia-access-denied)
      └─ Allow access                         REQUIRED
   ```

5. **Add the denial message as a realm localization override** under the key `onyxia-access-denied`, in English and French. The **Deny access** step takes the key itself, not `${onyxia-access-denied}`, and the login page renders it in the user's locale.

A **First login flow** alone would not be enough here. It runs once, when the local user is created, and the role check has to run on every brokered login.

## The traps, and what each one does

These are the details that turn a configuration that looks right into one that's quietly broken. Most of them came up while building and testing the recipe.

| Mistake | What happens |
| --- | --- |
| Leaving out the last **Allow access** inside the client-scoped post-login subflow | Approved users get "Invalid username or password" after a successful upstream login, because the subflow has no successful execution when the denial branch is skipped |
| Putting the role check inside **Forms** | Cookie login skips Forms, so anyone with a session gets in |
| Leaving the copy's original top-level **Cookie** enabled | Same bypass: an existing SSO session succeeds before the check runs |
| Adding a **Required** denial subflow at the same level as the Alternative Cookie and redirector | Keycloak ignores the alternatives when a Required execution sits beside them, so the flow no longer does what the tree suggests |
| Attaching `onyxia-access` as a realm default scope, or skipping the client-scope condition | Every application using the IdP is restricted |
| A straight apostrophe in the English message ("don't") | MessageFormat swallows it; write "do not" or use a typographic apostrophe |
| Installing the flows with the admin console's **Partial import** | Authentication flows aren't imported; build them in the console or Admin API, or import a whole new realm |

## How did the MCP help?

This is the part we're most excited about. Joseph described the requirement and his idea of the solution to OpenAI's Codex, which had the [Phase Two MCP server](/docs/management-api/ai-agents/) connected, and the agent built the configuration against his realm in one shot. In his words:

> I was choking on the modification of the browser flow that can be quite intricate. But with the MCP, Codex one-shot it.

The MCP server gives a coding agent admin tools for the operations this recipe needs: copying a flow, adding subflows, conditions and executions, setting each one's requirement and order, binding a client's browser-flow override and an IdP's post-login flow, creating and attaching client scopes, and creating roles. Our [Keycloak Skills](https://github.com/p2-inc/keycloak-skills) plugin, which installs the MCP server for you, carries the rules that keep those calls from going wrong silently: ALTERNATIVE and REQUIRED don't mix at one level, the Admin API doesn't establish execution order so the agent reads the flow back and fixes it, and partial import doesn't create flows.

Joseph's other observation is the one we think matters most for anyone who documents a Keycloak setup:

> The idea of being able to document both oidc-spa and Onyxia realm configuration with natural language, instead of having to explain "connect to the admin console, click here, type that", is very appealing.

A click-path guide goes stale every time the admin console moves a control (the client flow override has moved between console versions). A prompt states the outcome and the constraints, and the agent works out the clicks against whatever Keycloak version is in front of it. Joseph plans to add a prompt like this to the oidc-spa documentation.

## A prompt you can paste

Here is the same configuration as a prompt. Change the client, IdP alias, role and message to fit your realm. It assumes your agent has the [Phase Two plugin](/docs/management-api/ai-agents/) installed:

```text
In realm <realm>, restrict the OIDC client <client-id> to approved users only.

- Users sign in through the identity provider <idp-alias>, which should be used by default
  for this client (no Keycloak login form).
- Create a client role "user" on <client-id>. Do not make it a default role or put it in
  a default group. I will assign it to approved users.
- Block users without <client-id>.user in all three cases: a fresh login through
  <idp-alias>, an existing Keycloak SSO session, and silent SSO (prompt=none).
- Use a per-client browser flow override; do not change the realm's browser binding.
- Add the check to <idp-alias>'s post-login flow, guarded by a marker client scope that is
  a Default scope on <client-id> only, so other clients using <idp-alias> are unaffected.
  Keep any existing post-login steps.
- Deny with the message key <client-id>-access-denied and add realm localization
  overrides for it:
    en: You do not have access to <app> yet. Please contact your administrator at <email>.
    fr: Vous n’avez pas encore accès à <app>. Veuillez contacter votre administrateur à l’adresse <email>.
- When you are done, read back both flows and show me the execution tree with
  requirements, so I can check the order.
```

Read the tree it shows you before you test. The agent does the work, but you are still the one approving a change to how people log in.

## What this doesn't cover

- **Tokens already issued.** The check runs on new authorization requests, including silent SSO. Removing the role blocks the next request, but it does not revoke an access or refresh token that was already issued. If you need immediate revocation, log the user's sessions out as well, and keep normal token validation in your API.
- **More than one upstream IdP.** The recipe assumes one IdP used by default. With several, each needs the post-login check.
- **A page inside the app.** The denial is a Keycloak page. If you want a "pending approval" screen in the application itself, that's app work.
- **Required actions and consent.** First-login profile review, account linking and upstream consent screens still run; they're separate policies.

The recipe was validated on a stock Keycloak 26.8.2 container (the denials in both languages, approval, PKCE token exchange, role removal and isolation from a second client) and with a real GitHub round trip on Joseph's playground realm. His [`validation.json`](https://github.com/garronej/keycloak-client-access-control/blob/main/validation.json) lists the exact checks.

## Where to go next

- [keycloak-client-access-control](https://github.com/garronej/keycloak-client-access-control) has the step-by-step admin console version, both realm exports and the troubleshooting table.
- [Understanding authentication flows](/docs/authentication/understanding-flows) explains how Required, Alternative and Conditional executions combine, and [complex flows](/docs/authentication/complex-flows) goes further.
- [Why Phase Two uses oidc-spa](/blog/why-phase-two-uses-oidc-spa) covers the library Onyxia and our own dashboard use on the app side, and [Keycloak Skills and the Phase Two MCP server](/blog/keycloak-skills-mcp-launch) covers the plugin.

The [Keycloak Skills](https://github.com/p2-inc/keycloak-skills) plugin is open source, so start there. To run it against a hosted cluster, [managed Keycloak](/hosting/dedicated-clusters/) from Phase Two comes with a free 30-day trial.

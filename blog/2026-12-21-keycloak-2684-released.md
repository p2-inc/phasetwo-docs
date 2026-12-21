---
slug: keycloak-2684-released
title: "Keycloak 26.8.4 Released: MFA Enforcement Bypasses"
date: 2026-12-21
authors: [gpatil]
tags: [keycloak, release, security, upgrades]
description: "Keycloak 26.8.4 fixes 18 CVEs, none of them critical. Upgrade this week if you enforce MFA or step-up authentication: four separate bypasses are fixed."
keywords: [keycloak 26.8.4, keycloak release, keycloak news, keycloak security update]
---

**Bottom line: upgrade this week if you enforce MFA, step-up authentication or required actions; take it in your normal cycle otherwise.** Keycloak 26.8.4 lists 18 CVE identifiers, counted from upstream's *Security fixes* list: 15 in Keycloak, three in `io.undertow`. Nothing is critical, the highest applicable rating is 6.8 medium, and the three rated *high* are in a test-only dependency. What is here is four ways a password-only session ends up with a token claiming a second factor.

<!-- truncate -->

Fourteen of the fifteen have a published advisory, and **every one is medium**, 4.3 to 6.8. A nineteenth sits under *Bugs*, a follow-up to an incomplete [26.8.3](/blog/keycloak-2683-released) fix.

## Should you upgrade?

| If you… | When |
|---|---|
| Enforce OTP or step-up via client policy or minimum ACR | **This week.** Three bypasses, below |
| Use required actions such as `CONFIGURE_TOTP` | **This week.** Users can skip them |
| Use Authorization Services / UMA | **This week.** Revoked tokens, disabled users and clients still got RPTs |
| Enable `parameterized-scopes`, or grant `query-users` | Next cycle. Attribute disclosure |
| None of the above | Normal cycle — read the breaking changes |
| Run 26.6, 26.4 or 26.7 | **No patch exists yet** — see the branch table |

## Four routes past a second factor

Each ends with a token asserting a level the user never reached.

| CVE / advisory | Sev | What it is |
|---|---|---|
| [CVE-2026-135768](https://nvd.nist.gov/vuln/detail/CVE-2026-135768) / [GHSA-r2gq-8phg-jm54](https://github.com/advisories/GHSA-r2gq-8phg-jm54) | medium 6.8 | A client policy requires OTP, but a password-only SSO session is accepted when the request names no ACR |
| [CVE-2026-133228](https://nvd.nist.gov/vuln/detail/CVE-2026-133228) / [GHSA-x2ph-r5qp-6v2x](https://github.com/advisories/GHSA-x2ph-r5qp-6v2x) | medium 6.8 | Minimum ACR is not applied when login starts at the credential-reset endpoint; go back to the login form and the second factor is gone |
| [CVE-2026-148842](https://nvd.nist.gov/vuln/detail/CVE-2026-148842) / [GHSA-6x9m-2hfx-4hh3](https://github.com/advisories/GHSA-6x9m-2hfx-4hh3) | medium 5.3 | A client policy that replaces the flow inherits the previous policy's LoA |
| [CVE-2026-133221](https://nvd.nist.gov/vuln/detail/CVE-2026-133221) / [GHSA-vp2g-xwpj-h5g5](https://github.com/advisories/GHSA-vp2g-xwpj-h5g5) | medium 5.4 | A POST to `login-actions/consent` without a `session_code` reads as a refresh, completing login with the action still pending |

All four start from a credential the attacker already holds, a password or a session: a week, not a night. But a stolen password is the exact scenario [MFA](/tutorials/authentication/totp-mfa) exists for, and the control that failed is the one you turned on deliberately.

## The rest of the Keycloak fixes

| CVE / advisory | Sev | What it is |
|---|---|---|
| [CVE-2026-125652](https://nvd.nist.gov/vuln/detail/CVE-2026-125652) / [GHSA-rp3r-7x6g-5mw6](https://github.com/advisories/GHSA-rp3r-7x6g-5mw6) | medium 6.8 | Mandatory PKCE checks skipped for a login begun at password reset |
| [CVE-2026-133537](https://nvd.nist.gov/vuln/detail/CVE-2026-133537) / [GHSA-86fr-cm33-7mpg](https://github.com/advisories/GHSA-86fr-cm33-7mpg) | medium 6.8 | UMA wildcard-extension paths match on suffix only, ignoring the prefix |
| [CVE-2026-118425](https://nvd.nist.gov/vuln/detail/CVE-2026-118425) / [GHSA-3m3f-g7xq-c3v7](https://github.com/advisories/GHSA-3m3f-g7xq-c3v7) | medium 6.8 | A hostname resolving to loopback bypasses the redirect-URI allowlist |
| [CVE-2026-133224](https://nvd.nist.gov/vuln/detail/CVE-2026-133224) / [GHSA-9x3x-j9xf-46jc](https://github.com/advisories/GHSA-9x3x-j9xf-46jc) | medium 5.4 | Realm not-before revocation ignored by UMA grants using ID token claims |
| [CVE-2026-133225](https://nvd.nist.gov/vuln/detail/CVE-2026-133225) / [GHSA-g68w-4xxj-97wm](https://github.com/advisories/GHSA-g68w-4xxj-97wm) | medium 5.4 | UMA issues RPTs for *disabled* resource-server clients |
| [CVE-2026-144906](https://nvd.nist.gov/vuln/detail/CVE-2026-144906) / [GHSA-r2x5-984r-fjw9](https://github.com/advisories/GHSA-r2x5-984r-fjw9) | medium 5.4 | UMA ID-token claims mint RPTs for disabled users and expired sessions |
| [CVE-2026-137602](https://nvd.nist.gov/vuln/detail/CVE-2026-137602) / [GHSA-2h4r-phm3-gm5x](https://github.com/advisories/GHSA-2h4r-phm3-gm5x) | medium 5.3 | With `parameterized-scopes` on, a crafted scope reads other users' attributes |
| [CVE-2026-143801](https://nvd.nist.gov/vuln/detail/CVE-2026-143801) / [GHSA-xgvc-vg3h-q4hw](https://github.com/advisories/GHSA-xgvc-vg3h-q4hw) | medium 4.9 | Admin `users/count` ignores per-user view filtering — an oracle for `query-users` |
| [CVE-2026-133536](https://nvd.nist.gov/vuln/detail/CVE-2026-133536) / [GHSA-w9rq-6922-5vxc](https://github.com/advisories/GHSA-w9rq-6922-5vxc) | medium 4.3 | Post-logout redirect rules of a *disabled* client still honoured |
| [CVE-2026-136703](https://nvd.nist.gov/vuln/detail/CVE-2026-136703) / [GHSA-9jqq-cx89-wp35](https://github.com/advisories/GHSA-9jqq-cx89-wp35) | medium 4.3 | Admin API v2 client `PUT` validates before authorizing, revealing whether a client ID exists |
| [CVE-2026-133220](https://github.com/keycloak/keycloak/issues/55376) | **unrated** | Consent completion issues tokens after the user is disabled |

No advisory or CVE record exists for CVE-2026-133220 yet, so it carries no severity; the upstream issue is the only source, and its label is triage, not a rating. For CVE-2026-136703 the advisory says 4.3 medium and the label low; we quote the advisory.

## The three high-severity CVEs are not in the server you run

[CVE-2026-28367](https://nvd.nist.gov/vuln/detail/CVE-2026-28367), [-28368](https://nvd.nist.gov/vuln/detail/CVE-2026-28368) and [-28369](https://nvd.nist.gov/vuln/detail/CVE-2026-28369) are Undertow request-smuggling flaws published at CVSS 8.7 ([GHSA-3gv6-g396-9v4r](https://github.com/advisories/GHSA-3gv6-g396-9v4r), [GHSA-8v4x-mgvp-p658](https://github.com/advisories/GHSA-8v4x-mgvp-p658), [GHSA-vqqj-9cmv-hx43](https://github.com/advisories/GHSA-vqqj-9cmv-hx43)). That 8.7 rates `io.undertow:undertow-core` below 2.3.25.Final / 2.2.40.Final, a library version, not a Keycloak one. Every affected target on the Keycloak issues is a `testsuite/` module, and upstream labels all three `status/not-vulnerable`. Read them and decide; we schedule nothing.

## If you run 26.6, 26.4 or 26.7

| Branch | Newest release | Newest tag | Of these 18 | Runnable image |
|---|---|---|---|---|
| 26.8 | 26.8.4 | 26.8.4 | all 18 | not built yet — [check the tag list](https://quay.io/repository/phasetwo/keycloak?tab=tags) |
| 26.6 | 26.6.4, June | 26.6.10, 15 Dec — predates this | **none yet** | [`26.6.10`](https://quay.io/repository/phasetwo/keycloak?tab=tags&tag=26.6.10) |
| 26.4 | 26.4.7, Dec 2025 | 26.4.19 | none | [`26.4.19`](https://quay.io/repository/phasetwo/keycloak?tab=tags&tag=26.4.19) |
| 26.7 | 26.7.5 | 26.7.5, September | none — branch is end of life | `26.7.5` |

The advisories carry no affected-version ranges for the Keycloak CVEs, so this map comes from upstream's issue labels. Fifteen of the eighteen are labelled `release/26.6.11` — **a tag that does not exist yet.** CVE-2026-133537 is marked for backport with no release attached; CVE-2026-136703 and CVE-2026-137602 carry no 26.6 label. A label is a plan, not a shipped fix. We build images for backport tags [upstream never announces](/blog/keycloak-lts-backport-images); 26.6.11 will appear when tagged.

## Breaking changes

The first two will reject logins that worked yesterday.

- **Redirect URI loopback exceptions require literal IP addresses.** The *Allow IPv4/IPv6 loopback address* options of the Secure Redirect URIs Enforcer no longer cover hostnames, `localhost` included. Registered callbacks can now be rejected, with an error page, not a redirect. The CVE-2026-118425 fix.
- **Policy-selected authentication flows enforce assurance for SSO.** Realms using `auth-flow-enforcer` now hold existing SSO sessions to its configured level even when the client requests no ACR; some users will re-authenticate.
- **Client scope management restored for per-client delegated administrators.** Checks added for an earlier CVE are gone. Under FGAP v2, `manage` does not imply `view` — grant both.

Also: Hibernate's second-level cache is now disabled, fixing threads pinned at 100% CPU after a backwards clock change, and a SCIM `PATCH` `remove` with a list in `value` now removes those entries instead of answering `200` silently.

## How to upgrade

Rehearse the first two breaking changes on staging. The [migration changes](https://www.keycloak.org/docs/latest/upgrading/#migration-changes) cover 26.8.4; the release notes still stop at 26.8.3. Our [self-service upgrade docs](/docs/self-service/upgrades) have the mechanics, the [production checklist](/blog/keycloak-production-checklist) the exposure questions.

If chasing MFA-bypass CVEs across three branches is not how you want to spend December, our [managed Keycloak](/hosting/dedicated-clusters/) clusters take the patching, on the backport images we build.

---
slug: keycloak-2683-released
title: "Keycloak 26.8.3: Critical Broker Account Takeover"
date: 2026-12-15
authors: [gpatil]
tags: [keycloak, release, security, upgrades]
description: Keycloak 26.8.3 fixes 37 CVEs, one critical: any brokered account can log in as a realm admin. Upgrade now if a realm has an external identity provider.
keywords: [keycloak 26.8.3, keycloak release, keycloak news, keycloak security update]
---

**Bottom line: upgrade now if any realm brokers to an external identity provider; this week otherwise.** Keycloak 26.8.3 fixes 37 CVEs, one of them critical. An attacker holding a valid account on any brokered IdP can complete a broker login, switch the active user in that session, and be authenticated as any local account — realm administrators included — with no password and no MFA. Backports are tagged for 26.6 and 26.4. **26.7 gets nothing: the branch is end of life.**

<!-- truncate -->

That 37 is upstream's *Security fixes* list counted entry by entry. Forty CVE ids appear in the notes; three are earlier CVEs whose incomplete fixes this release repairs. Twenty-three are in Keycloak itself, fourteen in bundled dependencies.

## Should you upgrade?

| If you… | When |
|---|---|
| Broker to any external IdP — OIDC, SAML or social | **Now.** CVE-2026-127227, CVSS 9.6, full account takeover |
| Offer WebAuthn passwordless login | **Now.** CVE-2026-114461, CVSS 8.1, takeover with no victim interaction |
| Allow Dynamic Client Registration | **Now.** Revoked bearer tokens still work, and `manage-clients` can switch off fine-grained admin permissions realm-wide |
| Grant the `impersonation` role in `master` | **This week.** It reaches delegated admins of every other realm |
| Expose the PAR endpoint publicly | **This week.** Unauthenticated memory exhaustion |
| Run 26.6 or 26.4 | Take the backport: it carries every high and critical Keycloak fix. It is tagged, not released — see below |
| Run 26.7 | **No patch exists.** `release/26.7` is gone; 26.8.3 is the only path |

## The critical: a broker login that is not bound to a user

[CVE-2026-127227](https://nvd.nist.gov/vuln/detail/CVE-2026-127227) / [GHSA-rhfc-r2wr-85hh](https://github.com/advisories/GHSA-rhfc-r2wr-85hh), **critical, CVSS 9.6** (`AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:N`). Keycloak records that a post-broker login flow finished in the authentication session, but not *who* finished it. Anyone with a valid account on a brokered [identity provider](/docs/keycloak/idp/) can then switch the session's active user and be logged in as whoever they name, bypassing the password and any second factor.

The upstream issue title says "in 26.8.2", but the fix went to 26.6 and 26.4 in the same round — treat every branch as affected unless the advisory says otherwise.

## The eight high-severity fixes

| CVE / advisory | Severity | What it is |
|---|---|---|
| [CVE-2026-114461](https://nvd.nist.gov/vuln/detail/CVE-2026-114461) / [GHSA-77pf-798h-5vj8](https://github.com/advisories/GHSA-77pf-798h-5vj8) | high 8.1 | WebAuthn passwordless accepts a new username after an identity is already set — a silent identity swap |
| [CVE-2026-133434](https://nvd.nist.gov/vuln/detail/CVE-2026-133434) / [GHSA-5xw4-37jq-w828](https://github.com/advisories/GHSA-5xw4-37jq-w828) | high 8.1 | Client registration ignores token revocation and disabled users and clients; reads client secrets |
| [CVE-2026-112206](https://nvd.nist.gov/vuln/detail/CVE-2026-112206) / [GHSA-r33c-rgj7-3mxm](https://github.com/advisories/GHSA-r33c-rgj7-3mxm) | high 7.5 | PAR caches the whole raw request body for 31 minutes — unauthenticated memory exhaustion |
| [CVE-2026-118489](https://nvd.nist.gov/vuln/detail/CVE-2026-118489) / [GHSA-c6p9-42vh-5r44](https://github.com/advisories/GHSA-c6p9-42vh-5r44) | high 7.5 | Vert.x `CachingWebClient` serves one user's response to another. The library, not a Keycloak control |
| [CVE-2026-133222](https://nvd.nist.gov/vuln/detail/CVE-2026-133222) / [GHSA-xfqr-59r4-rq63](https://github.com/advisories/GHSA-xfqr-59r4-rq63) | high 7.4 | Link-only IdPs still issue tokens through legacy token exchange, bypassing MFA |
| [CVE-2026-133227](https://nvd.nist.gov/vuln/detail/CVE-2026-133227) / [GHSA-pwmm-f424-3827](https://github.com/advisories/GHSA-pwmm-f424-3827) | high 7.4 | Unicode email domains canonicalise to a different registrable domain, delivering password resets to its owner |
| [CVE-2026-133431](https://nvd.nist.gov/vuln/detail/CVE-2026-133431) / [GHSA-v8w8-hv9m-336r](https://github.com/advisories/GHSA-v8w8-hv9m-336r) | high 7.2 | `impersonation` in `master` can impersonate delegated admins of other realms |
| [CVE-2026-135100](https://nvd.nist.gov/vuln/detail/CVE-2026-135100) / [GHSA-vxh7-f72f-9vw7](https://github.com/advisories/GHSA-vxh7-f72f-9vw7) | high 7.2 | Client registration lets `manage-clients` edit the `admin-permissions` client and disable FGAP realm-wide |

The remaining 28 are 22 medium, one low, and **five with no published advisory**: CVE-2026-119605, a forged authorization code that detaches another client's session, plus four dependency CVEs. Unrated means the public record carries no severity, not that the issue is minor; judge your own exposure from the [release notes](https://github.com/keycloak/keycloak/releases/tag/26.8.3).

## If you run 26.6, 26.4 or 26.7

Upstream tagged 26.6.10 and 26.4.19 the same afternoon as 26.8.3 and released neither, which is normal: [backports are tagged, never announced](/blog/keycloak-lts-backport-images). We build images for them.

| Branch | Newest release | Newest tag | Of the 37 fixes | Runnable image |
|---|---|---|---|---|
| 26.8 | 26.8.3 | 26.8.3 | all 37 | [`26.8.3`](https://quay.io/repository/phasetwo/keycloak?tab=tags&tag=26.8.3) |
| 26.6 | 26.6.4, which predates them | 26.6.10 | 33 | [`26.6.10`](https://quay.io/repository/phasetwo/keycloak?tab=tags&tag=26.6.10) |
| 26.4 | 26.4.7, which predates them | 26.4.19 | 10 | [`26.4.19`](https://quay.io/repository/phasetwo/keycloak?tab=tags&tag=26.4.19) |
| 26.7 | 26.7.5 | 26.7.5 | none | `26.7.5` — **nothing from this round** |

The advisories carry no affected-version data for Keycloak, but upstream labels each CVE issue with the releases that carry its fix, and those labels give an exact map. **Both backports carry the critical fix and all seven high ones in Keycloak itself**, so holding on 26.6 or 26.4 is defensible this time. The eighth high is the Vert.x library fix, which landed on 26.8.3 only.

Below that line the branches diverge sharply. 26.6.10 is missing four: the SAML `OneTimeUse` enforcement (CVE-2026-18967), the SCIM per-user authorization fix (CVE-2026-116470) and two dependency bumps, one of them the Vert.x cache fix above. 26.4.19 is missing 27 — it has the December set and two medium fixes and nothing else, including none of the fourteen dependency CVEs. If you are on 26.4 and one of the mediums is the one you care about, 26.8.3 is where it is.

## Breaking changes and migration

Mostly the hardening behind the CVEs above:

- **SAML assertions carrying a `OneTimeUse` condition are no longer replayable.** A new *OneTimeUse maximum age* on the SAML IdP bounds how long one is remembered; default 1 hour.
- **Link-only IdPs cannot issue tokens.** Legacy token exchange and the JWT authorization grant now refuse (CVE-2026-133222).
- **Client registration enforces the bearer token lifecycle** — an invalidated token gets HTTP 401 (CVE-2026-133434).
- **PAR rejects oversized parameters** (CVE-2026-112206), and PAR metadata leaves discovery when the `par` feature is off.
- **Unicode email domains require the *Allow UTF-8* option, which now requires an SMTP server that advertises SMTPUTF8.** Check yours first or internationalised addresses stop receiving mail.
- **Realm-level default client scope endpoints require `manage-realm`.**

The full list is in the [migration changes](https://www.keycloak.org/docs/latest/upgrading/#migration-changes), which does cover 26.8.3.

## How to upgrade

Rehearse the SMTPUTF8 and link-only IdP changes on staging; both fail quietly, one at password-reset time. [Self-service upgrades](/docs/self-service/upgrades) covers the mechanics, our [production checklist](/blog/keycloak-production-checklist) the exposure questions above; re-read [26.8.2](/blog/keycloak-2682-released) if you skipped it.

Our [managed Keycloak](/hosting/dedicated-clusters/) clusters are patched in our maintenance windows, under SOC 2 Type II and ISO 27001. [Talk to us](/contact) if you would rather not schedule this one yourself.

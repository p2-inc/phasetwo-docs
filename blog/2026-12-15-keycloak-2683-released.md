---
slug: keycloak-2683-released
title: "Keycloak 26.8.3: 37 Security Fixes, 13 Unrated"
date: 2026-12-15
authors: [gpatil]
tags: [keycloak, release, security, upgrades]
description: Keycloak 26.8.3 fixes 37 CVEs, and 13 carry no advisory and no severity — among them a WebAuthn 0-click account takeover and one introduced in 26.8.2 itself.
keywords: [keycloak 26.8.3, keycloak release, keycloak news, keycloak security update]
---

**Bottom line: upgrade now if you run 26.8.2, use the WebAuthn Passwordless authenticator, or hand the `impersonation` role to anyone short of a full realm admin.** Keycloak 26.8.3 fixes 37 CVEs, and the two with the worst descriptions — a 0-click account takeover in passwordless login and an account takeover introduced in 26.8.2 — have **no published advisory**, so neither carries a severity you can plan against. Budget real time: this patch ships eighteen breaking changes.

<!-- truncate -->

That 37 is upstream's *Security fixes* list counted entry by entry; three other CVE ids in the notes are earlier issues it repairs.

## Should you upgrade?

| If you… | When |
|---|---|
| Run 26.8.2 | **Now.** [CVE-2026-127227](https://github.com/keycloak/keycloak/issues/56244): in 26.8.2 the post-broker login flag is not bound to the user who completed it |
| Use the WebAuthn Passwordless authenticator | **Now.** [CVE-2026-114461](https://github.com/keycloak/keycloak/issues/56248), titled "Authentication Bypass to 0-click Account Takeover" |
| Grant `impersonation` below full realm admin | **Now.** [CVE-2026-133431](https://github.com/keycloak/keycloak/issues/56246) reaches administrators of *other* realms |
| Have an [identity provider](/docs/keycloak/idp/) with **Link only** set, and use legacy token exchange or the JWT grant | **This week.** [CVE-2026-133222](https://github.com/keycloak/keycloak/issues/56243) |
| Expose the PAR endpoint publicly | **This week.** [CVE-2026-112206](https://github.com/keycloak/keycloak/issues/56249), unauthenticated heap exhaustion |
| Run 26.6 or 26.4 | Take the backport tag, 26.6.10 or 26.4.19. Neither was announced |
| Run 26.7 | **No patch exists.** `release/26.7` is archived; 26.8.3 is the only path |
| Run OIDC only, no brokering or PAR | Normal cycle — read the breaking changes first |

## The thirteen with no severity

Thirteen of the 37 have no published advisory, so they are **unrated**, and we will not estimate. Eight are the batch disclosed alongside this release ([#56242](https://github.com/keycloak/keycloak/issues/56242)–[#56249](https://github.com/keycloak/keycloak/issues/56249)), four are dependency bumps, and one is [CVE-2026-119605](https://github.com/keycloak/keycloak/issues/54485), a forged authorization code that detaches another client's session.

Three bound who moves today:

- **CVE-2026-114461** — the fix makes changing an already-selected user mid-flow throw rather than proceed ("Authentication sessions retain one selected user" in the migration guide).
- **CVE-2026-127227** — named against 26.8.2 specifically; we found no matching commit on the 26.6 or 26.4 branches, consistent with the title.
- **CVE-2026-133431** — cross-realm administrative impersonation. If `impersonation` is delegated anywhere, audit who holds it.

A missing advisory is a gap in the public record, not a verdict. Check [GitHub's advisory database](https://github.com/advisories) for these ids before deciding.

## The twenty-four that are rated

One high, 22 medium, one low. The ones that change how something is configured:

| CVE / advisory | Severity | What it is |
|---|---|---|
| [CVE-2026-118489](https://nvd.nist.gov/vuln/detail/CVE-2026-118489) / [GHSA-c6p9-42vh-5r44](https://github.com/advisories/GHSA-c6p9-42vh-5r44) | **high 7.5** | Vert.x `CachingWebClient` serves one user's cached response, possibly a session cookie, to another. The rating is the library's, not Keycloak's |
| [CVE-2026-109082](https://nvd.nist.gov/vuln/detail/CVE-2026-109082) / [GHSA-68jh-rrf2-v9vr](https://github.com/advisories/GHSA-68jh-rrf2-v9vr) | medium 6.8 | CIBA never checked a client was authorized to use it, so a public client could reach a user's tokens with no secret |
| [CVE-2026-116468](https://nvd.nist.gov/vuln/detail/CVE-2026-116468) / [GHSA-pp48-27fj-q9cx](https://github.com/advisories/GHSA-pp48-27fj-q9cx) | medium 6.6 | Moving a group under an administrative parent confers realm-admin on its members. Incomplete fix of [CVE-2026-94000](https://github.com/advisories/GHSA-3g7j-6fqv-v2q4) |
| [CVE-2026-18967](https://nvd.nist.gov/vuln/detail/CVE-2026-18967) / [GHSA-fghp-hcwh-75j2](https://github.com/advisories/GHSA-fghp-hcwh-75j2) | medium 6.4 | A captured SAML assertion could be replayed in IdP-initiated brokered login |
| [CVE-2026-105302](https://nvd.nist.gov/vuln/detail/CVE-2026-105302) / [GHSA-3xph-hcf4-hx94](https://github.com/advisories/GHSA-3xph-hcf4-hx94) | medium 5.7 | User Session Note mapper exposes upstream access tokens to managed clients |
| [CVE-2026-116470](https://nvd.nist.gov/vuln/detail/CVE-2026-116470) / [GHSA-295w-hqm7-77fg](https://github.com/advisories/GHSA-295w-hqm7-77fg) | medium 4.4 | SCIM user listing returned every user's PII without a per-user view check |

Nine more are library bumps — five in OW2 ASM, four in MariaDB Connector/J — whose patched ranges are **library** versions, not Keycloak ones. The last nine are Keycloak fixes rated 4.2 to 5.4, among them a PAR single-use bypass, an HOTP race, UMA registration, required actions bypassed via `kc_action`, client-secret retrieval through installation providers. All are in the [release notes](https://github.com/keycloak/keycloak/releases/tag/26.8.3).

## If you run 26.7, 26.6 or 26.4

Upstream tagged **26.6.10** and **26.4.19** within half an hour of 26.8.3 and published no release for either — normal, and easy to miss: every 26.4 tag since 26.4.7 shipped this way.

All eight newly disclosed CVEs appear by commit subject on both branches. One 26.8.3 change is **absent** from both: the SAML OneTimeUse enforcement, CVE-2026-18967. We did not match all 37 fixes on every branch: read this as a branch-level answer, not a per-CVE guarantee.

| Branch | Newest release | Newest tag | Runnable image |
|---|---|---|---|
| 26.8 | 26.8.3 | 26.8.3 | `quay.io/phasetwo/keycloak:26.8.3` |
| 26.6 | *(26.6.4, June)* | 26.6.10 | `quay.io/phasetwo/keycloak:26.6.10` |
| 26.4 | *(26.4.7, Dec 2025)* | 26.4.19 | `quay.io/phasetwo/keycloak:26.4.19` |
| 26.7 | 26.7.5 | 26.7.5 | **No fix.** Branch archived |

We build images for these tags, [including the ones upstream never announces](/blog/keycloak-lts-backport-images) — though the three cut today were not yet built when this was written, so check [the tag list](https://quay.io/repository/phasetwo/keycloak?tab=tags).

## Breaking changes and migration

Eighteen, counted from the [26.8.3 migration section](https://www.keycloak.org/docs/latest/upgrading/#migrating-to-26-8-3). The ones most likely to break you:

- **CIBA requires client authentication.** Public clients using CIBA stop working.
- **Link-only identity providers cannot issue tokens.** If you use the legacy external-to-internal token exchange or the JWT authorization grant through such a provider, clear **Link only** first — which also lets users log in through it.
- **PAR rejects oversized parameters** with `invalid_request` where it used to ignore them silently. Set `add-req-params-max-overall-size` to fit your largest legitimate request.
- **Realm-level default client scope endpoints require `manage-realm`**, not `manage-clients`.
- **Logins that miss the client's requested authentication level are rejected**, not downgraded. A notable change rather than a breaking one, but it surfaces as failed logins.

## How to upgrade

Rehearse CIBA, the PAR limits and the ACR change on staging: all three fail as rejections, not warnings. Our [production checklist](/blog/keycloak-production-checklist) covers the exposure questions and [self-service upgrades](/docs/self-service/upgrades) the mechanics; re-read [26.8.2](/blog/keycloak-2682-released) if you skipped it.

Our [managed Keycloak](/hosting/dedicated-clusters/) clusters are patched in our maintenance windows, under SOC 2 Type II and ISO 27001. [Talk to us](/contact) if you would rather not schedule this one yourself.

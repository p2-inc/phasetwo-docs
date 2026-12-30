---
id: index
title: Phase Two monthly updates
description: What shipped in Phase Two, what changed in official Keycloak including security fixes, and what we published — one summary a month, archived here.
keywords:
  - phase two release notes
  - keycloak monthly update
  - keycloak release news
  - keycloak security updates
---

# Monthly updates

Once a month we write up what actually changed: the Phase Two extensions that shipped a new
version, the official Keycloak releases and the CVEs they fixed, and the guides and posts we
published. It goes out by email on the first of the month and is archived here.

Nothing in here is a launch announcement. It is the list a person running Keycloak in
production would otherwise have to assemble by watching four GitHub repositories and an
advisories feed.

## Archive

<!-- updates:list:start -->

- **[December 2026](/updates/2026-12/)** — Keycloak 26.8.3 and 26.8.4 closed 55 CVEs, one a critical broker account takeover, and 59 Phase Two extension releases shipped.
- **[November 2026](/updates/2026-11/)** — Keycloak 26.8.2 closed 33 CVEs including a critical SAML bypass, Java4Shell landed under the JVM, and Phase Two shipped SIEM export and KMS-backed realm keys.
- **[October 2026](/updates/2026-10/)** — Keycloak closed 40 CVEs across 26.7.5, 26.8.0 and 26.8.1, and 38 Phase Two extension releases shipped.
- **[September 2026](/updates/2026-09/)** — Keycloak closed 26 CVEs across 26.7.3 and 26.7.4, two of them unauthenticated DoS.

<!-- updates:list:end -->

## Why this exists separately from the blog

The [blog](/blog/) is where we explain one thing properly. This is a digest: short entries
that point at the thing itself. Keeping them apart means the blog stays readable and the
digest stays skimmable, and neither has to pretend to be the other.

For the release-by-release detail on official Keycloak — what is in it, whether a CVE
applies to you, and whether the upgrade is urgent — we publish a dedicated article for
every upstream release. Those are on the blog, tagged
[release](/blog/tags/release/).

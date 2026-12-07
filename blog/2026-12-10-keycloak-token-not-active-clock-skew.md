---
slug: keycloak-token-not-active-clock-skew
title: 'Keycloak "Token is not active": clock skew or expiry?'
date: 2026-12-10
authors: [jpatzer]
tags: [keycloak, troubleshooting, tokens, oidc, ops]
description: Keycloak gives an expired token zero seconds of grace, so "Token is not active" on a token that should still be alive means clock skew. Measured on 26.8.2.
keywords:
  - keycloak clock skew
  - keycloak token is not active
  - keycloak token not active
  - keycloak invalid_grant token is not active
  - keycloak time synchronization
---

import TroubleshootingCallout from "@site/src/components/TroubleshootingCallout";

`Token is not active` is Keycloak saying a token failed a *time* check. Not the signature,
not the audience, not a missing session — a comparison between a number in the token and
whatever the machine doing the checking thinks the time is. The useful fact about **Keycloak
clock skew** is how little tolerance there is: on 26.8.2, `exp` is checked with **zero**
seconds of grace, and the 10- and 15-second allowances that do exist apply only to the
*not-yet-valid* side of a token. So when this appears on a token that should still have
minutes of life in it, two machines disagree about the time, and the fix is NTP rather than a
longer lifespan. Measure the disagreement before you change any Keycloak setting; there is a
one-command way to do it below.

Everything here was measured on 2026-12-07 against **Keycloak 26.8.2** (Quarkus 3.40.1.1),
realm defaults except where a test says otherwise.

<!-- truncate -->

## Which component said it, and what it means there

The same five words come out of several places and mean something slightly different in each.
Start by matching the exact response you got:

| Where you saw it | Exact response | What it means there |
|---|---|---|
| Token endpoint, `grant_type=refresh_token` | `{"error":"invalid_grant","error_description":"Token is not active"}` | the refresh token's own `exp` has passed — usually the idle timeout, see below |
| Token endpoint, `private_key_jwt` / `client_secret_jwt` | `{"error":"invalid_client","error_description":"Token is not active"}` | your client assertion's `exp` is already in the past on Keycloak's clock |
| Same, but the assertion is dated ahead | `{"error":"invalid_client","error_description":"Token was issued in the future"}` | **always** skew — your client's clock is more than 15 s ahead of Keycloak's |
| `/userinfo`, expired bearer | `401`, `WWW-Authenticate: ... error_description="Token verification failed"` | same cause, different wording on the wire; the server log still says `Token is not active` |
| Admin REST API, expired bearer | `401 {"error":"HTTP 401 Unauthorized"}` | same again, with no description at all |
| `/protocol/openid-connect/token/introspect` | `{"active":false}` | by design — introspection never explains itself |
| Your own code, `keycloak-admin-client`, the old Java adapters | `VerificationException: Token is not active` | thrown by `org.keycloak.TokenVerifier` in `keycloak-core`: this is *your* JVM's clock judging the token, not Keycloak's |

The last row is the one worth internalising. `Token is not active` lives in Keycloak's client
library as well as its server, so a large share of sightings are a verifier rejecting a token
the server was perfectly happy to issue.

Keycloak's own log is more consistent than its HTTP responses. Both of these came from the
same cause, and both are greppable even when the client only saw a bare 401:

```text
type="REFRESH_TOKEN_ERROR"   ... error="invalid_token", reason="Token is not active", grant_type="refresh_token"
type="USER_INFO_REQUEST_ERROR" ... error="invalid_token", reason="Token is not active", auth_method="validate_access_token"
```

<TroubleshootingCallout variant="config" error="token-not-active-clock-skew" />

## Measure the skew first

Keycloak does not send a `Date` response header. On 26.8.2 the only headers on
`/.well-known/openid-configuration` are the cache, content-type and security set — so if you
do see a `Date` coming back from your Keycloak hostname, it was added by the proxy in front
of it and it tells you the *proxy's* clock. That is a good way to confirm the wrong machine.

The reliable reading is the `iat` of a token Keycloak mints for you right now. Any client
with `client_credentials` will do; no admin rights needed:

```bash title="kc-skew.sh"
#!/usr/bin/env bash
# Compares this host's clock with Keycloak's, using the iat of a token minted now.
set -euo pipefail
ISSUER="${1:?usage: kc-skew.sh <issuer-url> <client-id> <client-secret>}"
CID="${2:?}"; CSEC="${3:?}"
t0=$(date -u +%s)
tok=$(curl -sS -X POST "$ISSUER/protocol/openid-connect/token" \
        -d grant_type=client_credentials \
        --data-urlencode "client_id=$CID" --data-urlencode "client_secret=$CSEC" \
      | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')
t1=$(date -u +%s)
[ -n "$tok" ] || { echo "no token returned"; exit 1; }
p=$(printf '%s' "$tok" | cut -d. -f2 | tr '_-' '/+')
case $(( ${#p} % 4 )) in 2) p="$p==" ;; 3) p="$p=" ;; esac
iat=$(printf '%s' "$p" | base64 -d | sed -n 's/.*"iat":\([0-9]*\).*/\1/p')
mid=$(( (t0 + t1) / 2 ))
echo "keycloak iat: $iat"
echo "local  clock: $mid"
echo "skew:         $(( mid - iat )) s   (positive = this host is AHEAD of Keycloak)"
```

Run from a host whose clock was deliberately shifted by 47 seconds and then by −92:

```text
skew:         0 s    (positive = this host is AHEAD of Keycloak)
skew:         47 s   (positive = this host is AHEAD of Keycloak)
skew:         -92 s  (positive = this host is AHEAD of Keycloak)
```

Resolution is about ±1 s because `iat` is a whole number of seconds and the round trip is
inside the measurement. That is fine: you are looking for seconds to minutes, not
milliseconds. If you have admin rights, `GET /admin/serverinfo` also returns
`systemInfo.serverTime` as a second opinion.

## How much skew Keycloak actually tolerates

| What is being checked | Tolerance | Where it comes from |
|---|---|---|
| `exp` of anything — access token, refresh token, client assertion | **0 s** | nowhere; not configurable |
| `nbf` of a token Keycloak validates | 10 s | default since 26.6.0, not configurable |
| Client assertion `iat` **ahead** of the server | 15 s | hardcoded in `JWTClientValidator` |
| Client assertion `iat` **behind** the server | 60 s | `token.endpoint.auth.signing.max.exp`, per client |
| A token from a brokered OIDC or SAML IdP | 0 s | **Allowed clock skew** on the identity provider |
| A DPoP proof | 15 s | `DPoPUtil.DEFAULT_ALLOWED_CLOCK_SKEW` |

In the 26.8.2 jar, `JsonWebToken.isActive()` is `!isExpired() && isNotBefore(10)`. That is the
whole story: the 10 seconds the 26.6.0 release added apply to `nbf` only, and Keycloak's own
access tokens carry no `nbf` claim, so in a default realm the allowance never fires at all.

Posting client assertions with deliberately shifted timestamps puts exact numbers on it:

```text
iat = now+15, exp = now+75  ->  access token issued
iat = now+16, exp = now+76  ->  invalid_client: Token was issued in the future
iat = now-30, exp = now+1   ->  access token issued
iat = now-30, exp = now     ->  invalid_client: Token is not active
iat = now-60, exp = now+60  ->  access token issued
iat = now-61, exp = now+60  ->  invalid_client: Token was issued too far in the past to be used now
```

And an ordinary access token with a 60-second lifespan, presented to `/userinfo`:

```text
t = exp-1   ->  HTTP 200
t = exp     ->  HTTP 200
t = exp+1   ->  HTTP 401
```

Read the asymmetry. Keycloak will forgive a client whose clock runs fast by a few seconds, and
forgives nothing once `exp` is behind it. Every "grace period" in Keycloak is on the
not-yet-valid side.

## The verifier is more often the one that is wrong

Keycloak runs on a server someone pays attention to. The thing validating its tokens is often
a container on a laptop, a CI runner, or a VM that drifted after a suspend. Running the same
real Keycloak token through three libraries under a genuinely shifted clock (`libfaketime`, so
the library sees a different `Date.now()`), with a 60-second token lifespan:

| Library | Clock 30 s ahead | 61 s ahead | 1 s behind | Default allowance |
|---|---|---|---|---|
| PyJWT 2.10.1 | accept | `ExpiredSignatureError` | **`ImmatureSignatureError`** | 0 s both ways, and it validates `iat` |
| `jose` 6.3.0 (Node) | accept | `ERR_JWT_EXPIRED` | accept | 0 s; ignores `iat` |
| `jsonwebtoken` 9.0.3 | accept | `TokenExpiredError` | accept | 0 s; ignores `iat` |

A verifier running fast simply loses that many seconds off every token's useful life — at
61 seconds ahead with a 60-second token, every token is dead on arrival. That one is at least
intuitive.

The PyJWT column is the one that costs an afternoon. A Python resource server **one second
behind** Keycloak rejects every token it is handed, with
`The token is not yet valid (iat)` — total failure, no partial degradation, and no word in the
message suggesting a clock. The Node libraries do not check `iat` at all, so an identical host
serves happily and the Python service looks like it has a bug. Passing `leeway=120` to
`jwt.decode()` made all of it pass again; `clockTolerance` is the equivalent option in both
Node libraries.

Spring Security is the outlier in the other direction: `JwtTimestampValidator` ships a
60-second default skew on `exp` and `nbf` (`DEFAULT_MAX_CLOCK_SKEW` in its source — we did not
measure it here), which is why Spring Boot services frequently *don't* reproduce a problem
their Python and Node neighbours are drowning in. The check order and where to set leeway in
each stack is covered in
[validating Keycloak tokens in any backend](/tutorials/securing-applications/validating-tokens).

## When it really is just expiry

Three lifespans produce this message with every clock in perfect agreement:

| Token | Governed by | Default |
|---|---|---|
| Access token | `accessTokenLifespan` | 300 s |
| Refresh token | **SSO Session Idle** | 1,800 s |
| Session ceiling | **SSO Session Max** | 36,000 s |

The refresh token's `exp` is set from the idle timeout, which is why
`refresh_expires_in` in the token response is the number to read. With SSO Session Idle set to
60 seconds, refreshing at +59 s succeeded and at +62 s returned `Token is not active`.

The admin guide describes a two-minute window added to idle timeouts for exactly this problem —
cluster nodes disagreeing about when a session lapsed — but it applies only when persistent
user sessions are **not** active, and `PERSISTENT_USER_SESSIONS` is enabled by default in
26.8.2. We measured the 60-second case with the feature both on and off and got the same
answer both times, because the refresh token's own `exp` runs out first and the window never
gets a chance. Don't plan around it. The rest of the timeout matrix is in
[Keycloak session and token timeouts](/tutorials/sessions/timeouts), and the other seven things
`invalid_grant` can mean are in
[decoding Keycloak's invalid_grant](/blog/keycloak-invalid-grant).

## Fixing it

1. **Synchronise the hosts, not the containers.** `chronyc tracking` or
   `timedatectl show-timesync --all` on each machine; a `Last offset` over a second or two is
   your answer. A container shares the host kernel's clock and cannot set it without
   `CAP_SYS_TIME`, so fixing a drifting container means fixing its host.
2. **Give every verifier a leeway**, 30–60 seconds. `leeway=` in PyJWT, `clockTolerance` in
   `jose` and `jsonwebtoken`, already 60 s in Spring Security. This is a correction for clock
   error, not a security relaxation worth agonising over — the token still has to be signed,
   audienced and in-session.
3. **For brokered identity providers, set Allowed clock skew.** It is on the provider's
   advanced settings, in seconds, and the console's own help text says the default is zero.
   This is the only clock-skew knob Keycloak exposes in the UI.
4. **Do not raise `accessTokenLifespan` to make it go away.** It widens the replay window of a
   stolen token, and it does nothing for the `iat` direction, which is where the hard failures
   live.

One adjacent symptom worth recognising: if users are also failing TOTP with
`Invalid authenticator code`, that is the same root cause on a different device. With the
default 30-second period and a look-ahead window of 1, Keycloak accepts a 90-second span —
so a phone more than about a minute out of sync cannot log in, and no server-side setting will
help.

## Stop it recurring

Skew is cheap to monitor and invisible until it breaks something. Run the script above from
every host that validates Keycloak tokens and fail loudly above a couple of seconds:

```bash
SKEW=$(./kc-skew.sh "$ISSUER" "$CLIENT" "$SECRET" | sed -n 's/^skew: *\(-\?[0-9]*\).*/\1/p')
[ "${SKEW#-}" -le 2 ] || { echo "::error::clock is ${SKEW}s from Keycloak on $(hostname)"; exit 1; }
```

Two seconds is a deliberately tight threshold. Anything healthy sits at zero, so an alert at
two gives you weeks of warning before a drift reaches the point where tokens start dying, and
it catches the NTP daemon that quietly stopped months ago.

---

`Token is not active` is one of the few Keycloak errors where the fix is usually not in
Keycloak: measure the skew, give your verifiers a leeway, and only then look at lifespans. If
you would rather not run the time-sync, upgrade and session-tuning half of this yourself, Phase
Two runs [managed Keycloak](/hosting/dedicated-clusters/) with a 30-day Starter trial from
$149/month. Staying self-hosted is a perfectly good call —
[Keycloak HTTP 431](/blog/keycloak-431-token-too-large) covers the other way a healthy token
breaks a request, and the [securing applications docs](/docs/securing-applications/) cover what
your backend should be checking once the clocks agree.

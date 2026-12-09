---
title: "keycloak-connect is end-of-life: what to use instead"
slug: keycloak-nodejs-adapter-end-of-life
date: 2026-12-09
authors: [jpatzer]
tags: [keycloak, nodejs, express, oidc_spa, oidc, dpop, authorization, migration, security]
description: The Keycloak Node.js adapter (keycloak-connect) is end-of-life. Replace each feature with oidc-spa, openid-client, UMA and back-channel logout, with tested code.
keywords:
  [
    keycloak-connect deprecated,
    keycloak nodejs adapter alternative,
    keycloak express,
    oidc-spa server token validation,
    nest-keycloak-connect alternative,
    keycloak back-channel logout node,
  ]
---

The Keycloak Node.js adapter, published on npm as `keycloak-connect`, is end-of-life. Keycloak [announced it on December 8, 2026](https://www.keycloak.org/2026/12/node-js-connect-eol), archived the [source repository](https://github.com/keycloak/keycloak-nodejs-connect) and will make no further releases. The last version, 26.1.1, shipped two years ago, and the package still had 169,537 downloads in the week before the announcement. Keycloak didn't name a replacement. For APIs and single-page apps we recommend [oidc-spa](https://docs.oidc-spa.dev/), which validates Keycloak access tokens in Node, DPoP included, and runs the login in the browser. Server-rendered apps that keep sessions on the server should use `openid-client`. `keycloak.enforcer()` becomes one call to Keycloak's token endpoint, and the adapter's logout callbacks become standard OIDC back-channel logout. Every example below was tested against Keycloak 26.8.2 with oidc-spa 10.2.19, openid-client 6.9.1, Express 5 and Node 24.

<!-- truncate -->

## What did Keycloak actually announce?

The post is short. The adapter "has reached end-of-life and is no longer supported," it has been deprecated for more than four years, and the team had planned to publish a migration path, but "due to other priorities this never happened." It points to "many alternative OpenID Connect and OAuth 2.0 libraries" without naming any. For Authorization Services it suggests checking permissions in a requesting party token (RPT), calling the UMA endpoints, or waiting for the experimental [AuthZEN APIs](https://www.keycloak.org/securing-apps/authzen-authorization).

The npm package tells the same story. Its README says it "is deprecated and will be removed in the future," and the deprecation notice on npm points only to npm support. If the package is ever unpublished, fresh installs break, not just updates. The announcement doesn't say whether security fixes will follow, so plan as if none will.

## Am I affected?

Check every service, including transitive dependencies:

```bash
npm ls keycloak-connect
```

| Package | Affected? |
| --- | --- |
| `keycloak-connect` | Yes, directly |
| `nest-keycloak-connect` | Yes. It lists `keycloak-connect` as a peer dependency, so it goes with it |
| Other wrappers that call `new Keycloak(...)` with `keycloak.protect()` | Yes. 158 public npm packages depend on `keycloak-connect` |
| `keycloak-js` (the browser adapter) | No |
| `@keycloak/keycloak-admin-client` | No |
| Keycloak itself | No |

There's a second reason to move that has nothing to do with support. The adapter's browser login doesn't use PKCE, and it sends a random `state` value to Keycloak but never checks it when the user comes back, so its login callback has no protection against login CSRF. Both are in its current `keycloak.js` and `middleware/post-auth.js`. Every replacement below does both.

## What replaces each keycloak-connect feature?

| keycloak-connect feature | What it does | Replacement |
| --- | --- | --- |
| `keycloak.protect()` on an API (`bearer-only`) | Validates the bearer token | `oidc-spa/server` |
| `protect("realm:admin")`, `protect("my-role")` | Checks a realm or client role | A few lines of middleware on the claims `oidc-spa/server` returns |
| `keycloak.enforcer()` | Asks Keycloak whether the user holds a resource permission | A UMA ticket request with `response_mode=decision`, or checking an RPT |
| `protect()` on pages, `checkSso()`, `/logout` | Server-side login, sessions, refresh, logout | `openid-client` with `express-session`, or move the login to the browser with oidc-spa |
| `keycloak.middleware({ admin })`: `/k_logout`, `/k_push_not_before` | Keycloak's own callbacks to end sessions and revoke tokens | OIDC Back-Channel Logout for sessions; short token lifetimes or introspection for APIs |
| `keycloak.json` | Adapter configuration | The realm's issuer URL; everything else comes from OIDC discovery |

## Why oidc-spa?

oidc-spa is an OpenID Connect library for browser apps that also ships a server module, `oidc-spa/server`, for validating access tokens on the API side. We use it for our own dashboard and wrote up [why, and how we harden it](/blog/why-phase-two-uses-oidc-spa). For a `keycloak-connect` migration, the server module is the important part:

- It checks the signature against the realm's keys, the issuer, the audience and expiry, without calling Keycloak on each request.
- You describe the claims your API relies on with a [Zod](https://zod.dev/) schema. Tokens that don't match are rejected, and `realm_access.roles` comes back typed.
- It verifies DPoP proofs (method, URL, access-token hash, replay) and rejects a DPoP-bound token sent as a plain bearer token.
- It accepts the request object from Express, Node's `http`, Fastify, Hono and anything with the Fetch `Request` interface. The [backend token validation guide](https://docs.oidc-spa.dev/integration-guides/backend-token-validation) has pages for NestJS, Koa, tRPC, Bun, Deno, Cloudflare Workers and others.
- A mock mode lets tests run without a Keycloak.

If your front end is a single-page app, the same library replaces `keycloak-js` in the browser, so one library covers both halves.

**When not to use it:** oidc-spa doesn't run a server-side login. If your Express app renders pages and keeps the user's tokens in a server session, use `openid-client` (below). It also can't validate opaque access tokens, though Keycloak issues JWTs by default. oidc-spa 11 is in release candidates; everything here targets 10.2.19, the version `npm install oidc-spa` gives you today.

## How do I migrate an Express API to oidc-spa?

Here's a typical `keycloak-connect` API, a bearer-only client with a client role and a realm role:

```js
// before.mjs: keycloak-connect 26.1.1
import express from "express";
import Keycloak from "keycloak-connect";

const keycloak = new Keycloak({}, {
  realm: "demo",
  "auth-server-url": "https://keycloak.example.com/",
  resource: "orders-api",
  "bearer-only": true,
});

const app = express();
app.use(keycloak.middleware());

app.get("/api/orders", keycloak.protect("read-orders"), (req, res) => {
  res.json({ user: req.kauth.grant.access_token.content.preferred_username, orders: [] });
});
app.get("/api/admin", keycloak.protect("realm:admin"), (req, res) => res.json({ ok: true }));

app.listen(3000);
```

Install the replacement:

```bash
npm uninstall keycloak-connect
npm install oidc-spa@10.2.19 zod@4
```

And the same API on `oidc-spa/server`:

```js
// server.mjs: oidc-spa 10.2.19, Express 5, Zod 4
import express from "express";
import { z } from "zod";
import { oidcSpa, extractRequestAuthContext } from "oidc-spa/server";

// 1. Describe the claims your API relies on. Tokens that don't match are rejected.
const { bootstrapAuth, validateAndDecodeAccessToken } = oidcSpa
  .withExpectedDecodedAccessTokenShape({
    decodedAccessTokenSchema: z.object({
      sub: z.string(),
      preferred_username: z.string(),
      realm_access: z.object({ roles: z.array(z.string()) }).optional(),
      resource_access: z
        .record(z.string(), z.object({ roles: z.array(z.string()) }))
        .optional(),
    }),
  })
  .createUtils();

// 2. Fetch the realm's signing keys once at startup.
await bootstrapAuth({
  implementation: "real",
  issuerUri: process.env.OIDC_ISSUER_URI, // https://<host>/realms/<realm>
  expectedAudience: process.env.OIDC_AUDIENCE, // e.g. "orders-api"
});

// 3. Replaces keycloak.protect(): validate the token, put the claims on req.auth.
async function requireAuth(req, res, next) {
  // trustProxy: true reads X-Forwarded-* to rebuild the public URL for DPoP checks.
  // Set it to false if the app is not behind a reverse proxy.
  const authContext = extractRequestAuthContext({ request: req, trustProxy: true });

  if (authContext === undefined) {
    return res.status(401).set("WWW-Authenticate", "Bearer").end();
  }
  if (!authContext.isWellFormed) {
    console.warn(authContext.debugErrorMessage);
    return res.status(400).end();
  }

  const result = await validateAndDecodeAccessToken(authContext.accessTokenAndMetadata);

  if (!result.isSuccess) {
    console.warn(result.errorCause, result.debugErrorMessage);
    return res.status(401).end();
  }

  req.auth = result.decodedAccessToken;
  req.accessToken = result.accessToken;
  next();
}

// 4. Replaces keycloak.protect("realm:admin") and keycloak.protect("read-orders").
const requireRealmRole = (role) => (req, res, next) =>
  req.auth.realm_access?.roles.includes(role) ? next() : res.status(403).end();

const requireClientRole = (clientId, role) => (req, res, next) =>
  req.auth.resource_access?.[clientId]?.roles.includes(role)
    ? next()
    : res.status(403).end();

const app = express();

app.get("/api/orders", requireAuth, requireClientRole("orders-api", "read-orders"), (req, res) => {
  res.json({ user: req.auth.preferred_username, orders: [] });
});

app.get("/api/admin", requireAuth, requireRealmRole("admin"), (req, res) => {
  res.json({ ok: true });
});

app.listen(3000);
```

We ran both versions against the same realm, with one user who has the realm role `admin` and the client role, and one who has only the client role:

| Request | keycloak-connect | oidc-spa/server |
| --- | --- | --- |
| Admin user, `/api/orders` | 200 | 200 |
| Admin user, `/api/admin` | 200 | 200 |
| Other user, `/api/orders` | 200 | 200 |
| Other user, `/api/admin` | 403 | 403 |
| No token | **403** | **401** |

The last row is the one behavior change. `keycloak-connect` answers a missing token with 403; the new middleware returns 401 with a `WWW-Authenticate` header, which is what the HTTP spec calls for. If a client treats 403 as "log in again," update it.

### Check the audience before you switch

`expectedAudience` makes the API reject tokens issued for other clients. `keycloak-connect` only did that when `verify-token-audience` was set, and it's off by default, so many APIs have never checked it. Don't leave it out: `oidc-spa/server` doesn't check Keycloak's `typ` claim, and in our test, with no expected audience, it accepted an ID token as an access token. With the audience set, the same ID token got a 401.

Keycloak adds a client to a token's `aud` claim automatically only when the user holds one of that client's roles. A user with no `orders-api` role gets a token with `aud: "account"`, and the API returns 401, logging `Not expected audience`. Add an **Audience** mapper to the front-end client's dedicated scope (Clients → your front-end client → Client scopes → dedicated scope → Add mapper → By configuration → Audience, with "Included Client Audience" set to `orders-api` and "Add to access token" on). In our test, that user then got the expected 403 from the role check instead of a 401. Our [token validation tutorial](/tutorials/securing-applications/validating-tokens/) covers the audience claim in more depth.

### Rotate signing keys carefully on oidc-spa 10

`oidc-spa/server` 10.2.19 loads the realm's public keys once, at `bootstrapAuth()`. When we added a new active key in Keycloak, every token signed with it was rejected with `No public signing key found with kid …` until we restarted the API. `keycloak-connect` re-fetched the key set when it saw an unknown key ID, so this is a regression if you rotate keys. The oidc-spa 11 release candidates re-fetch on an unknown key ID.

Until then, rotate in two steps. Keycloak publishes passive keys in the realm's key set without signing with them:

1. Add the new key provider with **Active** off (Realm settings → Keys → Providers).
2. Restart or redeploy the APIs so they load the new key.
3. Turn **Active** on, with a higher priority than the old key.

We tested this: after step 3, tokens signed with the new key were accepted with no further restart. Keep the old key enabled (passive) until tokens signed with it have expired.

### Turn on DPoP when your front end is ready

DPoP binds an access token to a key held by the client, so a stolen token is useless without it. Keycloak has supported it since 26.4. The middleware above already handles it: `extractRequestAuthContext` reads the `DPoP` authorization scheme and proof header, and the validator checks the rest. With a DPoP-bound token from Keycloak:

| Request | Result |
| --- | --- |
| `Authorization: DPoP <token>` with a valid proof | 200 |
| The same proof sent again | 401, `DPoP proof replayed` |
| The bound token sent as `Authorization: Bearer` | 401, `access token is DPoP bound … but used with bearer scheme` |
| A proof made for a different URL | 401, `htu claim does not match request url` |

The replay check keeps proof IDs in memory, so each replica of your API remembers only the proofs it has seen. On the browser side, oidc-spa's client sends DPoP once you enable it. Our [oidc-spa post](/blog/why-phase-two-uses-oidc-spa) covers what every API needs before you switch it on.

### What about NestJS?

`nest-keycloak-connect` is built on `keycloak-connect`, so it needs replacing too. The NestJS equivalent of `requireAuth` is a guard that runs the same `extractRequestAuthContext` and `validateAndDecodeAccessToken` calls and attaches the claims to the request. Role checks become a second guard or a decorator that reads them. oidc-spa's [backend token validation guide](https://docs.oidc-spa.dev/integration-guides/backend-token-validation) links to a NestJS page.

## What if my Express app renders pages on the server?

If `keycloak.protect()` sits on page routes and the user's tokens live in `express-session`, the login has to stay on the server. Use [`openid-client`](https://github.com/panva/openid-client), which handles discovery, PKCE, state checks, the code exchange and logout URLs. The confidential client needs a client secret, standard flow on, and your `/callback` URL as a valid redirect URI.

```js
// portal.mjs: openid-client 6.9.1, express-session 1.19.0, jose 6.3.1, Express 5
import express from "express";
import session from "express-session";
import * as client from "openid-client";
import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = process.env.OIDC_ISSUER_URI; // https://<host>/realms/<realm>
const CLIENT_ID = process.env.OIDC_CLIENT_ID; // "portal"
const BASE_URL = process.env.BASE_URL; // https://portal.example.com

const config = await client.discovery(new URL(ISSUER), CLIENT_ID, process.env.OIDC_CLIENT_SECRET);

const store = new session.MemoryStore(); // use Redis or a database in production
const sessionIdsBySid = new Map(); // Keycloak session id (sid) -> express-session id

const app = express();
app.use(
  session({
    store,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: true },
  }),
);

// Login: PKCE and state, both checked on the way back.
app.get("/login", async (req, res) => {
  const codeVerifier = client.randomPKCECodeVerifier();
  const state = client.randomState();
  req.session.login = { codeVerifier, state, returnTo: req.query.returnTo ?? "/" };
  const url = client.buildAuthorizationUrl(config, {
    redirect_uri: `${BASE_URL}/callback`,
    scope: "openid",
    code_challenge: await client.calculatePKCECodeChallenge(codeVerifier),
    code_challenge_method: "S256",
    state,
  });
  res.redirect(url.href);
});

app.get("/callback", async (req, res) => {
  const { codeVerifier, state, returnTo } = req.session.login ?? {};
  const tokens = await client.authorizationCodeGrant(
    config,
    new URL(req.originalUrl, BASE_URL),
    { pkceCodeVerifier: codeVerifier, expectedState: state },
  );
  const claims = tokens.claims();
  req.session.regenerate((err) => {
    if (err) return res.status(500).end();
    req.session.user = { sub: claims.sub, name: claims.preferred_username, sid: claims.sid };
    req.session.idToken = tokens.id_token;
    sessionIdsBySid.set(claims.sid, req.sessionID);
    res.redirect(returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/");
  });
});

// Replaces keycloak.protect() on page routes.
const requireLogin = (req, res, next) =>
  req.session.user ? next() : res.redirect(`/login?returnTo=${encodeURIComponent(req.originalUrl)}`);

app.get("/account", requireLogin, (req, res) => res.send(`Hello ${req.session.user.name}`));

// RP-initiated logout: replaces keycloak-connect's /logout route.
app.get("/logout", (req, res) => {
  const idToken = req.session.idToken;
  req.session.destroy(() => {
    res.redirect(
      client.buildEndSessionUrl(config, {
        id_token_hint: idToken,
        post_logout_redirect_uri: `${BASE_URL}/`,
      }).href,
    );
  });
});

// The back-channel logout route from the next section goes here.

app.listen(3002);
```

To run it against a local Keycloak over plain HTTP, pass `{ execute: [client.allowInsecureRequests] }` as the fifth argument to `discovery()` and drop `secure: true` from the cookie. Never do either in production.

If the app only needs tokens to call your own APIs, the other option is to move the login to the browser with oidc-spa and protect the APIs as in the previous section. That's a bigger change, but it removes the server session entirely. Apps already on Passport can use the strategy that ships in `openid-client`; our [Passport.js tutorial](/tutorials/securing-applications/express-passport/) walks through it.

## How do I replace keycloak-connect's logout callbacks?

`keycloak.middleware({ admin: "/" })` didn't implement OIDC Back-Channel Logout. It implemented Keycloak's older, Keycloak-specific callbacks: Keycloak POSTs a signed message to the client's **Admin URL**, either to `/k_logout` with a list of session IDs to delete, or to `/k_push_not_before` with a timestamp before which every token is rejected. That second one is how **Revoke** in the admin console reached Node apps.

The standard replacement is [OpenID Connect Back-Channel Logout](https://openid.net/specs/openid-connect-backchannel-1_0.html). When a Keycloak session ends, whether the user logs out of another app, an admin signs them out, or the session expires, Keycloak POSTs a signed `logout_token` to the client. The app verifies it and destroys the matching local session. On the client, set **Backchannel logout URL** to the route below and turn on **Backchannel logout session required** so the token carries the session ID (`sid`). Add this route to `portal.mjs`:

```js
// OIDC Back-Channel Logout: replaces keycloak.middleware({ admin }) and /k_logout.
const jwks = createRemoteJWKSet(new URL(config.serverMetadata().jwks_uri));

app.post("/backchannel-logout", express.urlencoded({ extended: false }), async (req, res) => {
  try {
    const { payload } = await jwtVerify(req.body.logout_token, jwks, {
      issuer: config.serverMetadata().issuer,
      audience: CLIENT_ID,
      maxTokenAge: "2 minutes",
    });
    const isLogoutEvent =
      payload.events?.["http://schemas.openid.net/event/backchannel-logout"] !== undefined;
    if (!isLogoutEvent || payload.nonce !== undefined || typeof payload.sid !== "string") {
      return res.status(400).end();
    }
    const sessionId = sessionIdsBySid.get(payload.sid);
    sessionIdsBySid.delete(payload.sid);
    if (sessionId) store.destroy(sessionId, () => {});
    res.set("Cache-Control", "no-store").status(200).end();
  } catch {
    res.status(400).end();
  }
});
```

In our test, a user logged in to the app, an admin then signed the user out in Keycloak, and the user's next request to `/account` was redirected to `/login`. A forged or missing `logout_token` got a 400. Two things to know before you rely on it:

- Keycloak has to reach the URL. If the app runs in a private network, that's a firewall rule or an internal hostname, not a public endpoint.
- The `sid` map lives in memory in this example. With several replicas or a shared session store, keep it in the same store as the sessions, or any replica that receives the logout can't find the session.

**For bearer-token APIs there's no session to destroy.** The not-before push let `keycloak-connect` reject tokens immediately after a revoke, and `oidc-spa/server` has no equivalent because it never calls Keycloak per request. Keep access-token lifespans short (Keycloak's default is 5 minutes), and call the token introspection endpoint on the few operations where a revoked token must stop working at once.

## How do I replace keycloak.enforcer()?

`keycloak.enforcer("orders:read")` checks whether the incoming token is already an RPT that grants the permission. If not, it asks Keycloak, using the user's token and the UMA grant type, on every request. The replacement is the same call with `response_mode=decision`, added to `server.mjs` after `requireAuth`:

```js
// Replaces keycloak.enforcer("orders:read"): ask Keycloak for a decision.
const TOKEN_ENDPOINT = `${process.env.OIDC_ISSUER_URI}/protocol/openid-connect/token`;

const requirePermission = (resource, scope) => async (req, res, next) => {
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${req.accessToken}` },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:uma-ticket",
      audience: process.env.OIDC_AUDIENCE, // the resource server's client id
      permission: scope ? `${resource}#${scope}` : resource,
      response_mode: "decision",
    }),
  });
  if (response.ok && (await response.json()).result === true) return next();
  res.status(403).end();
};

app.get("/api/orders-authz", requireAuth, requirePermission("orders", "read"), (req, res) => {
  res.json({ user: req.auth.preferred_username, orders: [] });
});
```

We tested it with Authorization Services enabled on `orders-api`, an `orders` resource with a `read` scope, and a permission that requires the `admin` realm role. Keycloak answered `{"result":true}` for the admin user and `403 not_authorized` for the other user, and the route returned 200 and 403 to match.

Some things to decide when you port it:

- **It's a network call per check,** as it was in `keycloak-connect`. If that's too slow, cache decisions for a few seconds, keyed by the token's `jti` and the permission.
- **If your front end already sends RPTs,** skip the call. Add `authorization: z.object({ permissions: z.array(z.object({ rsname: z.string(), scopes: z.array(z.string()).optional() })) }).optional()` to the Zod schema and check `req.auth.authorization.permissions` in a middleware instead.
- **The example forwards the token as a bearer token.** A DPoP-bound token won't work there without a DPoP proof for the token endpoint, so keep Authorization Services APIs on bearer tokens or add proof generation.
- **Single-page apps can get RPTs in the browser.** oidc-spa includes a `KeycloakAuthorization` class with `authorize()` and `entitlement()`, the same interface as keycloak-js's authorization client.
- **AuthZEN is coming.** Keycloak's AuthZEN support is experimental. It should eventually replace this UMA-specific call with a standard one, but there's no timeline.

## Migration checklist

1. Run `npm ls keycloak-connect` in every service and list each `protect()`, `enforcer()`, `checkSso()` and `middleware({ admin })` call.
2. Sort the services: APIs and single-page apps go to oidc-spa; server-rendered apps with server sessions go to `openid-client`.
3. For each API, add an Audience mapper so its client ID is in the tokens it receives, and set `expectedAudience`.
4. Replace role checks with middleware over the validated claims, and enforcer calls with the UMA decision request.
5. For server-rendered apps, set the Backchannel logout URL on the client and add the logout route.
6. Update any client that expects 403 for a missing token.
7. Write down the two-step key-rotation procedure until you're on oidc-spa 11.
8. Remove `keycloak-connect`, `nest-keycloak-connect` and the `keycloak.json` files.

## Where to go next

The [tutorials](/tutorials/) include [validating Keycloak tokens in any backend](/tutorials/securing-applications/validating-tokens/), the [Passport.js migration](/tutorials/securing-applications/express-passport/) and [putting oauth2-proxy in front of an app](/tutorials/securing-applications/gateway/) if you'd rather keep authentication out of application code entirely. Framework-specific guides for Next.js, Nuxt, SvelteKit and others are in [Securing Applications](/docs/securing-applications/).

If you're moving several services off `keycloak-connect` and want a second pair of eyes, [talk to us about the migration](/support/migrate-to-keycloak/). Or let us run the Keycloak side with [managed Keycloak](/hosting/dedicated-clusters/).

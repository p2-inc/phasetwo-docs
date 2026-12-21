---
slug: keycloak-realm-not-found
title: "Keycloak realm not found: what the 404 is telling you"
date: 2026-12-24
authors: [gpatil]
tags: [keycloak, troubleshooting, realms, configuration, ops]
description: "Keycloak realm not found? Two different 404 bodies, two different problems. Read the response before you touch config. Measured on Keycloak 17 through 26.8.4."
keywords:
  - keycloak realm not found
  - could not find resource for full path
  - keycloak realm does not exist
  - keycloak unable to find matching target resource method
  - keycloak auth context path
---

import TroubleshootingCallout from "@site/src/components/TroubleshootingCallout";

When Keycloak says a **realm is not found**, the response body tells you which of two unrelated problems you have, and it takes two seconds to read. `{"error":"Realm does not exist"}` means the request reached Keycloak's realm router and no realm has that name — a naming problem. `{"error":"Unable to find matching target resource method"}`, or `RESTEASY003210: Could not find resource for full path` on Keycloak 22 and earlier, means the path is not a Keycloak endpoint at all — almost always the `/auth` prefix that stopped being the default in Keycloak 17. The fixes have nothing in common, so the first move is `curl -i` against the failing URL rather than editing anything.

Every status code, log line and error string below was copied from a terminal on 2026-12-21, against `quay.io/keycloak/keycloak:26.8.4` (Quarkus 3.40.2) unless another version is named.

<!-- truncate -->

## Which 404 did you get?

| Response body | HTTP | What it means | Go to |
|---|---|---|---|
| `{"error":"Realm does not exist"}` | 404 | Keycloak routed the request and found no realm by that name | Cause 2, 3 |
| `{"error":"Realm not found."}` | 404 | Same, from the admin REST API with a valid token | Cause 2, 3 |
| `{"error":"Realm not found.  Did you type in a bad URL?"}` | 404 | Same, from the admin console URL | Cause 2, 3 |
| `{"error":"Unable to find matching target resource method"}` | 404 | Keycloak 23+: the path is not one of its endpoints | Cause 1 |
| `{"error":"RESTEASY003210: Could not find resource for full path: …"}` | 404 | Keycloak 22 and earlier: identical meaning, older wording | Cause 1 |
| `<html><body><h1>Resource not found</h1></body></html>` | 404 | The request never reached Keycloak's REST layer — wrong context path | Cause 1 |
| `{"error":"access_denied","error_description":"Realm not enabled"}` | 403 | The realm exists and is switched off | Cause 4 |

The last two are the ones people misread. An HTML `Resource not found` is Quarkus answering below Keycloak, and a 403 saying `Realm not enabled` is not a 404 at all.

<TroubleshootingCallout variant="config" error="realm-not-found" />

## Cause 1: the `/auth` prefix

Keycloak 17 moved to the Quarkus distribution and dropped `/auth` from the context path. The [migration guide](https://www.keycloak.org/migration/migrating-to-quarkus) is explicit that `http-relative-path` is how you put it back. Clients, Terraform modules and copied-from-a-blog curl commands written before that are all still asking for `/auth/realms/<name>/…`, and they get a 404 whose text changed twice since:

| Version tested | `GET /auth/realms/master/.well-known/openid-configuration` |
|---|---|
| 17.0.1, 20.0.5, 22.0.5 | `RESTEASY003210: Could not find resource for full path: <url>` |
| 23.0.7 | `Unable to find matching target resource method` |
| 24.0.5, 25.0.6 | same, plus `"error_description":"For more on this error consult the server log at the debug level."` |
| 26.0.8, 26.4.7, 26.8.3, 26.8.4 | `Unable to find matching target resource method` |

So a search result quoting `RESTEASY003210` is describing a server older than 23, but the cause is the same one. Note that both strings also appear for a *correct* prefix and a wrong path after it: on 26.8.4, `/realms/master/nosuchpath` answers `{"error":"HTTP 404 Not Found"}`, while on 22.0.5 the same request gives you `RESTEASY003210` again. The message names the layer, not the realm.

Two ways out, and they are not interchangeable:

```bash
# Put /auth back on the server. This is a BUILD option.
kc.sh build --http-relative-path=/auth
# In a container, as an environment variable:
# -e KC_HTTP_RELATIVE_PATH=/auth
```

With that set, the arrangement inverts — `/auth/realms/master/…` returns 200 and the issuer becomes `http://host:8080/auth/realms/master`, while a request to `/realms/master/…` gets the bare HTML `Resource not found` from row six of the table, because nothing is mounted there. If instead a reverse proxy adds or strips the prefix, fix it at the proxy and leave the server alone; the [reverse proxy guide](https://www.keycloak.org/server/reverseproxy) covers both directions, and so does our [reverse proxy tutorial](/tutorials/operations/reverse-proxy).

Either way, decide once. A server on `/auth` and a proxy that also adds `/auth` produces `/auth/auth/realms/…`, which fails with exactly the same message.

## Cause 2: the name in the URL is not the realm's name

Realm names in URLs are **case sensitive**, and the name is not the display name. On 26.8.4, a realm created as `acme-prod` with display name `Acme Production`:

| Request | Result |
|---|---|
| `/realms/acme-prod/.well-known/openid-configuration` | 200 |
| `/realms/Acme%20Production/.well-known/openid-configuration` | 404 `Realm does not exist` |
| `/admin/realms/acme-prod` (valid token) | 200 |
| `/admin/realms/ACME-PROD` (valid token) | 404 `Realm not found.` |

The admin console shows the display name in its realm selector, so copying what you see there is a reliable way to generate this error. The master realm ships with the display name `Keycloak` and the name `master`, which is the same trap in the one realm everybody has.

Keycloak also accepts a realm name containing a space. Creating `my realm` returns 201, and it is then reachable at `/realms/my%20realm/…` but not at `/realms/my+realm/…` — a `+` is not a space in a path segment. Do not do this; rename the realm while it has no users.

The authoritative list is one command, and it takes the name, never the display name:

```bash
kcadm.sh config credentials --server http://localhost:8080 \
  --realm master --user admin --password admin
kcadm.sh get realms --fields realm
```

A missing realm answers `Resource not found for url: http://localhost:8080/admin/realms/nosuch`, which is the CLI's rendering of the same 404.

## Cause 3: the import said it succeeded and imported nothing

This is the one that wastes an afternoon, because the server is green and the startup log reads like a success. Keycloak's [import at startup](https://www.keycloak.org/server/importExport) reads `*.json` directly in `data/import` — `/opt/keycloak/data/import` in the container — and **ignores sub-directories**. With the file one level down in `data/import/realms/`, 26.8.4 logs this and starts normally:

```
INFO  [org.keycloak.exportimport.dir.DirImportProvider] Importing from directory /opt/keycloak/bin/../data/import
INFO  [org.keycloak.services] KC-SERVICES0030: Full model import requested. Strategy: IGNORE_EXISTING
INFO  [org.keycloak.services] KC-SERVICES0032: Import finished successfully
```

`Import finished successfully` with no realm imported. The realm then 404s with `Realm does not exist`. **The line to grep for is `Realm '<name>' imported`** — the success message prints either way.

The second shape of this is worse, because it bites after the first deploy works. `IGNORE_EXISTING` is the strategy, so on every restart after the realm exists you get:

```
INFO  [org.keycloak.exportimport.util.ImportUtils] Realm 'acme' already exists. Import skipped
INFO  [org.keycloak.services] KC-SERVICES0032: Import finished successfully
```

We edited `displayName` from `Acme v1` to `Acme v2` in the import file, restarted, and the admin API still returned `Acme v1`. Startup import creates a realm once; it is not a reconciler. Anything you need applied repeatedly belongs in [config as code](/tutorials/operations/config-as-code) against the admin API.

And the ordinary version of this one: `start-dev` keeps its H2 database inside the container. `docker restart` preserves the realm, `docker rm` destroys it, and the next `docker run` is a server with only `master` on it. Mount a volume or use a real database — see the [Docker image notes](/docs/hosting/docker/).

## Cause 4: the realm exists and is disabled

A disabled realm does not look like a missing one. On 26.8.4, with `acme` set to `enabled: false`:

| Endpoint | Result |
|---|---|
| `/realms/acme/.well-known/openid-configuration` | **200** |
| `/realms/acme/protocol/openid-connect/certs` | **200** |
| `/realms/acme/protocol/openid-connect/auth?…` | 400, login page reading `We are sorry... Realm not enabled` |
| `/realms/acme/protocol/openid-connect/token` | 403 `{"error":"access_denied","error_description":"Realm not enabled"}` |

Discovery and JWKS answering normally while logins fail is the signature. If your health check polls `.well-known`, it will stay green through an outage of this kind.

## `Cannot find KDC for realm` is a different realm entirely

If the error names a **KDC**, you have left Keycloak's realm model. That message comes from the Java Kerberos stack reading `krb5.conf`, and "realm" there means a Kerberos realm such as `EXAMPLE.COM`. Look at `default_realm` and the `[realms]` block in the `krb5.conf` the JVM is using, not at anything in the admin console. We did not reproduce this one in the container used for this post, so treat it as a pointer rather than a tested fix.

## A 60-second check, in order

1. `curl -i https://<host>/realms/<name>/.well-known/openid-configuration` and read the body against the table at the top.
2. If it mentions a resource, method or path, it is Cause 1 — compare the prefix against what the server was built with.
3. If it says the realm does not exist, run `kcadm.sh get realms --fields realm` and compare character by character, case included.
4. If the name is in that list, read the startup log for `Realm '<name>' imported`, then check `enabled` on the realm.

Pin the realm name in configuration rather than typing it per environment, and assert it after deploy: a request for `/realms/<name>/.well-known/openid-configuration` returning 200 is a one-line smoke test that catches every cause above except a disabled realm. For related failures once the realm is reachable, see [invalid redirect_uri](/blog/keycloak-invalid-redirect-uri) and ["Token is not active"](/blog/keycloak-token-not-active-clock-skew).

If you would rather not own the context path, the import strategy and the startup log at all, [managed Keycloak](/hosting/dedicated-clusters/) from Phase Two ships realms you configure through an API instead of a mounted JSON file. Start on the Starter tier and keep your debugging time for your own application.

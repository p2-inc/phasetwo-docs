---
slug: keycloak-master-realm-security
title: "Securing the Keycloak master realm and admin console"
date: 2026-12-17
authors: [gpatil]
tags: [keycloak, security, administration, production, operations]
description: "Secure the Keycloak master realm and admin console: scope admin accounts, restrict the paths, require MFA, and audit it. Measured on Keycloak 26.8.2."
keywords:
  - secure keycloak master realm
  - keycloak master realm security
  - keycloak admin console security
  - keycloak realm admin roles
  - keycloak admin ip restriction
---

The Keycloak master realm is where every account that can administer your server lives, and it is created with the same defaults as any other realm: no password policy, no second factor, brute force detection off, no events stored. Securing it is four changes, in this order. Move each realm's administrators into the realm they administer, so almost nobody needs an account in master at all. Give the master accounts that remain a second factor, and a way back in when one of them is locked out. Restrict the paths that authenticate them, which means `/realms/master/` as well as `/admin/`. And turn on admin events in every realm, because enabling them in master records nothing about what a master admin does to your other realms.

Everything below was run against `quay.io/keycloak/keycloak:26.8.2`, and every status code and error string is copied out of a terminal.

<!-- truncate -->

## What makes the master realm different

One thing, and it is enough. A user in master holding the realm role `admin` is a superuser over every realm on the server. The upstream guide puts it plainly in [Master realm access control](https://www.keycloak.org/docs/latest/server_admin/index.html#_master_realm_access_control): "Users with the `admin` role are superusers and have full access to manage any realm on the server."

That role is a composite, and it grows as the server does. Keycloak creates a client called `<realm name>-realm` in master for every realm you add, with 21 client roles on it, and adds all of them to `admin`. Counting the composite on a fresh server as realms were created:

| Realms on the server | Roles inside the master `admin` composite |
|---|---|
| master + 1 | 43 |
| master + 2 | 64 |
| master + 3 | 85 |
| master + 4 | 106 |

So the composite is `1 + 21 × realms` — the `create-realm` realm role plus 21 per realm. At 100 realms it is over 2,000 role mappings behind one checkbox on one user. There is no "admin of everything except production" in that model, and nothing in the master realm's own defaults makes the account harder to take over than a user account in a test realm.

The second global role, `create-realm`, is smaller but not small: whoever holds it gets full access to any realm they create.

## Three places an admin account can live

This is the decision the rest of the post depends on, so it is worth seeing the privileges rather than reading about them. Three accounts, on one server with a `prod` realm:

- **alice** — in `master`, with the realm role `admin`.
- **bob** — in `master`, with four client roles from the `prod-realm` client (`view-users`, `manage-users`, `query-users`, `query-groups`) and nothing else.
- **carol** — in `prod`, with `realm-admin` from that realm's `realm-management` client.

Each got a token through `admin-cli` in their own realm, and then called the Admin REST API:

| Request | alice (master `admin`) | bob (master, `prod-realm` user roles) | carol (`prod`, `realm-admin`) |
|---|---|---|---|
| `GET /admin/realms` | `200`, lists `master` and `prod` | `200`, lists `prod` only | `200`, lists `prod` only |
| `GET /admin/realms/prod/users` | `200` | `200` | `200` |
| `GET /admin/realms/prod/clients` | `200` | `403` | `200` |
| `GET /admin/realms/master/users` | `200` | `403` | `403` |

Three useful facts fall out of that table. A master account scoped with `<realm>-realm` client roles is already a long way from a superuser: bob cannot see the master realm and cannot touch clients in prod. A realm administrator who lives in the realm itself is further still: carol has full control of prod and `403` on master, and she never authenticates against the master realm at all. And `GET /admin/realms` filters by what the caller may see, which makes it the quickest check that a scoping change did what you meant.

Carol signs in at her realm's own console, `/admin/prod/console/`, which Keycloak serves for every realm. Nothing else needs to change for it to work; the `security-admin-console` client in each realm already carries `/admin/{realm}/console/*` as its redirect URI.

### Moving administrators out of master

For each realm that currently has a master-realm admin:

1. Create the account **in the realm**, with a password, and assign `realm-admin` from that realm's `realm-management` client. If you want something narrower than full realm control, assign the individual roles (`view-users`, `manage-clients`, and so on) instead; `realm-admin` is the composite of all of them.
2. Sign in as that account at `/admin/{realm}/console/` and do the work you actually do. Test it before, not after, you remove anything.
3. Remove the matching role mappings in master, then the master account.

One snag worth knowing when you script step 1: a user created through the Admin API with only a username and a password cannot log in. The token endpoint answers

```json
{"error":"invalid_grant","error_description":"Account is not fully set up"}
```

because the realm's user profile requires an email, a first name and a last name, and the missing fields become a `VERIFY_PROFILE` required action. Set those three fields when you create the account and it goes away.

For automation that holds admin rights, do not create a user at all. [Service accounts](/docs/api/service-accounts) are the better instrument, and there is one non-obvious step to them on 26.8.2 — see the last section.

## Should you disable the master realm?

Upstream offers it: the [master realm](https://www.keycloak.org/docs/latest/server_admin/index.html#the-master-realm) section points at Dedicated Realm Admin Consoles "if you want to disable the master realm and define administrator accounts within any new realm you create". It works, and it is a bigger door than it looks.

Disabled through the Admin API, the realm stops authenticating immediately:

```console
$ curl -X PUT .../admin/realms/master -d '{"realm":"master","enabled":false}'
204

$ curl -X POST .../realms/master/protocol/openid-connect/token \
    -d client_id=admin-cli -d grant_type=password -d username=admin -d password=admin
{"error":"access_denied","error_description":"Realm not enabled"}
```

Everything else keeps running. The `prod` realm serves logins normally, carol still gets `200` from the Admin API, and `/admin/prod/console/` still loads. That is the intended outcome.

Here is the part the docs do not mention. **There is no supported way back in.** Carol, a full realm administrator in prod, gets `403` trying to re-enable master, because managing the master realm is a master-realm privilege. The documented recovery command for lost admin access creates the account and then cannot use it:

```console
$ kc.sh bootstrap-admin user --username recovery --password:env PW --no-prompt
KC-SERVICES0077: Created temporary admin user with username recovery

$ curl -X POST .../realms/master/protocol/openid-connect/token -d username=recovery ...
{"error":"access_denied","error_description":"Realm not enabled"}
```

On a server backed by PostgreSQL, what fixed it was one row and a restart:

```sql
UPDATE realm SET enabled = true WHERE name = 'master';
```

The update alone was not enough. The realm is cached, and logins kept returning `403` until the server was restarted, after which the original admin signed in normally. On a cluster that means a rolling restart to recover from a checkbox.

So: disabling master is a reasonable end state for a server whose realms each have their own tested administrators, and a very bad surprise on one that does not. Restricting the network path to master gets you most of the same reduction in exposure and is reversible. If you do disable it, write down the SQL first.

## Restrict the paths, not just `/admin`

Upstream's advice is one sentence, in [Admin endpoints and Admin Console](https://www.keycloak.org/docs/latest/server_admin/index.html#admin-endpoints-and-admin-console): "Do not expose administrative endpoints externally if external access is not necessary."

The trap is that an allowlist on `/admin` does not do that. The console SPA and the Admin REST API live under `/admin`, but the **login** that produces an admin token happens under `/realms/master/`, and an attacker guessing passwords never needs to touch `/admin` at all. Both prefixes have to be in the rule, the measurement that shows why is in [do you need a WAF in front of Keycloak](/blog/waf-keycloak), and `hostname-admin` is not a substitute for either: it changes the URLs Keycloak generates and does not refuse requests.

Two things break when you write that rule, and it is cheaper to know now: CI and Terraform runs that fetch an admin token from outside the allowlisted networks, and any realm-scoped administrator whose account still lives in master. Move the administrators first, then restrict, then fix the automation with a service account.

On a Phase Two cluster this is self-service rather than a proxy change: [IP restrictions](/docs/self-service/restrictions) on admin paths are available on Premium and Enterprise, and the master realm is not customer-accessible in the first place.

## Make the remaining master accounts expensive

### A second factor, including for the accounts that already exist

Enabling **Configure OTP** as a default required action in master covers new users only. Measured on 26.8.2, immediately after setting it:

| Account | Created | Password grant through `admin-cli` |
|---|---|---|
| `erin` | after the change | `400` `invalid_grant`: "Account is not fully set up" |
| `alice` | before the change | `200`, access token issued |

Existing admins keep signing in with a password alone until you add the required action to each of them. This one-liner lists every master account and what it has:

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
  "$KC/admin/realms/master/users?briefRepresentation=false&max=1000" \
  | jq -r '.[] | "\(.username) totp=\(.totp) required=\(.requiredActions)"'
```

```console
admin      totp=false required=[]
alice      totp=false required=["CONFIGURE_TOTP"]
bob        totp=false required=[]
```

Any row with `totp=false` and an empty `required` list is an administrator with a password and nothing else. Note that the password grant on `admin-cli` skips WebAuthn and passkeys entirely, so a passkey on an admin account is not a control until that grant is gone: [which Keycloak clients should be enabled when you go live](/blog/keycloak-disable-admin-cli-account-clients) covers removing it, and [TOTP and MFA in Keycloak](/tutorials/authentication/totp-mfa) covers enrolment.

### Brute force detection, and the lockout it hands an attacker

Turn it on in master. Then plan for what it does, because upstream is candid about the cost in [Downside of Keycloak brute force detection](https://www.keycloak.org/docs/latest/server_admin/index.html#downside-of-keycloak-brute-force-detection): "the server becomes vulnerable to denial of service attacks".

With detection on and **Max Login Failures** set to 3 for the demonstration, three wrong guesses against an administrator's username through the token endpoint were enough. The default is 30, which is a few seconds of scripted requests, so the difference is one of patience rather than protection:

```console
attempt 1: 400 {"error":"invalid_grant","error_description":"Invalid user credentials"}
attempt 2: 400 {"error":"invalid_grant","error_description":"Invalid user credentials"}
attempt 3: 400 {"error":"invalid_grant","error_description":"Invalid user credentials"}

# now the correct password
400 {"error":"invalid_grant","error_description":"Invalid user credentials"}
```

The correct password returns the same error as a wrong one, by design, so the first symptom is an administrator who is certain their password works. The lock is visible through the API:

```console
GET /admin/realms/master/attack-detection/brute-force/users/{id}
{"numFailures":2,"numTemporaryLockouts":0,"disabled":true,"lastIPFailure":"172.17.0.1", ...}
```

and clearing it needs another administrator:

```bash
# one user
curl -X DELETE -H "Authorization: Bearer $OTHER_ADMIN" \
  "$KC/admin/realms/master/attack-detection/brute-force/users/$USER_ID"
# everyone in the realm
curl -X DELETE -H "Authorization: Bearer $OTHER_ADMIN" \
  "$KC/admin/realms/master/attack-detection/brute-force/users"
```

That is the whole argument for a second master admin account. In the run above, `admin` was locked out and a second superuser cleared the realm-wide lock, after which `admin` signed in again. With one administrator and permanent lockout configured, the same handful of requests costs you a `kc.sh bootstrap-admin` run, or a database edit. Keep at least two, give the break-glass one a username that is not `admin`, and restrict the path so the guesses cannot arrive in the first place.

### Delete the bootstrap admin

The account created by `KC_BOOTSTRAP_ADMIN_USERNAME` is tagged, and Keycloak says so at startup: `KC-SERVICES0077: Created temporary admin user with username admin`. The tag is a user attribute, so finding the ones nobody cleaned up is a query:

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
  "$KC/admin/realms/master/users?q=is_temporary_admin:true" | jq -r '.[].username'
```

Replace it with named accounts. A shared `admin` login makes the admin event log useless, which matters more once the next section is on.

### Admin events, in every realm

Admin events are written to the realm that was **changed**, not to the realm the administrator lives in. Enabling them in master and nowhere else records master's own configuration changes and nothing about what your superusers do elsewhere. With admin events on in master and off in prod, a master admin creating a user in prod produced no record in either realm.

With them on in prod, the same action lands in prod and names the acting realm:

```json
{
  "realmId": "<prod>",
  "authDetails": { "realmId": "<master>", "userId": "<alice>", "ipAddress": "172.17.0.1" },
  "operationType": "CREATE",
  "resourceType": "USER",
  "resourcePath": "users/366a8695-..."
}
```

`authDetails.realmId` pointing at master is the signal to alert on: it is a cross-realm administrative action. Turn on admin events, with details, in every realm, set a retention longer than the time it would take you to notice a problem, and ship them somewhere. [Detecting attacks](/docs/security/detecting-attacks) covers the export and the queries worth running.

## Automation: a scoped service account, and the step that is easy to miss

Once master admins are gone and the paths are restricted, the thing still holding an admin password is usually a pipeline. Replace it with a confidential client in the realm it manages, with a service account that holds only the `realm-management` roles it needs.

On 26.8.2 a client built that way still gets rejected:

```console
POST /realms/prod/protocol/openid-connect/token
     client_id=automation&client_secret=...&grant_type=client_credentials   200

GET /admin/realms/prod/users     401 {"error":"HTTP 401 Unauthorized"}
```

The token is valid and carries the right roles. What it is missing is the `kc-admin-api` client scope, which is what puts the Admin API in the token's audience. `admin-cli` and `security-admin-console` carry it by default; a client you create does not. Add it as a default client scope and the result is exactly the least privilege you configured:

| Request | Before `kc-admin-api` | After |
|---|---|---|
| `GET /admin/realms/prod/users` | `401` | `200` |
| `GET /admin/realms/prod/clients` | `401` | `403` |
| `GET /admin/realms/master/users` | `401` | `403` |

The `401` is worth recognising, because it looks like a credential problem and is not. Nothing else needs changing; in particular the deprecated "Use refresh tokens for client credentials grant" switch is not required.

For narrower delegation than the `realm-management` roles allow, 26.8.2 ships fine-grained admin permissions v2 as a default feature, off per realm until you enable **Admin Permissions** in realm settings. It is policy-based rather than role-based, and it does not constrain superusers: upstream notes that server and realm administrators "are not affected by the permissions you define". It narrows delegated administrators, not the people in master.

## The short list

| Check | Where |
|---|---|
| Who holds `admin` and `create-realm` in master | `GET /admin/realms/master/roles/{admin,create-realm}/users` |
| Who holds `<realm>-realm` client roles in master | `GET /admin/realms/master/clients/{id}/roles/{role}/users` |
| Each realm has its own tested administrator | Sign in at `/admin/{realm}/console/` |
| Temporary bootstrap admins removed | `GET /admin/realms/master/users?q=is_temporary_admin:true` |
| Every master account has a second factor | `totp` and `requiredActions` per user |
| At least two master admins, one break-glass | Manual |
| Brute force detection on, with an unlock runbook | Realm Settings, Security Defenses |
| `/admin` **and** `/realms/master/` restricted by network | Proxy, WAF or [IP restrictions](/docs/self-service/restrictions) |
| Admin events on, with details, in **every** realm | Realm Settings, Sessions and Events |
| No pipeline holding an admin password | Service account plus `kc-admin-api` |

The rest of the server-level work — hostname, proxy headers, TLS, probes — is in the [Keycloak production readiness checklist](/blog/keycloak-production-checklist), and the full map of attacks against a public realm, with what Keycloak covers by default, is in [securing Keycloak in production](/docs/security/). For the admin console specifically, [brute force detection](/docs/security/brute-force-detection) and the [admin CLI tutorial](/tutorials/getting-started/admin-cli) are the two pages to read next.

If you would rather not own this list, [managed Keycloak](/hosting/dedicated-clusters/) from Phase Two runs on clusters where the master realm is not customer-accessible and admin paths can be restricted from the dashboard, under a [SOC 2 Type II](/blog/soc-2-type-II-compliance) and [ISO 27001](/blog/iso-27001-certification) certified operation. If you want the list checked against your own deployment first, that is what a [Keycloak security audit](/support/keycloak-security-audit) is for.

---
slug: keycloak-user-migration-rest-bridge
title: "Keycloak user migration: what the REST bridge drops"
date: 2026-12-22
authors: [jpatzer]
tags: [keycloak, migration, users, extensions]
description: "Running the Keycloak user migration REST provider on 26.8.4: the two HTTP calls a migrating login makes, and the attributes, roles and users it drops."
keywords:
  - keycloak user migration using a rest client
  - keycloak user migration configuration
  - keycloak-rest-provider
  - user not found in external repository
  - keycloak user storage provider rest
  - keycloak migrate users without password hashes
---

Keycloak user migration with the REST provider costs your legacy system exactly **two HTTP
requests per user, once**: a `GET` that returns the user's profile, and a `POST` that answers
whether the typed password is correct. Keycloak then creates the user, hashes the password
with Argon2id, and never calls you about that user again. The contract is small enough to
implement in an afternoon.

What takes longer is everything the contract does not cover. We deployed
`keycloak-rest-provider` 6.4.0 onto Keycloak 26.8.4, pointed it at a throwaway legacy service
that logs every request, and migrated users through it until things broke. Four kinds of data
arrived at Keycloak and were thrown away before anyone could notice, one realm setting turned
a zero-reset migration into a reset for an unknowable subset of users, and one admin API call
deleted every user the migration had produced.

<!-- truncate -->

## What one migrating login actually does

The whole sequence, measured. A user who exists only in the legacy system types their username
and password:

| # | Who calls | Request | On success |
|---|---|---|---|
| 1 | Keycloak → your bridge | `GET /legacy/{username}` | `200` + the user's profile as JSON |
| 2 | Keycloak → your bridge | `POST /legacy/{username}` with `{"password":"..."}` | `200` |
| 3 | Keycloak → itself | create the user, store an Argon2id hash | user logged in |

From the bridge's access log, for one successful migration:

```text
08:50:10 GET /legacy/margaret -> 200
08:50:10 POST /legacy/margaret -> 200
```

Every login after that produces **zero** bridge requests. The user is a local Keycloak user
with a local credential:

```json
{"hashIterations":5,"algorithm":"argon2",
 "additionalParameters":{"hashLength":["32"],"memory":["7168"],
                         "type":["id"],"version":["1.3"],"parallelism":["1"]}}
```

Two details in that sequence are worth fixing in your head before you build anything.

**The `POST` is keyed on the resolved username, not on what the user typed.** If someone signs
in with their email address and your bridge answers the `GET` with `"username": "margaret"`,
the credential check goes to `POST /legacy/margaret`. A legacy store that only answers on email
returns 404 there, and the login fails with a correct password. The identifier is
percent-encoded, so `margaret@example.com` arrives as `margaret%40example.com` and has to be
decoded before you look anything up.

**Your legacy system's latency lands on the login path twice, serially.** On a bridge with no
artificial delay, a migrating login took 53–58 ms against 40–48 ms for an already-migrated one.
Add 150 ms per call to the bridge and the migrating login goes to 420 ms while the local login
stays at 52 ms. That is the shape of the cost: not the plugin, but your old system's p99,
doubled, in front of a login form.

## Why did the user's attributes not arrive?

They arrived. Keycloak dropped them.

Our legacy service returns `"attributes": {"employee_id": ["AG-1969"]}`, the provider calls
`setAttribute` for each one, and the created user has no attributes at all:

```console
$ kcadm.sh get users -r migration
attributes    : None
```

Since Keycloak 24, the declarative user profile governs which attributes may exist, and the
**Unmanaged Attributes** policy is `Disabled` by default. Every legacy attribute that is not
declared in the user profile is discarded on write, silently, with nothing in the log. The
provider is behaving correctly; the realm is refusing the data.

The fix is one of two things, and the first is better:

- **Declare each legacy attribute** in **Realm settings → User profile**. You get validation
  and permissions, and you find out at design time which attributes you are actually carrying
  across.
- **Set the unmanaged attributes policy** to `Admin can edit` if you genuinely do not know the
  attribute set yet. Keycloak's own guidance is to avoid `Enabled`, because it lets a
  self-registering user invent attribute names.

```bash
kcadm.sh update users/profile -r migration -s 'unmanagedAttributePolicy=ADMIN_EDIT'
```

After that, the same login produces `attributes: {'employee_id': ['AG-1969']}`.

This is the single most expensive thing to discover late. Attributes are what your applications
authorize on, and a migration that drops them produces users who can log in and then cannot do
anything, one at a time, for weeks.

## Why did the roles and groups not arrive either?

Because we created the provider through the admin API instead of clicking through the console,
and two switches read their default backwards when the key is absent.

`MIGRATE_UNMAPPED_ROLES` and `MIGRATE_UNMAPPED_GROUPS` are declared with a default of `true`,
which is what the console writes when you save the form. The code that reads them parses the
stored string, and an absent key parses as `false`. Create the component with `kcadm`,
Terraform, or any other API client that only sets the keys you name, and the config has no such
key, so every role and group that is not in an explicit conversion map is thrown away:

```console
realm roles   : [{"name":"default-roles-migration"}]
groups        : []
```

The legacy user's `flight-software` role was not merely unassigned. It was never created in the
realm. Set both keys explicitly and the same login gives:

```console
realm roles   : [{"name":"default-roles-migration"},{"name":"flight-software"}]
```

`SEVER_FEDERATION_LINK` in the same file treats an absent key as `true`, so this is an
inconsistency rather than a design. Either way, **name every switch you care about when you
create the component through the API**, and read the component back before you trust it.

While you are there: **`groups` in the legacy payload takes bare names, not paths.** We sent
`"groups": ["/apollo"]` out of habit and the provider created a top-level group literally named
`/apollo`, sitting at path `//apollo`. Nothing warns you.

One more `kcadm` trap, since it hides the one above: `update components/<id>` merges config
keys rather than replacing them. A flag you set during a test stays set afterwards, and a
provider you believe is at its defaults is not.

## How does a realm password policy break "no password resets"?

This is the one that undoes the reason you chose this approach, and it is worth testing against
your real policy before you commit.

When the legacy password is correct, the provider checks it against the realm's password policy
before storing it. If the password fails the policy, the provider migrates the user anyway and
adds the `UPDATE_PASSWORD` required action instead:

```text
INFO [CredentialValidationService] Could not use legacy password for user grace
     due to password policy. Adding UPDATE_PASSWORD action.
```

With `length(12)` on the realm and a seven-character legacy password, a browser login migrates
the user and lands them on Keycloak's **Update password** screen. That is a password reset, for
exactly the users whose passwords are weakest, and you cannot predict who they are because you
cannot read your own hashes.

The direct grant is worse. The same user against a `directAccessGrants` client gets:

```json
{"error":"invalid_grant","error_description":"Account is not fully set up"}
```

and **is not persisted at all**. Three consecutive attempts produced three `400`s, six requests
to the legacy system, and zero users in the realm. A machine-to-machine client doing password
grants against a migrating realm will loop on this user forever.

So decide deliberately:

| If you want | Do this | Cost |
|---|---|---|
| Genuinely zero resets | Run the migration with **no realm password policy**, apply the policy after the provider is retired | Weak legacy passwords get carried into Keycloak for the length of the migration |
| Policy enforced from day one | Keep the policy, accept that a subset of users sets a new password on first login | You will not know the size of that subset until it happens |
| Policy, but no surprises | Run a dry pass: migrate into a scratch realm with the policy on, count the `UPDATE_PASSWORD` log lines | Needs a non-production copy of the bridge |

Nothing here is a defect. It is the honest answer to "no password resets", and it has an
asterisk.

## What happens when the legacy system is down?

Two different things, depending on which call fails, and the difference matters more than it
looks.

**A failed `GET` is indistinguishable from a user who does not exist.** The provider catches the
exception and returns an empty result:

```text
ERROR [RestUserService] Legacy user lookup failed for provider 'legacy-bridge'
      (http://host.docker.internal:9000/legacy): NoHttpResponseException:
      failed to respond - treating user as not found
WARN  [UserMigrationService] User not found in external repository: grace
```

The user sees `invalid_grant` / "Invalid user credentials". Not "try again later" — the same
message a typo produces. Every unmigrated user is locked out for the duration, each one
believing they have forgotten their password, and some of them will reset it.

**A failed `POST` aborts the login loudly.** The same outage during credential validation gives
a `500` and a stack trace:

```text
ERROR [RestUserService] Legacy password validation failed for provider 'legacy-bridge'
      (...): NoHttpResponseException: failed to respond - aborting password validation
```

That asymmetry is deliberate and correct: treating an unreachable legacy system as "wrong
password" would let Keycloak fall through to a stale local credential. But it means **you
cannot see a lookup outage from Keycloak's responses**. Alert on your bridge's own error rate
and on `User not found in external repository`, which is the only line that distinguishes the
two cases.

Both of those log lines are new in 6.4.0. Earlier releases logged the exception but not the
consequence, so you got a stack trace and had to know the code to learn that a failed lookup is
reported as a missing user.

## Is there a timeout? Not until you set one

There is no default. We put a 20-second delay in front of the bridge and timed a login:

```console
$ time ./login.sh grace
200
real    0m40s
```

Forty seconds, two calls at twenty, both completed, Keycloak holding a worker thread the whole
time. A legacy system that is slow rather than down will exhaust the thread pool before anyone
decides it is broken.

**The timeout settings are themselves new in 6.4.0.** On 6.3.0 and earlier there is no way to
set one, which is a reason to upgrade before you start. Set both when you create the
provider:

```bash
kcadm.sh update components/$CID -r migration \
  -s 'config.HTTP_CONNECT_TIMEOUT=["2000"]' \
  -s 'config.HTTP_READ_TIMEOUT=["3000"]'
```

The same 20-second bridge then fails in 3 seconds with
`SocketTimeoutException: Read timed out - treating user as not found`. You have traded a
40-second hang for a 3-second wrong answer, which is the right trade for the server and still a
bad experience for the user. There is no setting that makes a slow legacy system acceptable;
there is only a setting that stops it taking Keycloak with it.

## Should the federation link survive the migration?

This is the decision that determines whether your migration can ever finish.

Severing has been the provider's behaviour for a long time; what 6.2.0 added was the switch to
turn it off. `SEVER_FEDERATION_LINK` defaults to **on**. On the first successful login the provider logs
`Severing federation link for margaret` and the user becomes an ordinary local Keycloak user.
Measured across both settings:

| | Sever on (default) | Sever off |
|---|---|---|
| Bridge calls, first login | 2 | 3 (lookup, refresh, validate) |
| Bridge calls, every later login | **0** | **2, forever** |
| "Refresh user attributes on login" | Silently does nothing | Works |
| Disable the provider | Migrated users log in normally | Migrated users get `invalid_grant` |
| **Delete the provider** | Migrated users log in normally | **Every migrated user is deleted** |

That last row is not a typo. With the link retained, deleting the component took both migrated
users with it:

```console
### users before deleting the provider
[{"username":"katherine@example.com"},{"username":"margaret"}]
provider deleted
### users after deleting the provider
[]
```

That is standard Keycloak behaviour for any user storage provider, and it is why the usual
advice is to unlink users before you retire the provider. The useful corollary is the one
nobody states: **on 6.x defaults you do not have to**, because the link was severed at each
user's first login and there is nothing left to unlink. Turn severing off and that safety is
gone, along with the ability to switch the old system off.

Turn it off only if you specifically need attribute, role or group changes in the legacy system
to keep flowing into Keycloak — and then recognise that you have not built a migration, you have
built permanent federation with your old system in the login path.

## The half-migrated user

One more failure state, because it looks like data corruption and is not.

A user whose `GET` succeeds and whose `POST` fails is created in Keycloak with **no credential
at all**:

```console
{'username': 'margaret', 'email': 'margaret@example.com', 'enabled': True,
 'federationLink': 'c5d068ae-...', 'requiredActions': []}
credentials: []
```

We produced this with a legacy store that answered on email but not on username, which is the
realistic version: the lookup resolves, the credential check goes to the wrong key, and the
login fails with a correct password. The user now exists, has no password, and the federation
link is intact.

Intact is the good news. Fix the bridge and the next attempt re-resolves through the provider
and completes normally. Nothing needs to be deleted by hand. But if you had turned severing off
and then deleted the provider to "clean up", these are the users you would lose, and they are
the ones your migration was already failing.

## The configuration to start from

Everything above, as the component you should actually create:

```bash
kcadm.sh create components -r migration \
  -s name=legacy-bridge \
  -s providerId='User migration using a REST client' \
  -s providerType=org.keycloak.storage.UserStorageProvider \
  -s 'config.URI=["https://legacy.internal/legacy"]' \
  -s 'config.MIGRATE_UNMAPPED_ROLES=["true"]' \
  -s 'config.MIGRATE_UNMAPPED_GROUPS=["true"]' \
  -s 'config.HTTP_CONNECT_TIMEOUT=["2000"]' \
  -s 'config.HTTP_READ_TIMEOUT=["3000"]' \
  -s 'config.API_TOKEN_ENABLED=["true"]' \
  -s 'config.API_TOKEN=["<bearer token>"]'
```

Plus, outside the component: declare your legacy attributes in the realm's user profile, decide
about the password policy before the first user logs in, and secure the endpoints. The `POST`
answers "is this the password?", which makes it as sensitive as the login page itself.

## When not to use this

- **Your legacy system cannot validate a password from a server.** Some hosted identity
  providers only check passwords on their own login page, or document their password grant as
  unsupported for server-to-server use. Broker them as an identity provider instead, which is
  the road the [Azure AD B2C migration](/blog/migrate-azure-ad-b2c-users-to-keycloak/) post
  takes and explains.
- **You can export hashes Keycloak verifies** (PBKDF2, Argon2). Import them and skip the bridge
  entirely. [Keycloak slow migration vs fast migration](/blog/keycloak-slow-user-migration/)
  covers that choice and how to combine the two approaches so the slow one has a finish line.
- **You need Keycloak to stay a view onto an external store.** That is federation, not
  migration, and it is a different provider: see
  [Keycloak User Storage SPI: read-only lookup](/tutorials/extending/user-storage-readonly/) for
  what writing your own costs.
- **Most of your users arrive via social or enterprise SSO.** They have no password to carry.
  Configure the same [Keycloak identity provider](/docs/keycloak/idp/) and import profiles.

## Verified against

Keycloak **26.8.4** (`quay.io/keycloak/keycloak:26.8.4`, `start-dev`) and
`keycloak-rest-provider` **6.4.0**, against a purpose-built legacy service, on 2026-12-21. The
full endpoint contract is in the [User Migration API](/docs/user-migration/api) docs, and the
switches are listed in the
[upstream README](https://github.com/daniel-frak/keycloak-user-migration). Behaviour that
depends on Keycloak's own defaults — the unmanaged attribute policy, the password policy, what
deleting a storage provider does — is worth re-checking on your version rather than taking from
here.

Our [user migration](/docs/user-migration/) extension ships on every
[managed Keycloak](/hosting/dedicated-clusters/) cluster, so the only thing left to build is
the two endpoints. If you would rather have someone who has made these mistakes already look at
your cutover plan, [talk to us about a migration](/support/migrate-to-keycloak/).

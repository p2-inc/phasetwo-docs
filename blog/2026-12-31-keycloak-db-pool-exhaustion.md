---
title: "Keycloak database connection pool exhaustion"
slug: keycloak-db-pool-exhaustion
date: 2026-12-31
authors: [jpatzer]
tags: [keycloak, troubleshooting, database, performance, ops]
description: "Keycloak database connection pool exhaustion: the two error strings, what each means, and the pool arithmetic that prevents them. Measured on Keycloak 26.8.4."
keywords:
  - keycloak db connection pool exhaustion
  - keycloak sorry acquisition timeout
  - keycloak too many clients already
  - keycloak db-pool-max-size
  - keycloak unable to acquire jdbc connection
---

import TroubleshootingCallout from "@site/src/components/TroubleshootingCallout";

Keycloak **database connection pool exhaustion** produces one of two unrelated errors, and the fix depends on which. `Sorry, acquisition timeout!` means Keycloak's own pool ran dry: every connection it holds was busy, and a request waited past the acquisition timeout. `FATAL: sorry, too many clients already` means the opposite — Keycloak asked the database for more connections than the database allows, and the database refused. The first is a holding problem, usually a blocked transaction. The second is arithmetic: Keycloak's default `db-pool-max-size` is **100 per node**, PostgreSQL's default `max_connections` is **100 in total**, and three nodes on defaults ask for 300.

Every error string, timing and connection count below was copied from a terminal on 2026-12-28, running `quay.io/keycloak/keycloak:26.8.4` against PostgreSQL 17.12, unless another version is named.

<!-- truncate -->

## Which error did you get?

| Where it appears | Text | What it means |
|---|---|---|
| Keycloak log, `ERROR` | `org.hibernate.exception.GenericJDBCException: Unable to acquire JDBC Connection [Sorry, acquisition timeout!]` | Pool ran dry; this request gave up waiting |
| Keycloak log, `ERROR` | `org.keycloak.models.ModelException: Database operation failed` … `Caused by: java.sql.SQLException: Sorry, acquisition timeout!` | Same cause, different call path |
| Keycloak log, `WARN` | `io.agroal.pool … Failed to create fill connection: FATAL: sorry, too many clients already` | The database is full. **Keycloak stays up and logs this at WARN** |
| Any other client | `FATAL: remaining connection slots are reserved for roles with the SUPERUSER attribute` | The database is full, and your role is not a superuser |
| Keycloak startup, `ERROR` | `Failed to start server` … `Sorry, acquisition timeout!` | The pool is too small to boot. `db-pool-max-size=1` does not start |
| Client | HTTP 500, `{"error":"unknown_error","error_description":"For more on this error consult the server log."}` | What a user sees for any of the above |

Read the log before changing a number. The two `FATAL` rows are the database talking, and raising `db-pool-max-size` makes them worse.

<TroubleshootingCallout variant="config" error="db-pool-exhaustion" />

## What actually takes a connection?

Most of the advice on this topic assumes every request costs a connection. It does not. Measured with `agroal_acquire_count_total` from Keycloak's own metrics endpoint, over 20 to 100 sequential requests of each kind:

| Request | Pool acquisitions |
|---|---|
| Password grant (login) | **2.00** |
| Refresh token grant | **0.02** |
| Client credentials grant | 1.00 |
| Logout | 1.00 |
| Token introspection | 1.00 |
| Admin REST user search, 100 results | 1.00 |
| Discovery document, JWKS | **0.00** |

A login is two transactions. With PostgreSQL statement logging on, ten logins produced twenty `BEGIN`/`COMMIT` pairs, inserting one row into `OFFLINE_USER_SESSION` and one into `OFFLINE_CLIENT_SESSION` — Keycloak 26 keeps user sessions in the database. The count was 2.00 whether the user had logged in before or never, so a cold user cache changes which queries run, not how many connections it takes.

The refresh figure is the surprising one, and it is not a rounding error: 100 refreshes took **two** acquisitions. Refreshes are served from the embedded session cache, and the `lastSessionRefresh` write-back is batched — Keycloak flushes it when 100 sessions have accumulated or every 60 seconds, whichever comes first. So a workload dominated by refreshes, which is most of them, puts far less pressure on the pool than its request rate suggests. [Our sizing guide](/blog/keycloak-sizing-guide) works through the same request mix for CPU and IOPS.

Anything you add to a login is added inside that transaction. A custom authenticator or event listener that makes an HTTP call holds a connection for the length of the call. That is also why [moving event storage out of the database](/blog/scaling-keycloak-event-storage) takes load off the pool and not just off disk.

## Cause 1: the pool is bigger than the database allows

This is the common one, and it hides well. Start one node with `db-pool-initial-size`, `db-pool-min-size` and `db-pool-max-size` all set to 60, against a database with `max_connections=30`:

```
WARN [io.agroal.pool] (agroal-11) Datasource '<default>':
  Failed to create fill connection: FATAL: sorry, too many clients already
```

Thirty of those lines, at `WARN`. And then:

```bash
$ curl -s http://localhost:9000/health/ready
{"status": "UP", "checks": [
  {"name": "Keycloak database connections async health check", "status": "UP"}, … ]}

$ curl -o /dev/null -w "%{http_code}\n" -X POST …/token -d grant_type=password …
200
```

Keycloak is healthy, logins work, and the database connection health check says `UP` — while Keycloak holds **every connection the database has**. The next thing that tries to connect is what breaks: a second node, a migration, a backup, your `psql`. A non-superuser role gets a different message, `remaining connection slots are reserved for roles with the SUPERUSER attribute`, because PostgreSQL keeps `superuser_reserved_connections` (default 3) back. On a default `max_connections=100`, a normal Keycloak role can open **97**.

The arithmetic to do before touching anything:

```text
nodes × db-pool-max-size  +  everything else that connects
       ≤  max_connections − superuser_reserved_connections
```

On defaults that is `3 × 100 = 300 ≤ 97`, which is false by a factor of three. Keycloak's own [reference HA deployment](https://www.keycloak.org/high-availability/multi-cluster/deploy-keycloak-kubernetes) does not use the default: it runs **3 replicas with the pool set to 30**, which is 90 — and even that leaves only seven slots for everything else on a stock PostgreSQL. Raise `max_connections`, or lower the pool, or put a connection proxy in front; do not leave both defaults in place.

## Cause 2: something is holding the connections

If the database has room and you still get `Sorry, acquisition timeout!`, connections are being held rather than refused. One blocked write is enough. With the pool at 10 and a single exclusive lock held on `OFFLINE_USER_SESSION` — the shape of a long `DELETE`, a `VACUUM FULL`, or a schema migration someone ran by hand — 20 concurrent logins produced:

- 10 requests that acquired a connection, blocked on the lock, and **returned 200 after 88 seconds**
- 10 requests that never got a connection and **returned 500 after 20 seconds**

The tell that it is a holding problem and not a sizing problem is in the log next to the timeouts, at `INFO`:

```
INFO [org.hibernate.SQL_SLOW] (executor-thread-10) Slow query took 37688 milliseconds
  [select … from OFFLINE_USER_SESSION puse1_0 where …]
```

`org.hibernate.SQL_SLOW` names the query that is holding the pool open. Grep for it first. Then ask the database what is blocking, which answers it directly:

```sql
SELECT pid, state, wait_event_type, now() - xact_start AS xact_age,
       left(query, 120) AS query
FROM pg_stat_activity
WHERE datname = 'keycloak' AND state <> 'idle'
ORDER BY xact_age DESC NULLS LAST;
```

A pool that is large enough on a good day has no slack on a bad one: every connection that is stuck is a connection the next request cannot have, so a single slow statement turns into a site-wide 500.

## Cause 3: the pool is genuinely too small — which is rarer than it looks

Worth testing before you act on it. The same 30-concurrent login load, 20 seconds, on a 2-vCPU server, with only the pool size changed:

| `db-pool-max-size` | Logins/s | p50 | p99 | Errors |
|---|---|---|---|---|
| 2 | 46.8 | 609 ms | 1,480 ms | 0 |
| 100 | 40.4 | 706 ms | 1,281 ms | 0 |

Fifty times the pool, no improvement — the difference is run-to-run noise. Password logins are bound by argon2 hashing, not by the database, and each login holds its two connections for milliseconds. Shrinking the pool to two did not produce a single error.

That cuts both ways. **Do not size the pool from `agroal_max_used_count` either.** At 10 concurrent requests it reported 10, and at 30 it reported 27, because with a large pool each in-flight request gets its own connection. It measures how many requests were in flight, not how many connections the work needed.

The floor is two. `db-pool-max-size=1` fails at startup with `Sorry, acquisition timeout!` before the server ever listens.

## How long Keycloak waits, and how to change it

The 20-second wait above is not configurable where you would look for it. There is no `db-pool-acquisition-timeout` in the [database guide](https://www.keycloak.org/server/db); Keycloak derives the value from `db-connect-timeout`, which defaults to `10s`:

```text
acquisition timeout = 2 × db-connect-timeout
    (capped at transaction-setup-timeout, floored at db-connect-timeout)
```

Measured, by holding the pool and timing the 500:

| Setting | First failure at |
|---|---|
| defaults | 20.12 s |
| `--db-connect-timeout=5s` | 10.18 s |
| `--db-pool-acquisition-timeout=3s` | 3.13 s |

That last option exists on 26.8.4 and works, but it is marked hidden in the source and is not in the documentation, so treat it as unsupported. Use `db-connect-timeout` if you want requests to fail faster — and do want that, because 20 seconds of queued requests behind a stuck pool is how one slow query becomes a thread-pool outage.

## What to watch

Turn on `--metrics-enabled=true` and scrape four gauges, all on `/metrics` on the management port:

| Metric | Read it as |
|---|---|
| `agroal_available_count` | Connections free right now. Alert at 0 |
| `agroal_awaiting_count` | Requests queued for a connection. Should be 0 |
| `agroal_blocking_time_average_milliseconds` | How long a request waits to get one |
| `agroal_active_count` | In use right now |

`agroal_awaiting_count` above zero is the early warning; `Sorry, acquisition timeout!` is what you get 20 seconds later. Pair it with `max_connections` usage on the database side — `SELECT count(*) FROM pg_stat_activity` — because the two failure modes look identical from Keycloak and completely different from the database.

Then set the three pool sizes to the same value, as Keycloak's [HA guide](https://www.keycloak.org/high-availability/multi-cluster/concepts-database-connections) recommends, so that connections are not created during a login storm: "the values for the initial, minimal and maximum database connection pool size should all be equal." Do the arithmetic above *first*. Equal sizing means each node grabs its full allocation at startup, which is exactly how a too-large pool turns a warning into an outage during a rolling restart.

For the database side of this — PostgreSQL and CockroachDB settings for the Phase Two image — see our [database docs](/docs/hosting/database/), and the [production checklist](/blog/keycloak-production-checklist) for what else to assert before go-live.

If you would rather not own `max_connections`, pool arithmetic across replicas and the 3 a.m. `pg_stat_activity` query, [managed Keycloak](/hosting/dedicated-clusters/) from Phase Two runs the database and the pool sizing as part of the cluster. Start on the Starter tier and spend the debugging time on your own application.

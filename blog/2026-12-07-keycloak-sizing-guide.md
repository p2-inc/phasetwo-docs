---
title: "Keycloak Sizing: How Much CPU, RAM and Database?"
slug: keycloak-sizing-guide
date: 2026-12-07
authors: [jpatzer]
tags: [keycloak, operations, production, hosting, performance]
description: Keycloak production sizing in requests per second, not users. CPU per login and refresh, memory per pod, database IOPS, with a worked example at 500K users.
keywords:
  - keycloak production sizing
  - keycloak sizing cpu ram
  - how many users can keycloak handle
  - keycloak memory requirements
  - keycloak database sizing
---

Keycloak production sizing depends on how many requests per second your users make, not on
how many users you have. Keycloak's own sizing guide puts it in three numbers: **1 vCPU for
every 15 password logins per second**, **1 vCPU for every 120 token refreshes or client
credentials grants per second**, and **about 1,250 MB of RAM per pod**. The database needs
**1,400 write IOPS and 0.35 to 0.7 vCPU for every 100 logins, logouts and refreshes per
second**. Registered user count does not appear in any of those formulas. A realm with two
million users who log in once a quarter is a smaller deployment than one with fifty thousand
who refresh tokens all day.

This post turns those figures into a sizing method. We show it on a real workload, the
500,000-active-user definition we publish for our own clusters, and against the pod
configuration we run in production. We also cover the two places where the arithmetic is
most often wrong: monthly averages and memory limits.

<!-- truncate -->

## How do you size Keycloak for production?

1. Count **requests per second at your busiest hour**, split into password logins, token
   refreshes and client credentials grants.
2. Divide: logins by 15, refreshes and client credentials grants by 120. The sum is the vCPU
   the cluster needs.
3. Multiply by 2.5 for spikes, startup and failover.
4. Give each pod a memory limit of about 1,360 MB and let the JVM take 70% of it as heap.
5. Size the database from the same request rate: 1,400 write IOPS and 0.35 to 0.7 vCPU per
   100 requests per second.

The rest of this post is about where each step comes from, and the ways it goes wrong.

## Why is "how many users can Keycloak handle" the wrong question?

A stored user costs a row in the database and nothing else. A user who is not logging in
uses no CPU, no heap and no database writes. What costs resources is what users do:

| Request | What Keycloak spends it on | vCPU per request/s |
|---|---|---|
| Password login | Hashing the password (argon2id by default) | 1 per 15 |
| Token refresh | Signing a new token, writing the session | 1 per 120 |
| Client credentials grant | Mostly a new TLS connection per request | 1 per 120 |

So "how many users" has to be converted into requests per second before it can be answered:

```text
logins/s    = active users × logins per user per month    ÷ 2,592,000
refreshes/s = active users × refreshes per user per month ÷ 2,592,000
```

2,592,000 is the number of seconds in a 30-day month.

## What does that look like for 500,000 active users?

We publish a definition of an active user for [our own sizing](/docs/self-service/create-a-cluster/#choosing-a-tier):
**30 logins and 1,000 token refreshes per month**. At the 500,000 active users that our
largest published tier is sized for, the arithmetic is:

| | Per month | Per second (average) | vCPU |
|---|---|---|---|
| Password logins | 15,000,000 | 5.8 | 0.39 |
| Token refreshes | 500,000,000 | 192.9 | 1.61 |
| **Total** | 515,000,000 | **198.7** | **2.0** |
| With 2.5× headroom | | | **5.0** |

Two things in that table are worth noticing.

**Refreshes cost four times as much CPU as logins**, although a single login costs eight
times as much as a single refresh. There are 33 refreshes for every login, and the ratio
wins. The cheapest CPU saving at this ratio is usually not the hashing algorithm. It is a
longer access token lifespan, which roughly halves the refreshes when you double it.

**Two vCPU is not much.** Half a million active users, on these assumptions, average out to
the CPU of a small laptop. The 2.5× headroom comes from Keycloak's guide, which says to
"leave 150% extra head-room for CPU usage to handle spikes in the load" and reports that
"performance of Keycloak dropped significantly when its Pods were throttled in our tests."

Our clusters at this size run three pods, each with a CPU **limit of 2 cores**. That is 6
vCPU available against the 5.0 the formula asks for.

## Why is the monthly average the wrong number?

The table above assumes traffic is spread evenly across every hour of the month. Almost no
real workload does that. A B2B application whose users all work business hours puts its
traffic into roughly 176 of the month's 720 hours (8 hours × 22 weekdays), so its rate in
those hours is about **4.1 times** the monthly average:

| | Even traffic | Business hours only |
|---|---|---|
| Requests/s | 199 | 812 |
| vCPU, before headroom | 2.0 | 8.2 |
| vCPU, with 2.5× headroom | 5.0 | 20.4 |

Same users, same month, and four times the cluster. **Size on your busiest hour, not on
your month.** Count token endpoint requests at the proxy or from Keycloak's HTTP metrics
during the worst hour you have, and feed that into the formula. A login storm at 09:00
Monday, or a mobile app whose clients all refresh at the same moment after a push
notification, is the number that matters.

Also check the failover case. Three pods with a 2-core limit is 6 vCPU, but during a rolling
restart or a node failure it is 4. Two pods have to absorb what three were doing, which is
the "failover tasks" Keycloak's guide is budgeting headroom for.

## Where does the CPU go during a login?

Almost all of it goes into the password hash. Keycloak 26.8.2 hashes with argon2id by
default, with these parameters from `Argon2Parameters` in the Keycloak source:

| Parameter | Default |
|---|---|
| Type | `id` |
| Memory | 7,168 KiB |
| Iterations | 5 |
| Parallelism | 1 |

Keycloak's sizing guide says login CPU "is proportional to the number of hash iterations",
so raising the iterations in your password policy moves the 15-logins-per-vCPU figure down
in direct proportion. We [read these parameters back from a stored credential](/blog/keycloak-production-checklist/)
in our production checklist, and they are recorded on each credential, so you can check
yours rather than trust a blog post.

Less well known: **Keycloak limits how many hashes run at once.** The argon2 provider holds
a semaphore sized to the JVM's available processors, so a pod never hashes more passwords
concurrently than it has cores. In a container, the JVM counts cores from the CPU limit. A
pod with a 2-core limit hashes two passwords at a time, and a burst of 200 logins queues
behind them. That is why a login storm shows up as **latency, not as memory growth**: each
hash holds about 7 MiB, but only two of them exist at once on that pod. Keycloak 26.8 also
pools that memory between hashes rather than allocating and discarding it each time.

This is also why the CPU *limit* matters more than the CPU *request* for Keycloak. The request
is what the Kubernetes scheduler reserves for the pod, and it decides placement. The limit is
what the pod can use in a burst, and it decides both throttling and how many logins run in
parallel. We run pods with a **250m request and a 2,000m limit**: a small reservation, and room
to burst to two full cores. That works because Keycloak pods on a node are rarely all busy at
the same moment. When they are, each gets CPU in proportion to its request, which is why we
watch CPU on every cluster rather than trust the limit alone.

If your users authenticate against LDAP with credential validation left to the directory,
the hashing happens on the LDAP server and these login figures overstate what Keycloak needs.
A FIPS build hashes with PBKDF2 instead of argon2, at a different cost per login, so measure
it.

## How much memory does a Keycloak pod need?

Keycloak's guide gives the base: **1,250 MB per pod, including realm caches and 10,000 cached
sessions**. Keycloak takes 70% of the container's memory limit as heap and uses about 300 MB
outside the heap. The guide's formula for the limit is:

```text
limit = (expected usage − non-heap) ÷ 0.7
      = (1250 MB − 300 MB) ÷ 0.7
      ≈ 1,360 MB
```

Here is what we run, from the Helm values for every production pod:

```yaml
resources:
  requests:
    cpu: 250m
    memory: 768Mi
  limits:
    cpu: 2000m
    memory: 1536Mi

envObj:
  JAVA_OPTS_KC_HEAP: "-XX:MaxRAMPercentage=70.0 -XX:MinRAMPercentage=70.0 -XX:InitialRAMPercentage=50.0"
```

1,536 MiB is about 1,610 MB, a little above the guide's 1,360 MB, and gives a heap of about
1,075 MiB. The heap flags are the same percentages Keycloak's container image uses by
default; we set them explicitly so that anyone raising the memory limit for one cluster
knows the heap follows it. When a cluster's metrics say it needs more, we raise the limit
for that cluster alone, and the heap grows with it.

**Never run Keycloak in a container without a memory limit.** Without one, the JVM sizes its
heap from the memory of the whole node rather than the pod. A heap sized for a 32 GB node
inside a pod you meant to give 1.5 GB is how one leaking JVM takes down every other pod on
the node. With the limit set, the worst case is that one pod is killed and restarted.

The guide adds a caution worth keeping: caches fill over time, so "do not set resources too
tight based on the stable state measured once the caches have been filled." Measure after
a few days of real traffic, not after five minutes.

Two things that used to make memory grow no longer do:

- **Sessions.** Keycloak 26 stores user sessions in the database by default, so a million
  sessions does not mean a million entries in the heap. The 10,000 cached sessions in the
  base figure is the cache, not the total.
- **Password hashing.** As above, concurrent hashes are capped at the core count.

What still grows memory is **many distinct clients at once**. Above 2,500 clients making
requests concurrently, the guide says to enlarge the `users` cache by twice the number of
concurrent clients and the `realms` cache by four times, from their default of 10,000
entries each. Those caches live in the heap, so budget for them in the limit.

## How big does the database need to be?

Keycloak's guide measured this on Aurora PostgreSQL, multi-AZ. For every 100 logins,
logouts and refreshes per second:

- **1,400 write IOPS**
- **0.35 to 0.7 vCPU**, plus about 0.3 vCPU idle

The range on CPU is latency: the guide reports median login and refresh times rising by up
to 120 ms once a 2-vCPU database reached 90% CPU. For the 500,000-user example:

| | Requests/s | Write IOPS | Database vCPU |
|---|---|---|---|
| Even traffic | 199 | 2,780 | 0.7 to 1.4 |
| Business hours only | 812 | 11,380 | 2.8 to 5.7 |

Again, user count is absent. The database is driven by the same requests as the CPU,
because every login and refresh writes session state. A large, quiet user table needs
storage, not IOPS.

Set the connection pool's initial, minimum and maximum sizes to the same value. Keycloak's
guide recommends it because "creating new database connections is expensive as it takes
time", and a pool that has to grow during a login storm is opening connections at the worst
moment.

We run our clusters on CockroachDB on a consumption-based plan, so database
capacity follows request volume rather than being an instance size we choose up front. That
suits a fleet of clusters with very different traffic. For a single self-hosted deployment, a
fixed PostgreSQL instance sized from the table above is simpler to operate and easier to
reason about; our [database docs](/docs/hosting/database/) cover both. We wrote up
[running Keycloak on CockroachDB](/blog/keycloak-on-cockroachdb/) separately.

## When don't these numbers apply?

Keycloak's guide calls its figures "a starting point" and tells you to run your own load
tests before production. They come from a test setup with password logins, refreshes and
client credentials grants, and they shift when your deployment adds work to each request:

- **Custom authenticators and event listeners** that call out to another service add their
  latency, and sometimes their CPU, to every login.
- **Synchronous event storage.** Writing every event to the database adds a write per
  request; [we moved events out of the database](/blog/scaling-keycloak-event-storage/) for
  this reason.
- **Large tokens.** Many protocol mappers and group memberships make every token larger to
  sign and send, and eventually [too large for the proxy](/blog/keycloak-431-token-too-large/).
- **Admin API traffic** from provisioning scripts or SCIM is not in the formula at all.

If any of those describe you, run [keycloak-benchmark](https://github.com/keycloak/keycloak-benchmark)
against a staging cluster with your own realm configuration, at your own busiest-hour rate.

## What should you do next?

Get your busiest hour's request count, split by grant type, and run it through the five
steps at the top. Then compare the answer with what is running. If your cluster has far more
CPU than the busiest hour needs, the request can come down while the limit stays; if it has
no memory limit, set one before anything else.

If you would rather not own the sizing, the monitoring or the 3 a.m. resize,
[managed Keycloak](/hosting/dedicated-clusters/) clusters come with all three. We watch CPU
and memory on every cluster and resize when the traffic says so.

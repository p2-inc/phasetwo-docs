---
title: "Keycloak in Docker and Docker Compose for Production"
slug: keycloak-docker-production
date: 2026-12-29
authors: [jpatzer]
tags: [keycloak, operations, production, hosting, docker]
description: Run Keycloak in Docker in production. The build step that cuts startup 15.7s to 5.0s, a healthcheck that works without curl, and the 45-second restart trap.
keywords:
  - keycloak docker
  - keycloak docker production
  - dockerfile keycloak
  - keycloak docker image
  - keycloak docker compose production
---

**To run Keycloak in Docker in production, build your own image.** Put `kc.sh build` in a
Dockerfile, copy the result into a final stage, and start the container with
`start --optimized`. On Keycloak 26.8.4 that took the time between `docker run` and the
server opening its port from **15.7 seconds down to 5.0 seconds** — same server, same
database, the only difference being whether the build step runs on every start or once when
the image is built.

Startup time is the part everyone measures. The parts that hurt later are the two the
official container guide does not cover. A hard-killed container leaves a row in Keycloak's
cluster discovery table, and the next start spends **45 extra seconds** trying to join a node
that no longer exists before declaring a split brain against itself. And the image ships no
`curl` and no `wget`, so the healthcheck copied into most Compose files has never once
returned a healthy status.

Everything below was run against `quay.io/keycloak/keycloak:26.8.4` with PostgreSQL 17, on a
2-vCPU, 8 GB Linux host, on 28 December 2026. Every number came out of a terminal.

<!-- truncate -->

## How do you run Keycloak in Docker in production?

1. Write a Dockerfile with a `builder` stage that sets your **build options** as `ENV` and
   runs `/opt/keycloak/bin/kc.sh build`.
2. Copy `/opt/keycloak/` out of the builder into a final stage based on the same image.
3. Start the container with `start --optimized`, and pass **runtime options** — database URL,
   credentials, hostname — as environment variables.
4. Give the container a memory limit. The JVM claims 70% of whatever memory it can see.
5. Add a healthcheck against the management port, 9000, written in `bash`. There is no `curl`
   in the image.

The rest of this post is what each of those costs, and what breaks when you skip one.

## What does the build step actually cost?

Keycloak has two kinds of options. **Build options** — the database vendor, the enabled
features, the health and metrics endpoints — are baked into a server image. **Runtime
options** — URLs, passwords, hostnames — are read at startup. If you run `start` with a build
option set and no pre-built image, Keycloak quietly does the build first, every single time:

```text
Updating the configuration and installing your custom providers, if any. Please wait.
```

Three runs of each, measuring from container start to the line where the server reports it is
listening:

| How it was started | Run 1 | Run 2 | Run 3 | Median |
|---|---|---|---|---|
| `start` (build option set, no pre-built image) | 15.39s | 15.66s | 15.68s | **15.66s** |
| `start --optimized` (built into the image) | 4.98s | 4.98s | 4.91s | **4.98s** |

`kc.sh build` on its own, timed separately, takes **11.0 seconds**, which is the whole of the
difference. The image grows from 750 MB to 756 MB, and the multi-stage `docker build` itself
takes 18.5 seconds with a cold cache.

### The log line is not measuring what you think

Here is the detail that makes this hard to spot. Both configurations print almost exactly the
same thing when they come up:

```text
INFO [io.quarkus] (main) Keycloak 26.8.4 on JVM (powered by Quarkus 3.40.2) started in 5.079s.
```

That 5.079s was the **non-optimized** run — the one that took 15.7 seconds. Quarkus starts its
clock after the build step has already finished, so the build is invisible to the number
Keycloak reports about itself. If you have been reading "started in 5s" off your logs and
concluding your startup is fine, time it from the outside with `docker events` or a stopwatch
before you believe it.

## What a production Dockerfile looks like

```dockerfile title="Dockerfile"
FROM quay.io/keycloak/keycloak:26.8.4 AS builder
ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
ENV KC_METRICS_ENABLED=true
RUN /opt/keycloak/bin/kc.sh build

FROM quay.io/keycloak/keycloak:26.8.4
COPY --from=builder /opt/keycloak/ /opt/keycloak/
HEALTHCHECK --interval=10s --timeout=5s --start-period=90s --retries=3 \
  CMD exec 3<>/dev/tcp/127.0.0.1/9000 && \
      printf 'GET /health/ready HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n' >&3 && \
      head -1 <&3 | grep -q '200'
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
```

Pin the patch version, not `latest` or `26`. A rolling tag moves the Keycloak version under
you on the next restart, and the restart is usually unattended.

Note what is *not* in there: no database URL, no password, no hostname. Build options are
written into the image in plain text, so a password set as a build option is a password in
every layer of every registry that image reaches.

## What happens when the build and the runtime disagree

Two failure modes, both tested, both worth recognising on sight.

**Using `--optimized` on an image that was never built.** The stock image with
`start --optimized` exits immediately:

```text
The '--optimized' flag was used for first ever server start. Please don't use this flag for
the first startup or use 'kc.sh build' to build the server first.
```

**Changing a build option at runtime.** This is the nastier one. Take an image built with
`KC_DB=postgres`, then start it with `--db=mysql` — the sort of thing that happens when
someone edits a Compose file. The container exits with **status code 2** and prints exactly
one line:

```text
The following build time options have values that differ from what is persisted - the new
values will NOT be used until another build is run: kc.db
```

No `ERROR` prefix, no stack trace, nothing that looks like a crash. In an orchestrator that
restarts failed containers, you get a crash loop whose only evidence is a sentence that reads
like a warning. When a container exits 2 with no obvious error, check whether someone changed
a build option.

## The restart that costs 45 seconds

This is the one that is genuinely specific to running Keycloak in containers, and it took a
while to pin down.

Since 26.x, a Keycloak server in production mode starts an embedded Infinispan cluster and
discovers its peers through a database table, `jgroups_ping`. A node writes a row when it
starts and deletes it on a clean shutdown. **A container that is killed rather than stopped
never deletes its row**, and the next container to start finds a peer that will never answer:

```text
WARN [org.jgroups.protocols.pbcast.GMS] JOIN(...) sent to 24f4e2ef4f3c-53237 timed out
  (after 2000 ms), on try 1
...
WARN [org.jgroups.protocols.pbcast.GMS] too many JOIN attempts (10): becoming singleton
ERROR [org.keycloak.jgroups.protocol.KEYCLOAK_JDBC_PING2] Split-brain detected for cluster
  'ISPN'. This node is in the losing partition and should not be serving requests.
```

Ten join attempts at two seconds each, then a split-brain error against its own ghost. Four
measured starts of the same optimized image against the same database:

| State of `jgroups_ping` before the start | Rows left behind | Listening | `/health/ready` | JOIN timeouts |
|---|---|---|---|---|
| Table empty | 0 | 5.2s | **8.6s** | 0 |
| After `docker stop` (SIGTERM) | 0 | 6.8s | **11.0s** | 0 |
| After `docker kill` (SIGKILL) | 1 | 5.2s | **54.4s** | 9 |
| After `docker kill`, started with `--cache=local` | 2 stale | 5.3s | **8.2s** | 0 |

Read the third row against the first. The server was listening on its port in 5.2 seconds in
both cases — the delay is entirely in becoming *ready*, and it is 45 seconds long. Behind a
load balancer that waits for readiness, that is 45 seconds of a deployment that looks hung.
`Bootstrap completed in 21.135000 seconds` is the line to grep for.

There are two fixes and you probably want both.

**Stop containers, don't kill them.** On SIGTERM Keycloak deregisters and logs
`Keycloak stopped in 1.111s`. Docker's default stop timeout is 10 seconds, which is enough
here, but a loaded server is slower — set `stop_grace_period` in Compose explicitly rather
than finding out. Note that `docker rm -f` sends SIGKILL, so the quick cleanup command you
use between test runs is the one that causes this.

**If you run exactly one Keycloak container, turn the cluster off.** `--cache=local` skips
JGroups entirely. With two stale rows sitting in the table it reached ready in 8.2 seconds and
logged nothing about joins or split brains.

Two caveats on `--cache=local`, honestly stated. It means one container, permanently — a
second one will not share state with the first, and you must not scale the service. And it is
a **runtime** option, not a build option: `kc.sh build --help-all` on 26.8.4 has no `cache`
entry at all, so it cannot be baked into the image and has to go in your `command:`.

What you do not lose is sessions. Keycloak persists user sessions to the database, and a
session created before a `--cache=local` restart still refreshed its token afterwards.

## The healthcheck, and why most of them are fake

Neither the official image nor our own ships `curl` or `wget`. The official image is Red Hat
UBI 9 with OpenJDK 21 running as uid 1000, ours is a Wolfi build running as uid 2000, and both
are deliberately thin. So the healthcheck everyone
copies — `test: ["CMD", "curl", "-f", "http://localhost:8080/health/ready"]` — fails with
"executable file not found" on every single probe. If your container has never reported
healthy and you blamed Keycloak, that is why.

It also has the wrong port in it. Health and metrics are served on the **management port,
9000**, not 8080, and only when `KC_HEALTH_ENABLED=true` was set at build time.

`bash` is in the image, so use it. The `HEALTHCHECK` in the Dockerfile above opens a TCP
socket with `/dev/tcp` and checks for a 200. Tested: the container reports `starting` and then
flips to `healthy`, and `docker inspect` shows the probe exiting 0.

Use `/health/ready`, not `/health/started` or a plain TCP check on 8080. The gap between
listening and ready was 3.4 seconds at best and 49 seconds at worst in the table above, and
every one of those seconds is a server that will accept a connection and fail the request.

## Memory: set a limit or the JVM takes the host

The Keycloak entrypoint starts the JVM with these flags, which you can read off the running
process:

```text
-XX:InitialRAMPercentage=50 -XX:MaxRAMPercentage=70 -XX:MinRAMPercentage=70
```

Percentages of *the memory the JVM can see*. With `--memory 1536m` the JVM reported an initial
heap of 768 MiB and a maximum of 1076 MiB — exactly 50% and 70%. With no limit set, the JVM
sees the host's memory, and a container on a 16 GB machine commits 8 GB of heap on startup
because nothing told it not to. On a shared host that is how you take down the other services.

Always set `mem_limit` in Compose or `--memory` on `docker run`. For how much to give it, our
[Keycloak sizing guide](/blog/keycloak-sizing-guide/) works it out from request rate rather
than user count.

## Docker Compose for production

The Compose-specific parts are `mem_limit`, `stop_grace_period`, a real healthcheck, and
`depends_on: condition: service_healthy` so Keycloak does not race the database:

```yaml title="compose.yaml"
services:
  db:
    image: postgres:17-alpine
    mem_limit: 512m
    stop_grace_period: 30s
    environment:
      POSTGRES_DB: keycloak
      POSTGRES_USER: keycloak
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set in .env}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U keycloak"]
      interval: 10s
      timeout: 5s
      retries: 10

  keycloak:
    build: .
    command: ["start", "--optimized", "--cache=local"]
    mem_limit: 1536m
    stop_grace_period: 90s
    depends_on:
      db:
        condition: service_healthy
    environment:
      KC_DB_URL: jdbc:postgresql://db:5432/keycloak
      KC_DB_USERNAME: keycloak
      KC_DB_PASSWORD: ${POSTGRES_PASSWORD:?set in .env}
      KC_BOOTSTRAP_ADMIN_USERNAME: admin
      KC_BOOTSTRAP_ADMIN_PASSWORD: ${KC_BOOTSTRAP_ADMIN_PASSWORD:?set in .env}
      KC_HOSTNAME: https://sso.example.com
      KC_HTTP_ENABLED: "true"
      KC_PROXY_HEADERS: xforwarded
    ports:
      - "127.0.0.1:8080:8080"

volumes:
  pgdata:
```

That stack came up from an empty volume in 40 seconds including the schema migration, and a
`down` followed by an `up` reached healthy in **15 seconds with zero JGroups warnings** —
because `down` stops containers rather than killing them. `/.well-known/openid-configuration`
returned `https://sso.example.com/realms/master` as the issuer, which is the check that your
hostname and proxy settings are right.

Three things to notice:

- `build: .` with `command:` carrying `--optimized`. The build belongs in the Dockerfile;
  putting build options in the Compose `command:` is what puts you back on 15.7-second starts.
- `127.0.0.1:8080:8080` publishes to the loopback interface only. Keycloak over plaintext HTTP
  should never be reachable from outside the host. TLS terminates at a proxy in front, which
  is what `KC_PROXY_HEADERS: xforwarded` is telling Keycloak about — see
  [configuring Keycloak behind a reverse proxy](/tutorials/operations/reverse-proxy/) for the
  nginx, Traefik and Caddy configs that go with it.
- Passwords come from `.env`, so `compose.yaml` itself carries no secrets and is safe to
  commit. The `:?set in .env` syntax fails the `up` outright if a variable is missing, which
  is better than starting with an empty password.

If you want a fuller file with a TLS proxy, realm import or a different database wired in, our
[Docker Compose generator](/tools/keycloak-docker-compose-generator/) builds one in the
browser.

## When you should not do this

- **Don't use `start-dev` for anything real.** It keeps its data in an H2 file inside the
  container, so `docker rm` destroys every realm you made. That is the most common version of
  [Keycloak reporting that a realm does not exist](/blog/keycloak-realm-not-found/).
- **One container is not high availability.** A single Keycloak in Compose has a restart
  window during which logins fail. `--cache=local` makes that explicitly a single-node
  deployment. If you need two nodes you need the `ispn` cache, a network where the nodes can
  actually reach each other, and a real look at the split-brain message above, because at that
  point it will mean something.
- **Building your own image means you own patching it.** Your pinned tag does not update
  itself, and upstream only publishes images for the current minor version — the gap that
  [Keycloak's unpublished security backports](/blog/keycloak-lts-backport-images/) describes.
  Put the rebuild in CI with the rest of the configuration from our
  [production readiness checklist](/blog/keycloak-production-checklist/), and see the
  [Docker image notes](/docs/hosting/docker/) for the tags and runtime defaults we publish.

The build step is twenty minutes of work and it pays back ten seconds on every restart for the
life of the deployment. The cluster-discovery trap costs nothing to avoid once you know the
word `jgroups_ping`.

If you would rather not own the image, the patching or the restart behaviour, our
[managed Keycloak](/hosting/dedicated-clusters/) clusters are dedicated single-tenant
deployments that we build, patch and restart for you. [Talk to us](/contact/) about moving an
existing deployment across.

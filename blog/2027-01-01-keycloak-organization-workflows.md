---
title: "Keycloak workflows for organizations"
slug: keycloak-organization-workflows
date: 2027-01-01
authors: [gpatil]
tags: [phase_two, keycloak, organizations, workflows, automation]
description: "Keycloak workflows can now react to organization membership and roles: onboard members, expire trial admins, remove inactive users. Built in a visual editor."
keywords:
  - keycloak workflows
  - keycloak organization workflows
  - keycloak workflow builder
  - keycloak expire role automatically
  - keycloak remove inactive users
---

Keycloak workflows can now react to, check and change organization membership and roles. We added 14 organization events, conditions and steps to our open source [Organizations extension](/extensions/organizations/), so you can give new members a default role, expire a trial admin after 14 days, or remove inactive users from every customer organization, without writing a custom extension or running a cron job against the admin API.

You can write these workflows in YAML, or build them in the new visual workflow builder in our admin theme. Both are in the Phase Two image, `quay.io/phasetwo/phasetwo-keycloak:26.8.4.1798829365`, and we used it to run every example below and take every screenshot.

<!-- truncate -->

## What was missing?

[Keycloak Workflows](https://www.keycloak.org/docs/latest/server_admin/index.html#managing_workflows) automate administrative tasks. An event or a schedule starts a workflow for a user, conditions decide whether it applies, and steps act on the user, immediately or after a delay. The feature is enabled by default in current releases.

It knew about users, groups, realm roles and clients, but nothing about our organizations. If you run a multi-tenant SaaS, that is where most of the interesting changes happen: somebody joins a customer, gets promoted to admin there, or leaves. [Issue #558](https://github.com/p2-inc/keycloak-orgs/issues/558) describes the gap, and [PR #559](https://github.com/p2-inc/keycloak-orgs/pull/559) closes it.

## What can you use in a workflow now?

| Type         | ID                                               | What it does                                                |
| ------------ | ------------------------------------------------ | ----------------------------------------------------------- |
| Event        | `ext-org-member-added`, `ext-org-member-removed` | Starts when a user joins or is removed from an organization |
| Event        | `ext-org-role-granted`, `ext-org-role-revoked`   | Starts when a user gains or loses an organization role      |
| Event filter | `ext-org-event-attribute`                        | Narrows those events to organizations with an attribute     |
| Condition    | `ext-org-is-member`, `ext-org-has-role`          | Checks current membership or role                           |
| Condition    | `ext-org-member-for`, `ext-org-role-held-for`    | Checks how long the user has had it                         |
| Step         | `ext-org-add-member`, `ext-org-remove-member`    | Changes membership                                          |
| Step         | `ext-org-grant-role`, `ext-org-revoke-role`      | Changes organization roles                                  |
| Step         | `ext-org-set-member-attribute`                   | Sets an attribute on the membership                         |

The events come from the membership change itself, not from Keycloak's admin events. That matters because identity provider mappers, invitations and auto-join all change membership without sending an admin event. However the user got there, the workflow starts.

In the builder, search for `ext-org` and you will see all of them:

![The Keycloak workflow builder with the palette filtered to ext-org, listing five triggers, four conditions and five steps for organizations](/blog/keycloak-organization-workflows/01-org-blocks.webp)

## How do you give new members a default role?

Start on `ext-org-member-added`, then add a step for each thing that should happen. This one grants `basic-user` to everyone who joins `acme`, and marks their membership so that your application knows to show the onboarding screens:

![The onboarding workflow in the builder, with the set-member-attribute step selected, its key and value in the inspector, and the matching YAML lines highlighted](/blog/keycloak-organization-workflows/02-onboard-members.webp)

The YAML pane shows exactly what is sent to Keycloak:

```yaml
name: Onboard new members of acme
on: ext-org-member-added(acme)
steps:
  - uses: ext-org-grant-role
    with:
      role: basic-user
  - uses: ext-org-set-member-attribute
    with:
      key: onboarding
      value: started
```

Neither step names an organization, so both use the one from the event. Leave out `(acme)` and the workflow runs for every organization, granting the role in whichever one the user joined. The role has to exist in that organization.

## How do you treat trial customers differently?

If you keep the customer's plan in an organization attribute, filter on it. This grants `trial-user` only in organizations where `plan` is `trial`:

```yaml
name: Welcome trial members
on: ext-org-member-added and ext-org-event-attribute(plan=trial)
steps:
  - uses: ext-org-grant-role
    with:
      role: trial-user
```

We added the same user to an enterprise organization and a trial organization, and they got the role only in the second.

The `and` is important. On its own, or after `or`, the attribute filter does not narrow anything, and starts the workflow for all four organization events. The builder can't express `and` between triggers yet, so create this one through the admin API:

```bash
curl -X POST "https://$KEYCLOAK_HOST/admin/realms/$REALM/workflows" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/yaml" \
  --data-binary @welcome-trial-members.yaml
```

Add `/auth` before `/admin` if your server uses that path.

## How do you expire a role automatically?

Use a schedule. This checks once a day, and revokes `trial-admin` from anyone who has had it for 14 days, in any organization:

![The Expire trial admins workflow in the builder: a daily schedule, a role-held-for condition and a revoke-role step](/blog/keycloak-organization-workflows/03-expire-trial-admins.webp)

```yaml
name: Expire trial admins
schedule:
  after: 1d
  batch-size: 500
if: ext-org-role-held-for(trial-admin=14d)
steps:
  - uses: ext-org-revoke-role
    with:
      organization: "*"
      role: trial-admin
      held-for: 14d
```

The duration appears twice on purpose. The condition finds users with at least one expired grant, and `held-for` protects their newer grants in other organizations. We tested this with seconds instead of days: a user who got the role in two organizations, 14 seconds apart, lost the older one first and kept the newer one until its own time was up.

You could also start on `ext-org-role-granted` and delay the revoke step, but the schedule is better. It covers roles that were granted before the workflow existed, and it handles each organization separately.

## How do you remove inactive users from customer organizations?

The organization steps work with Keycloak's own events too. Here every login starts a 90 day wait, and the next login starts it over. If the user doesn't come back, they are removed from all of their organizations. The user account stays.

![The Remove inactive users workflow in the builder with the Timeline tab open, showing the remove-member step on day 90](/blog/keycloak-organization-workflows/04-remove-inactive-users.webp)

```yaml
name: Remove inactive users from organizations
on: user-authenticated
concurrency:
  restart-in-progress: "true"
steps:
  - uses: ext-org-remove-member
    after: 90d
    with:
      organization: "*"
```

Users who have not logged in since you created the workflow are not affected, as nothing has started their 90 days. The step has to name an organization (or `*`), because by the time a delayed step runs, the original event is gone. If you leave it out, Keycloak refuses to save the workflow and says why.

## Can an organization role grant access outside the organization?

Yes, and this is the one to be careful with. Say your support team is an organization, and its `support-agent` role should also grant the realm role `realm-support`:

![The Support staff workflow in the builder, starting on a role granted in one organization identified by its ID](/blog/keycloak-organization-workflows/05-support-staff.webp)

```yaml
name: Support staff
on: ext-org-role-granted(69e87bbe-e887-4490-9e4d-b4e20d6cc442/support-agent)
steps:
  - uses: grant-role
    with:
      role: realm-support
```

**Name the organization by its ID.** Organization admins can create roles in their own organization. If the trigger were just `ext-org-role-granted(support-agent)`, any customer's admin could create a role with that name, grant it, and hand out your realm role. Names are weaker than IDs as well, because organizations can be renamed.

Then add the reverse, so that access goes away with the role:

```yaml
name: Support staff offboarding
on: ext-org-role-revoked(69e87bbe-e887-4490-9e4d-b4e20d6cc442/support-agent)
steps:
  - uses: revoke-role
    with:
      role: realm-support
```

Removing a member also starts `ext-org-role-revoked` for each role they had, so this covers people who leave the organization entirely. Before you delete that organization, delete the workflows that name it.

## How do you turn on the visual builder?

The builder is part of our `phasetwo-ui` admin theme. Go to **Realm settings** > **Themes**, and set the **Admin theme** to `phasetwo-ui`. If you administer your realms from `master`, set it on `master` and on the realm you are managing. With only one of the two, you get either the standard editor or a builder with untranslated labels.

After that, **Workflows** > **Create workflow** opens the canvas. You can switch between blocks and YAML at any time, and the **Checks** list catches most mistakes before you save.

## What doesn't work yet?

In the builder:

- **Organization blocks are generic.** They show their IDs, and you type settings like `role` and `organization` as key and value pairs. There are no suggestions yet.
- **Use one role per step.** The steps accept a list, like `role: [basic-user, reader]`, but the builder turns it into a single piece of text, and the step then finds no role with that name. Use one step per role, or create the workflow through the API and don't save it from the builder.
- **Triggers can only be combined with `or`.** A workflow that uses `and` runs fine, but the builder marks it as an error and won't save changes to it.

In the workflows themselves:

- **Delayed steps can be late.** Keycloak looks for due steps every 12 hours by default. You can [change the interval](https://github.com/p2-inc/keycloak-orgs/blob/main/docs/workflows.md#operation).
- **One run per user.** If a user joins several organizations in a single request or login, a workflow runs only for the first one.
- **Changes made by steps are not in the audit log.** They don't create admin or user events, so your [event webhooks](/docs/audit-logs/webhooks) won't see them.
- **Bulk imports don't start workflows,** unless you add `triggerWorkflows=true` to the [organization import](/docs/organizations/organizations-import-export).

These are for Phase Two organizations, not for Keycloak's native Organizations feature, which is a separate implementation.

## Where do you get it?

The code is in [`p2-inc/keycloak-orgs`](https://github.com/p2-inc/keycloak-orgs), from version `0.218`, and the [workflows documentation](https://github.com/p2-inc/keycloak-orgs/blob/main/docs/workflows.md) covers every setting, more recipes and the security rules in full. If you are new to organizations, start with [multi-tenancy with organizations](/blog/multi-tenancy-with-keycloak-organizations) and [organization roles](/docs/organizations/roles).

If you'd rather not run it yourself, we do that too, as [managed Keycloak](/hosting/dedicated-clusters/). Tell us what you automate first, and what's missing, at [support@phasetwo.io](mailto:support@phasetwo.io). We're excited to see what you build!

---
id: active-organization
title: Active Organization
sidebar_label: Active Organization
---

## Currently supported mode

Currently, there is only one supported mode for "active organization" which is based on user's attributes (`ATTRIBUTE_MODE`). This means that the active organization is kept in the user's attributes, they don't need to select an organization each time they log in.

- Upon login, the last active organization will be used.
- If the user doesn't have an active organization attribute and belong to one or more organization, the first one is taken by default.
- Switching organization returns new tokens on the user's current session, or only switches with `tokens=false`. Returning tokens is deprecated; see [Switch Organization](#switch-organization).

### Important note (`ATTRIBUTE_MODE`) before v24.x+

**Starting of the version 24.x+, the org.ro.active is not visible and not editable by standard users.**
Currently, the attribute key for active organization is not configurable and is by default `org.ro.active`.

It follows this format as it can be set as read-only with `--spi-user-profile-declarative-user-profile-read-only-attributes=org.ro.*` of Keycloak which is **recommended**.

_So a standard user isn't able to modify it for any [malicious purpose](#attack-scenario-and-mitigation-before-v24x).
If not set as read-only, some mitigation were implemented_.

---

## Authenticator

For a [spec-compliant](https://openid.net/specs/openid-connect-core-1_0.html#AuthRequest) approach,
you can use the "Select Organization" authenticator based on `prompt=select_account`.

**For more information**, see the [active-organization-authenticator](./active-organization-authenticator.md) doc.

---

## Endpoints

2 endpoints are available.

### Switch Organization

This [endpoint](/api/switch-active-organization) allows a user to switch their active organization.

:::warning Deprecated: tokens in the response
Returning a token set from this endpoint is deprecated. From the Keycloak 27 release, it will only switch the active organization and always return `204 No Content`. Your app then refreshes its tokens through the token endpoint to pick up the new active organization, the same way it picks up any other claim change.

To move now, call it with `?tokens=false` and refresh your tokens afterwards. If your app ignores the response body, you don't need to change anything.
:::

By default it returns a new token set (the same shape as the token endpoint) that includes the new active organization. The tokens are issued on your existing session: they carry the same `sid`, no new session is created, and they end when that session ends, for example when the user signs out.

If your app doesn't need tokens in the response, call it with `?tokens=false`. The endpoint switches the active organization and returns `204 No Content`; your next token refresh picks up the new organization.

If your app uses DPoP, the endpoint always returns `204 No Content`, because tokens returned here couldn't be bound to your key. Refresh your tokens through the token endpoint (with a DPoP proof) to get the new active organization.

Tokens that aren't tied to a user session, such as service account tokens, can only switch with `tokens=false`.

#### Opting a realm in early

To make the whole realm behave the way it will from the Keycloak 27 release, set `switchOrganizationTokensEnabled` to `false` in the [organizations config](/api/update-organization-config). Every switch in that realm then returns `204 No Content` with no tokens, whatever `tokens` says.

The config update replaces the realm's other organization settings too, so read the current config first and send it back with the one field changed:

```bash
CONFIG_URL="https://<host>/auth/realms/<realm>/orgs/config"
curl -s "$CONFIG_URL" -H "Authorization: Bearer $ADMIN_TOKEN" \
  | jq '.switchOrganizationTokensEnabled = false' \
  | curl -X PUT "$CONFIG_URL" -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json" -d @-
```

### Active organization

This [endpoint](/api/get-active-organization) allow a user to get its active organization.

---

## Mappers

### New mapper

![available-mapper](/docs/organizations/active/active-organization/mappers/2.configurable-active-organization-mapper.png)

### Configure the mapper

**1. Create client scope**

In your realm Client scopes, add a new client-scope, set the configuration and name as you wish.

![client-scope](/docs/organizations/active/active-organization/mappers/1.client-scope.png)

**2. Use the active organization mapper**

![available-mapper](/docs/organizations/active/active-organization/mappers/2.configurable-active-organization-mapper.png)

**3. Configure the mapper**

By default, all properties are pre-configured. You can remove what you want and the mapper will adjust the claim.

_Example with all pre-configured properties_:  
![mapper-configuration](/docs/organizations/active/active-organization/mappers/3.mapper-configuration.png)

Will produce this claim in token:

```json
  "active_organization": {
    "role": [
      "view-organization",
      "view-members",
      "view-roles"
    ],
    "name": "My Organization",
    "id": "75bc86cb-8527-43af-b598-0873fa2bfea6",
    "attribute": {
      "test": [
        "test"
      ]
    }
  },
```

_Example with only id property_:  
![mapper-configuration](/docs/organizations/active/active-organization/mappers/3.1.mapper-configuration.png)

Will produce this claim in token:

```json
  "active_organization": {
    "id": "75bc86cb-8527-43af-b598-0873fa2bfea6"
  },
```

**4. Add new client scope to public client**

On your public client (used by your FE application) add the newly created client scope.

![client-client-scopes](/docs/organizations/active/active-organization/mappers/4.configure-client-client-scopes.png)

**5. Token claims**  
Then, after authentication, you should have the active organization info into the token claims.

![token-claims](/docs/organizations/active/active-organization/mappers/5.token-claims.png)

---

## Standard Flow (Demo)

For this demo,

- 3 different organizations have been created.
- 1 standard user has been created (with `manage-account` role).
  - This user was added to Organization 1 and Organization 2.
- 1 public client has been created.
- 1 `active_organization` client scope has been created with the "Active Organization" pre-configured mapper and assigned to the public client.

The standard user is used for the demo flow.

**1. Get initial account state.**  
First, we get the current account state of the user. Here we can see there is currently no `org.ro.active` attribute.

![initial-account-state](/docs/organizations/active/active-organization/flow/1.get-initial-account.png)

**2. Get current user's available organizations.**  
There, we get the organizations which the user is a member.

![get-organizations](/docs/organizations/active/active-organization/flow/2.get-user-orgs.png)

**3. Get current user's active organization.**  
We try to get the active organization of the user.  
As you may have notified in the account state response,
the user doesn't have an active organization attribute, so we have the first one by default.

![get-active-organization](/docs/organizations/active/active-organization/flow/3.get-active-org.png)

**4. Switch to other organization (member).**  
We try to switch to the other organization which the user is a member.

![switch-organization-member](/docs/organizations/active/active-organization/flow/4.switch-org-member.png)

As you can see, the request is successful, and we get a new **access_token**.
If you decode this new token, you will see that it contains the new active organization data.
(With `?tokens=false`, which becomes the only behavior in the Keycloak 27 release, the response is `204 No Content` instead, and a token refresh returns the new active organization.)

![new-active-organization](/docs/organizations/active/active-organization/flow/check-new-token.png)

**5. Get new account state.**  
Let's get the user account state.

![new-account-state](/docs/organizations/active/active-organization/flow/5.get-updated-account.png)

As you can see, the `org.ro.active` attribute have been populated with the requested organization.

**6. Switch to other organization (not a member).**  
Now, let's try to switch to the Organization 3, where the user is not a member.

![switch-organization-not-a-member](/docs/organizations/active/active-organization/flow/6.switch-org-not-member.png)

As you can see, the user can't perform this action.

**End.**

Side note, if the user tries to get the active-organization without belonging to an organization,
the `404 NOT FOUND` response will be returned.

![no-organization](/docs/organizations/active/active-organization/flow/case-with-no-org.png)

---

## Attack Scenario and Mitigation (before v24.x+)

**Starting of the version 24.x+, the org.ro.active is not visible and not editable by standard users.**

Now, let's assume the standard user is malicious and knows a little about Keycloak. They may think that they can change organization by directly writing the `org.ro.active` attribute.

---

## Case with user read only attributes

If you have defined the pattern `org.ro.*` as read-only as it was recommended in the
[important note](#important-note-attribute_mode-before-v24x), the user can't modify this attribute.

They will get a `400 BAD REQUEST` response instead.

![malicious-attack-with-read-only](/docs/organizations/active/active-organization/attack-scenario/1.malicious-attack-with-read-only.png)

---

## Case with no user read only attributes

Now, if you don't have or can't define the pattern `org.ro.*` as read-only, no need to panic,
some mitigation measures have been implemented.

Let's imagine the user is able to make a "successful" `POST` request to modify this attribute.

![malicious-attack-no-read-only](/docs/organizations/active/active-organization/attack-scenario/2.malicious-attack-no-read-only.png)

As you can see, they will get a `204 NO CONTENT` response (success). Now, they check on its attributes if the action was indeed successful.

![confirm-attack](/docs/organizations/active/active-organization/attack-scenario/3.confirm-attack.png)

Which seems to be the case, as the new active organization id match the one defined in the update account request.

**However**, if they try to get the `active-organization` information now:

![after-attack-get-org](/docs/organizations/active/active-organization/attack-scenario/4.after-attack-get-org.png)

They will get a `401 UNAUTHORIZED` response. It's because we always check that the user actually belongs
to the organization before returning the information. Also, they may try to re-authenticate to see if the token claims contains the new active organization data (so they can get access to this organization features on your platform).

![after-attack-token-claim](/docs/organizations/active/active-organization/attack-scenario/5.after-attack-token-claim.png)

But actually the active organization claims **will be empty too**. For the same reason as before, we always check that the user actually belongs to the organization before mapping claims into the token.

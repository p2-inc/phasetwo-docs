---
id: index
title: Securing Applications
---

Phase Two is an implementation of the [OpenID Connect](https://openid.net/connect/) specification. That means, no custom libraries or code are required Your applications and services can be secured using any compliant OpenID Connect Relying Party library. There are lists maintained by the OpenID Foundation of client libraries.

- [Certified OpenID Connect Implementations](http://openid.net/developers/certified/)
- [Uncertified OpenID Connect Implementations](http://openid.net/developers/uncertified/)

Can't change the application at all? [Gateway](./gateway.md) puts your realm's login in front of
an existing website with no library and no code changes. The application only has to refuse
requests that didn't come through Gateway.

Confused? We will also use this category as a place to provide language and framework specific guides to make securing your applications easier.

### Guides

Framework how-tos are being consolidated into our
[Keycloak tutorials](/tutorials/), which teach open-source Keycloak and work on any
deployment — start with the
[Spring Boot resource server tutorial](/tutorials/securing-applications/spring-boot/).
The guides below are the Phase Two-specific setup.

```mdx-code-block
import DocCardList from '@theme/DocCardList';
import {useCurrentSidebarCategory} from '@docusaurus/theme-common';

<DocCardList items={useCurrentSidebarCategory().items}/>
```

### Libraries

Also, here is an unofficial list of OpenID Connect libraries we've heard good things about. Please [email us](mailto:support@phasetwo.io) if you're a library author, and you'd like to see your library linked here, or if you've had success with a library not listed here.

- JavaScript (client-side)
  - [oidc-spa](https://www.oidc-spa.dev/), which we recommend for many single-page apps. See the [React guide](./react.md#oidc-spa) for an example.
  - [OIDC Client](https://github.com/authts/oidc-client-ts)
  - [React OIDC Context](https://github.com/authts/react-oidc-context)
  - [NextAuth.js](https://next-auth.js.org/) (will become Auth.js)
  - [Auth.js](https://authjs.dev/)
  - [Keycloak JavaScript Adapter](https://www.keycloak.org/securing-apps/javascript-adapter) (`keycloak-js`, released by the Keycloak project as a standalone npm package)
  - [Phase Two web SDK](./native-apps/web.md), for signing in with your single-page app's own screens instead of a redirect (React, Vue, web components and shadcn/ui).
- Node.js (server-side)
  - [Node.js](https://www.keycloak.org/securing-apps/nodejs-adapter)
- Python
  - [oidc](https://pypi.org/project/oic/)
- Go
  - [gocloak](https://github.com/Nerzal/gocloak)
- iOS, Android, React Native and Flutter
  - [Phase Two native login SDKs](./native-apps/index.md), for signing in with your app's own screens. See [Native apps](./native-apps/index.md) for how they compare with AppAuth.
- Android
  - [AppAuth](https://github.com/openid/AppAuth-Android)
- iOS
  - [AppAuth](https://github.com/openid/AppAuth-iOS)
- PHP
  - [oauth2-keycloak](https://github.com/stevenmaguire/oauth2-keycloak)
- C#
  - [OWIN](https://github.com/dylanplecki/KeycloakOwinAuthentication)

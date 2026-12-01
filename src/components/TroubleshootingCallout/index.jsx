import React from "react";
import Link from "@docusaurus/Link";
import { track } from "../../analytics";
import styles from "./styles.module.css";

/**
 * The in-body call to action on a troubleshooting post.
 *
 * It sits after the post's first diagnosis, where a reader who has just recognised their
 * error decides whether to keep reading. The post's own closing paragraph stays as it is.
 *
 * The offer is help, not hosting. The reader here is mid-debug on a Keycloak they already
 * run and wants the error gone today; a free trial of a different deployment is not that,
 * so this offers the thing that reader is short of.
 *
 * Two variants, because the honest diagnosis differs by error:
 *
 *   proxy   The error comes from the proxy, TLS or hostname settings in front of
 *           Keycloak (502, redirect loops, missing login cookies). Managed hosting
 *           does remove this class of error, so the secondary link says so.
 *   config  The error is an application, client or role setting (redirect_uri,
 *           invalid_grant, CORS, 403). Managed hosting does not change that, so the
 *           secondary link goes to support plans, not hosting.
 *
 * Do not write a variant that claims hosting fixes a setting the customer still owns.
 *
 * Measurement: every click sends `cta_click` to the dataLayer, which Tag Manager forwards
 * to GA4, with `cta_target` naming the link and `cta_error` naming the post. The links are
 * internal, so they carry no UTM parameters (those would restart the visitor's session).
 */
const COPY = {
  proxy: <>This error lives in the proxy, TLS and hostname settings in front of Keycloak.</>,
  config: <>This one is in your application or client configuration.</>,
};

const SECONDARY = {
  proxy: { to: "/hosting/dedicated-clusters/", label: "Or run Keycloak with that layer managed →", target: "hosting" },
  config: { to: "/pricing/support/", label: "Ongoing support plans →", target: "support_plans" },
};

export default function TroubleshootingCallout({ variant = "proxy", error }) {
  if (!COPY[variant]) {
    throw new Error(
      `TroubleshootingCallout: unknown variant "${variant}" (expected "proxy" or "config")`,
    );
  }
  if (!error) {
    throw new Error(
      "TroubleshootingCallout: the `error` prop is required; it names the post in analytics",
    );
  }

  const onClick = (target) => () =>
    track("cta_click", {
      cta_id: "troubleshooting_callout",
      cta_variant: variant,
      cta_target: target,
      cta_error: error,
    });

  const secondary = SECONDARY[variant];

  return (
    <aside className={styles.wrapper} aria-label="Keycloak support">
      <p className={styles.kicker}>Still stuck?</p>
      <p className={styles.body}>
        {COPY[variant]} If you have worked through this page and it is still broken, Phase
        Two fixes production Keycloak for a living. Emergency support is a block of hours
        with no contract.
      </p>
      <p className={styles.actions}>
        <Link
          className={styles.primary}
          to="/support/emergency-support/"
          onClick={onClick("emergency_support")}
        >
          Get Keycloak help
        </Link>
        <Link className={styles.secondary} to={secondary.to} onClick={onClick(secondary.target)}>
          {secondary.label}
        </Link>
      </p>
    </aside>
  );
}

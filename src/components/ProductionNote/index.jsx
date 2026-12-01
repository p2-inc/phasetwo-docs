import React from "react";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import { track } from "../../analytics";
import styles from "./styles.module.css";

/**
 * Closing block for every tutorial.
 *
 * The tutorials are deliberately vendor-neutral — they teach open-source Keycloak and run
 * on any deployment. This is the single place Phase Two is mentioned, so the tutorial stays
 * useful to people who will never be customers, which is the entire point of the section.
 * Do not add a second Phase Two block to a tutorial; change this one.
 *
 * Keep it short and keep it honest. If a tutorial needs a Phase Two-specific step to work
 * at all, the tutorial is in the wrong section.
 *
 * The trial line makes no claim about the tutorial itself, so it is true on every page,
 * including ones that need server flags. A page passing its own `children` keeps its copy
 * and still gets the trial line and the links.
 *
 * Measurement: every click sends `cta_click` with `cta_id: "production_note"` and the
 * tutorial's path (without `/tutorials/`) in `cta_error`. Tag Manager forwards exactly
 * four parameters, and that is the one that names the page. The trial link carries
 * `utm_campaign=tutorial` and `utm_content=<that path>`, so a dashboard signup started here
 * is attributed to the tutorial.
 */
const TRIAL_URL = "https://dash.phasetwo.io/";

function slugFrom(pathname) {
  return pathname.replace(/^\/tutorials\//, "").replace(/\/$/, "") || "index";
}

function trialHref(slug) {
  const params = new URLSearchParams({
    utm_source: "phasetwo.io",
    utm_medium: "content_cta",
    utm_campaign: "tutorial",
    utm_content: slug,
  });
  return `${TRIAL_URL}?${params.toString()}`;
}

export default function ProductionNote({ children }) {
  const slug = slugFrom(useLocation().pathname);
  const onClick = (target) => () =>
    track("cta_click", {
      cta_id: "production_note",
      cta_variant: "tutorial",
      cta_target: target,
      cta_error: slug,
    });

  return (
    <aside className={styles.wrapper}>
      <p className={styles.body}>
        {children ?? (
          <>
            Everything above runs on any Keycloak instance. When you need it running in
            production — upgrades, backups, HA, and someone on call — that is what we do.
          </>
        )}
      </p>
      <p className={styles.trial}>
        <a
          className={styles.primary}
          href={trialHref(slug)}
          target="_blank"
          rel="noreferrer"
          onClick={onClick("trial")}
        >
          Try managed Keycloak free
        </a>
        <span className={styles.price}>30-day free trial, then $149/month.</span>
      </p>
      <p className={styles.links}>
        <Link to="/hosting/dedicated-clusters/" onClick={onClick("hosting")}>
          Managed Keycloak hosting
        </Link>
        {" · "}
        <Link to="/support/" onClick={onClick("support")}>
          Enterprise Keycloak support
        </Link>
        {" · "}
        <Link to="/extensions/" onClick={onClick("extensions")}>
          Our open-source extensions
        </Link>
      </p>
    </aside>
  );
}

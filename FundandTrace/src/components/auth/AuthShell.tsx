import React from "react";
import Link from "next/link";
import styles from "./AuthShell.module.scss";

// Shared frame for sign-in, sign-up and password pages: a slim header with the
// logo and the "other" action, the form card, and (on wide screens) a short
// reminder of what makes Fund&Trace different.
type Props = {
  children: React.ReactNode;
  switchText?: string;
  switchHref?: string;
  switchLabel?: string;
  wide?: boolean;
  aside?: boolean;
};

const POINTS = [
  { t: "Held in escrow", d: "Donations wait in escrow and are released in reviewed stages, often straight to the supplier." },
  { t: "Proof after every payout", d: "Receipts and photos go up on the campaign's money tracker for donors to see." },
  { t: "No platform fee", d: "Organisers keep everything donors give. Card fees are shown at checkout." },
];

export default function AuthShell({ children, switchText, switchHref, switchLabel, wide = false, aside = true }: Props) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="Fund&Trace home" className={styles.logo}>
          <img src="/images/logo.png" alt="" width={63} height={48} />
        </Link>
        {switchHref && (
          <p className={styles.switch}>
            <span className={styles.switchText}>{switchText}</span> <Link href={switchHref}>{switchLabel}</Link>
          </p>
        )}
      </header>
      <main className={`${styles.main} ${aside ? styles.withAside : ""}`}>
        <div className={`${styles.card} ${wide ? styles.wide : ""}`}>{children}</div>
        {aside && (
          <aside className={styles.aside} aria-label="Why Fund&Trace">
            <p className={styles.asideEyebrow}>Why Fund&amp;Trace</p>
            <ul>
              {POINTS.map((p) => (
                <li key={p.t}>
                  <span className={styles.tick} aria-hidden="true">
                    ✓
                  </span>
                  <div>
                    <strong>{p.t}</strong>
                    <span>{p.d}</span>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </main>
    </div>
  );
}

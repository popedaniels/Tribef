import Link from "next/link";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import { selectAuthStateState } from "../../../store/slices/authSlice";
import Layout from "../../components/Layout";
import AuthShell from "../../components/auth/AuthShell";
import { useRehydrated } from "../../hooks/useRequireAuth";
import styles from "../../components/auth/AccountType.module.scss";

// Step 1 of sign-up: who is raising money. The choice decides the checks and
// the payout route, so each option says plainly what it means.
const OPTIONS = [
  {
    href: "/SignUp/individual",
    title: "For myself or someone I know",
    who: "Individuals, families, community groups",
    points: ["Raise for medical bills, school fees, emergencies or a local project", "Verify your identity once before the first payout", "Pay suppliers directly or receive money yourself"],
    cta: "Continue as an individual",
  },
  {
    href: "/SignUp/charities",
    title: "For a registered charity or NGO",
    who: "Charities, NGOs, schools, hospitals",
    points: ["A public charity page that lists all your campaigns", "We check your registration with the charity regulator", "Gift Aid on UK donations where you're eligible"],
    cta: "Continue as a charity",
  },
];

export default function StepOne() {
  const { authenticated } = useSelector(selectAuthStateState);
  const rehydrated = useRehydrated();
  const router = useRouter();

  useEffect(() => {
    rehydrated && authenticated && router.push("/");
  }, [rehydrated, authenticated, router]);

  return (
    <Layout title="Create an account | Fund&Trace" description="Create a Fund&Trace account to start a campaign or follow your donations.">
      <AuthShell switchText="Already have an account?" switchHref="/SignUp/SignIn" switchLabel="Sign in" wide aside={false}>
        <div className="ft-auth">
          <h1>Create your account</h1>
          <p className="ft-auth-lead">Who are you raising money for? Donors don&apos;t need an account: they can give from any campaign page.</p>
          <div className={styles.options}>
            {OPTIONS.map((o) => (
              <Link key={o.href} href={o.href} className={styles.option}>
                <span className={styles.who}>{o.who}</span>
                <h2>{o.title}</h2>
                <ul>
                  {o.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <span className={`ft-btn ft-btn--primary ft-btn--block ${styles.cta}`}>{o.cta} →</span>
              </Link>
            ))}
          </div>
          <p className="ft-auth-foot">
            Already have an account? <Link href="/SignUp/SignIn">Sign in</Link>
          </p>
        </div>
      </AuthShell>
    </Layout>
  );
}

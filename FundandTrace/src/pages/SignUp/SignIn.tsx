import Link from "next/link";
import React, { useEffect } from "react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import { safeNextPath } from "../../hooks/useRequireAuth";
import { login, completeTwoFactor, selectAuthStateState } from "../../../store/slices/authSlice";
import Spinner from "../../components/composed/spinner/Spinner";
import Layout from "../../components/Layout";
import AuthShell from "../../components/auth/AuthShell";
import { useAppDispatch } from "./../../../store/hooks";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { authenticated, loggingIn, logInFailed } =
    useSelector(selectAuthStateState);
  // Accounts with two-factor authentication: second step.
  const [challengeToken, setChallengeToken] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const signIn = async () => {
    const r = (await dispatch(login(email, password))) as unknown as { twoFactorRequired?: boolean; challengeToken?: string } | boolean;
    if (r && typeof r === "object" && r.twoFactorRequired && r.challengeToken) {
      setCode("");
      setCodeError("");
      setChallengeToken(r.challengeToken);
    }
  };
  const submitCode = async () => {
    setCodeBusy(true);
    setCodeError("");
    try {
      await dispatch(completeTwoFactor(challengeToken, code));
    } catch (e) {
      const err = e as { response?: { status?: number; data?: { error?: string } } };
      if (err?.response?.status === 401) setChallengeToken("");
      setCodeError(err?.response?.data?.error || "That code didn't work. Try the newest code in your app.");
    } finally {
      setCodeBusy(false);
    }
  };

  useEffect(() => {
    if (!authenticated || !router.isReady) return;
    // Return to the page that sent the user here (validated same-origin path);
    // `router.back()` left the site when sign-in was the first page visited.
    router.replace(safeNextPath(router.query.next));
  }, [authenticated, router]);
  const eyeOff = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M1 1l22 22" />
    </svg>
  );
  const eye = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  return (
    <Layout title="Sign in | Fund&Trace" description="Sign in to Fund&Trace to manage your campaigns and donations.">
      <AuthShell switchText="New to Fund&Trace?" switchHref="/SignUp" switchLabel="Create an account">
        <div className="ft-auth">
          {challengeToken ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitCode();
              }}
              noValidate
            >
              <h1>Enter your code</h1>
              <p className="ft-auth-lead">Open your authenticator app and enter the 6-digit code for Fund&amp;Trace.</p>
              <div className="ft-field">
                <label htmlFor="otp" className="ft-label">
                  Authenticator code
                </label>
                <input
                  id="otp"
                  className="ft-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  aria-invalid={Boolean(codeError)}
                  aria-describedby={codeError ? "otp-error" : undefined}
                  autoFocus
                  required
                />
                {codeError && (
                  <p id="otp-error" role="alert" className="ft-error">
                    {codeError}
                  </p>
                )}
              </div>
              <button type="submit" className="ft-btn ft-btn--primary ft-btn--block ft-btn--lg" disabled={codeBusy || code.length !== 6}>
                {codeBusy ? "Checking…" : "Sign in"}
              </button>
              <p className="ft-auth-foot">
                <button type="button" className="ft-plain" style={{ color: "var(--color-primary)", fontWeight: 600 }} onClick={() => setChallengeToken("")}>
                  ← Use a different account
                </button>
              </p>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                signIn();
              }}
              noValidate
            >
              <h1>Welcome back</h1>
              <p className="ft-auth-lead">Sign in to manage your campaigns, payouts and donations.</p>
              {logInFailed.status && (
                <div className="ft-alert" role="alert">
                  {logInFailed.error || "We couldn't sign you in. Check your email and password."}
                </div>
              )}
              <div className="ft-field">
                <label htmlFor="email" className="ft-label">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  className="ft-input"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="ft-field">
                <div className="ft-label-row">
                  <label htmlFor="password" className="ft-label">
                    Password
                  </label>
                  <Link href="/ForgotPassword">Forgot password?</Link>
                </div>
                <div className="ft-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    name="password"
                    id="password"
                    className="ft-input"
                    autoComplete="current-password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="ft-plain ft-reveal"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? eyeOff : eye}
                  </button>
                </div>
              </div>
              <button type="submit" className="ft-btn ft-btn--primary ft-btn--block ft-btn--lg" disabled={!email || !password || loggingIn} aria-busy={loggingIn}>
                {loggingIn ? <Spinner type="TailSpin" width={22} height={22} color={"white"} /> : "Sign in"}
              </button>
              <p className="ft-auth-foot">
                New to Fund&amp;Trace? <Link href="/SignUp">Create an account</Link>
              </p>
            </form>
          )}
        </div>
      </AuthShell>
    </Layout>
  );
}

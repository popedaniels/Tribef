import React, { useEffect, useState } from "react";
import AuthShell from "../../../components/auth/AuthShell";
import Layout from "../../../components/Layout";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import { toast } from "../../../../store/slices/ToastSlice";
import axios from "axios";
import {
  adminLogin,
  adminCompleteLogin,
  selectAdminAuthStateState,
} from "../../../../store/slices/adminAuthStateSlice";
import { getApiBaseUrl } from "../../../utils/api";
import Spinner from "../../../components/composed/spinner/Spinner";
import { useAppDispatch } from "./../../../../store/hooks";

export default function AdminSignInPage() {
  const [password, setPassword] = useState("");
  //   const [error, setError] = useState("");
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const { JWT, adminLoggingIn } = useSelector(selectAdminAuthStateState);

  // Second step: "code" = enter the authenticator code; "setup" = enrol in
  // 2FA first (required for admins in production).
  const [stage, setStage] = useState<"password" | "code" | "setup">("password");
  const [challengeToken, setChallengeToken] = useState("");
  const [enrolmentToken, setEnrolmentToken] = useState("");
  const [qr, setQr] = useState("");
  const [otpUrl, setOtpUrl] = useState("");
  const [code, setCode] = useState("");
  const [stepError, setStepError] = useState("");
  const [stepBusy, setStepBusy] = useState(false);
  const apiError = (e: unknown, fallback: string) =>
    (e as { response?: { data?: { error?: string } } })?.response?.data?.error || fallback;

  const afterPassword = async (r: unknown) => {
    const res = r as { twoFactorRequired?: boolean; challengeToken?: string; twoFactorSetupRequired?: boolean; enrolmentToken?: string };
    if (res?.twoFactorRequired && res.challengeToken) {
      setChallengeToken(res.challengeToken);
      setCode("");
      setStage("code");
    } else if (res?.twoFactorSetupRequired && res.enrolmentToken) {
      setEnrolmentToken(res.enrolmentToken);
      setStage("setup");
      try {
        const s = await axios.post(`${getApiBaseUrl()}/api/auth/2fa/setup`, {}, { headers: { Authorization: `Bearer ${res.enrolmentToken}` } });
        setQr(s.data?.qrDataUrl || "");
        setOtpUrl(s.data?.otpauthUrl || "");
      } catch (e) {
        setStepError(apiError(e, "Couldn't start two-factor setup"));
      }
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await dispatch(adminLogin(email, password));
      await afterPassword(res);
    } catch (error) {
    }
  };

  const submitCode = async () => {
    setStepBusy(true);
    setStepError("");
    try {
      if (stage === "setup") {
        await axios.post(`${getApiBaseUrl()}/api/auth/2fa/enable`, { token: code }, { headers: { Authorization: `Bearer ${enrolmentToken}` } });
        // 2FA is on: sign in again, this time through the code challenge.
        setCode("");
        await afterPassword(await dispatch(adminLogin(email, password)));
        return;
      }
      const r = await axios.post(`${getApiBaseUrl()}/api/auth/2fa/challenge`, { challengeToken, token: code });
      dispatch(adminCompleteLogin(r.data?.data));
    } catch (e) {
      setStepError(apiError(e, "That code didn't work. Check your authenticator and try again."));
    } finally {
      setStepBusy(false);
    }
  };

  useEffect(() => {
    JWT != "" &&
      setTimeout(() => {
        router.push("/admin");
      }, 1000);
  }, [JWT, router]);

  const field = (id: string, label: string, input: React.ReactNode) => (
    <div className="ft-field">
      <label htmlFor={id} className="ft-label">
        {label}
      </label>
      {input}
    </div>
  );

  return (
    <Layout title="Admin sign in | Fund&Trace">
      <AuthShell aside={false}>
        <div className="ft-auth">
          {stage !== "password" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitCode();
              }}
              noValidate
            >
              <h1>{stage === "setup" ? "Set up two-factor sign-in" : "Enter your code"}</h1>
              {stage === "setup" ? (
                <>
                  <p className="ft-auth-lead">
                    Admin accounts must use an authenticator app. Scan this with Google Authenticator, 1Password, Authy or similar, then enter the 6-digit code.
                  </p>
                  {qr ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={qr} alt="Authenticator QR code" width={200} height={200} style={{ display: "block", margin: "0 auto 12px" }} />
                  ) : null}
                  {otpUrl ? (
                    <details className="mb-3">
                      <summary>Can&apos;t scan? Enter the key manually</summary>
                      <code style={{ wordBreak: "break-all" }}>{new URLSearchParams(otpUrl.split("?")[1] || "").get("secret")}</code>
                    </details>
                  ) : null}
                </>
              ) : (
                <p className="ft-auth-lead">Open your authenticator app and enter the 6-digit code for Fund&amp;Trace.</p>
              )}
              {field(
                "otp",
                "Authenticator code",
                <input
                  id="otp"
                  className="ft-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  aria-invalid={Boolean(stepError)}
                  required
                  autoFocus
                />
              )}
              {stepError && (
                <p role="alert" className="ft-error" style={{ marginBottom: 14 }}>
                  {stepError}
                </p>
              )}
              <button type="submit" className="ft-btn ft-btn--primary ft-btn--block ft-btn--lg" disabled={stepBusy || code.length !== 6}>
                {stepBusy ? "Checking…" : stage === "setup" ? "Turn on and continue" : "Sign in"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
              noValidate
            >
              <h1>Admin sign in</h1>
              <p className="ft-auth-lead">For Fund&amp;Trace staff. You&apos;ll need your authenticator app.</p>
              {field(
                "email",
                "Email address",
                <input type="email" value={email} className="ft-input" name="email" id="email" autoComplete="username" onChange={(e) => setEmail(e.target.value)} required />
              )}
              {field(
                "password",
                "Password",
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
                  <button type="button" className="ft-plain ft-reveal" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              )}
              <button type="submit" className="ft-btn ft-btn--primary ft-btn--block ft-btn--lg" disabled={!email || !password || adminLoggingIn} aria-busy={adminLoggingIn}>
                {adminLoggingIn ? <Spinner type="TailSpin" width={22} height={22} color={"white"} /> : "Sign in"}
              </button>
            </form>
          )}
        </div>
      </AuthShell>
    </Layout>
  );
}

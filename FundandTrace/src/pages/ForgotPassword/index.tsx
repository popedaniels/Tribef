import axios from "axios";
import { useRouter } from "next/router";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";

import { toast } from "../../../store/slices/ToastSlice";
import Spinner from "../../components/composed/spinner/Spinner";
import ForgotPasswordLayout from "../../layouts/ForgotPasswordLayout";
import { useAppDispatch } from "./../../../store/hooks";
import { getApiBaseUrl } from "../../utils/api";

export default function Forgotpassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        getApiBaseUrl() +
          "/api/resetPassword/sendResetMail/" +
          encodeURIComponent(email)
      );
      res && setLoading(false);
      res && router.push(`/ForgotPassword/ForgotPasswordMail?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setLoading(false);
      dispatch(toast(true, "Server Error", "error"));
    }
  };

  useEffect(() => {
    router.query.status == "wrongEmail" &&
      dispatch(toast(true, "That reset link didn’t match your account. Please request a new one.", "error"));
    router.query.status == "expired" &&
      dispatch(toast(true, "That link has expired. Request a new one below.", "error"));
  }, [router, dispatch]);

  return (
    <ForgotPasswordLayout>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        noValidate
      >
        <h1>Reset your password</h1>
        <p className="ft-auth-lead">Enter the email you signed up with. We&apos;ll send you a link to choose a new password.</p>
        <div className="ft-field">
          <label htmlFor="email" className="ft-label">
            Email address
          </label>
          <input type="email" name="email" id="email" className="ft-input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button className="ft-btn ft-btn--primary ft-btn--block ft-btn--lg" type="submit" disabled={!email || loading} aria-busy={loading}>
          {loading ? <Spinner type="TailSpin" width={22} height={22} color={"white"} /> : "Send reset link"}
        </button>
      </form>
    </ForgotPasswordLayout>
  );
}

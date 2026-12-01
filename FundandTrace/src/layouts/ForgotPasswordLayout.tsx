import React, { useEffect } from "react";
import Layout from "../components/Layout";
import AuthShell from "../components/auth/AuthShell";
import { useSelector } from "react-redux";
import { selectAuthStateState } from "../../store/slices/authSlice";
import { useRouter } from "next/router";
import { useRehydrated } from "../hooks/useRequireAuth";

interface ForgotPasswordLayoutProps {
  children: React.ReactNode;
}

export default function ForgotPasswordLayout({ children }: ForgotPasswordLayoutProps) {
  const { authenticated } = useSelector(selectAuthStateState);
  const rehydrated = useRehydrated();
  const router = useRouter();

  useEffect(() => {
    rehydrated && authenticated && router.push("/");
  }, [rehydrated, authenticated, router]);

  return (
    <Layout url="https://fundandtrace.com" ogImage="/og-image.jpg" title="Reset your password | Fund&Trace">
      <AuthShell switchText="Remembered it?" switchHref="/SignUp/SignIn" switchLabel="Sign in" aside={false}>
        <div className="ft-auth">{children}</div>
      </AuthShell>
    </Layout>
  );
}

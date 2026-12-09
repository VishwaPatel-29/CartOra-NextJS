"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginSchema } from "@/lib/validations/checkoutValidation";
import AuthShell, {
  EyeIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
} from "@/components/AuthShell";

type LoginFormValues = z.infer<typeof loginSchema>;

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password. Please check your credentials.",
  AccessDenied:
    "Google sign-in was cancelled or denied. Please try again or use your email and password.",
  OAuthSignin: "Could not start Google sign-in. Check Google OAuth credentials.",
  OAuthCallback:
    "Google OAuth callback failed. Ensure http://localhost:3000/api/auth/callback/google is added to Authorized Redirect URIs in Google Cloud Console.",
  Configuration:
    "Google OAuth returned a configuration/redirect mismatch. Ensure http://localhost:3000/api/auth/callback/google is configured in Google Cloud Console and sign in from http://localhost:3000.",
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const authErrorCode = searchParams.get("error") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(
    authErrorCode
      ? AUTH_ERROR_MESSAGES[authErrorCode] || "Sign-in failed. Please try again."
      : ""
  );
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError("");

    try {
      const result = await signIn("credentials", {
        email: values.email.trim(),
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        setServerError(
          AUTH_ERROR_MESSAGES[result.error] ||
            "Invalid email or password. Please try again."
        );
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setServerError("Unable to sign in right now. Please try again.");
    }
  }

  async function handleGoogleLogin() {
    setServerError("");
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setGoogleLoading(false);
      setServerError("Unable to start Google sign-in. Please try again.");
    }
  }

  return (
    <AuthShell mode="login" callbackUrl={callbackUrl}>
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[2.2px] text-[#c49a52]">
          Welcome Back
        </p>
        <h2 className="mt-1.5 text-2xl font-black tracking-[-0.5px] text-[#173f35]">
          Sign in to your account
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#64748b]">
          Enter your email credentials or use one-click Google sign-in.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-medium leading-5 text-red-700"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
          >
            Email Address
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <MailIcon />
            </span>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-describedby={errors.email ? "login-email-error" : undefined}
              {...register("email")}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-4 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
            />
          </div>
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
          >
            Password
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <LockIcon />
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              {...register("password")}
              placeholder="Enter your password"
              className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-11 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-1.5 text-[#64748b] transition hover:bg-[#e8f0e9] hover:text-[#173f35]"
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || googleLoading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#173f35] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#173f35]/15 transition hover:bg-[#103b2c] disabled:opacity-60"
        >
          <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
          {!isSubmitting && <span aria-hidden="true">&rarr;</span>}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#ece9df]" />
        <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#94a3b8]">
          or
        </span>
        <div className="h-px flex-1 bg-[#ece9df]" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isSubmitting || googleLoading}
        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 text-sm font-bold text-[#17251c] transition hover:border-[#c49a52] hover:bg-white disabled:opacity-60"
      >
        <GoogleIcon />
        <span>
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </span>
      </button>

      <p className="mt-6 text-center text-xs text-[#64748b]">
        New to Cartora?{" "}
        <Link
          href={
            callbackUrl !== "/"
              ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/register"
          }
          className="font-bold text-[#173f35] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
        >
          Create a free account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf9f5] text-sm font-medium text-[#173f35]">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}

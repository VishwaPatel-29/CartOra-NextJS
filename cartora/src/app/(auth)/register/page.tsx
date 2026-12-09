"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { registerSchema } from "@/lib/validations/checkoutValidation";
import AuthShell, {
  EyeIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "@/components/AuthShell";

type RegisterFormValues = z.infer<typeof registerSchema>;

function getPasswordStrength(value: string) {
  if (!value) return { score: 0, label: "", color: "bg-[#e7e5dc]" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-red-500" };
  if (score === 2) return { score: 2, label: "Good", color: "bg-[#c49a52]" };
  return { score: 3, label: "Strong", color: "bg-[#173f35]" };
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const authErrorCode = searchParams.get("error") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState(
    authErrorCode
      ? "Google sign-up could not be completed. Verify your Google Cloud Console redirect URI or register with email below."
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
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });
  const strength = getPasswordStrength(watchedPassword);

  async function onSubmit(values: RegisterFormValues) {
    setServerError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      const result = await signIn("credentials", {
        email: values.email.trim(),
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  async function handleGoogleRegister() {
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
    <AuthShell mode="register" callbackUrl={callbackUrl}>
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[2.2px] text-[#c49a52]">
          New Account
        </p>
        <h2 className="mt-1.5 text-2xl font-black tracking-[-0.5px] text-[#173f35]">
          Join Cartora
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#64748b]">
          Set up your profile for Cash on Delivery orders and saved wishlists.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-medium leading-5 text-red-700"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-3.5"
      >
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
          >
            Full Name
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <UserIcon />
            </span>
            <input
              id="reg-name"
              autoComplete="name"
              aria-describedby={errors.name ? "reg-name-error" : undefined}
              {...register("name")}
              placeholder="Aarav Mehta"
              className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-4 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
            />
          </div>
          {errors.name && (
            <p
              id="reg-name-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
          >
            Email Address
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <MailIcon />
            </span>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              aria-describedby={errors.email ? "reg-email-error" : undefined}
              {...register("email")}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-4 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
            />
          </div>
          {errors.email && (
            <p
              id="reg-email-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
            >
              Password
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
                <LockIcon />
              </span>
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-describedby={
                  errors.password ? "reg-password-error" : undefined
                }
                {...register("password")}
                placeholder="Min 8 chars"
                className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-10 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xl p-1 text-[#64748b] transition hover:bg-[#e8f0e9] hover:text-[#173f35]"
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {errors.password && (
              <p
                id="reg-password-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[1.4px] text-[#173f35]"
            >
              Confirm
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
                <LockIcon />
              </span>
              <input
                id="reg-confirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                aria-describedby={
                  errors.confirmPassword ? "reg-confirm-error" : undefined
                }
                {...register("confirmPassword")}
                placeholder="Repeat password"
                className="w-full rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 pl-10 pr-10 text-sm text-[#17251c] outline-none transition focus:border-[#173f35] focus:bg-white focus:ring-4 focus:ring-[#173f35]/10"
              />
              <button
                type="button"
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xl p-1 text-[#64748b] transition hover:bg-[#e8f0e9] hover:text-[#173f35]"
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {errors.confirmPassword && (
              <p
                id="reg-confirm-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Password Strength Indicator */}
        {watchedPassword.length > 0 && (
          <div className="space-y-1 pt-0.5">
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-1.5 rounded-full transition ${
                    strength.score >= step ? strength.color : "bg-[#ece9df]"
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-semibold text-[#64748b]">
              Password strength:{" "}
              <span className="text-[#173f35]">{strength.label}</span>
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || googleLoading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#173f35] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#173f35]/15 transition hover:bg-[#103b2c] disabled:opacity-60"
        >
          <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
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
        onClick={handleGoogleRegister}
        disabled={isSubmitting || googleLoading}
        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#e4e1d6] bg-[#faf9f5] py-3 text-sm font-bold text-[#17251c] transition hover:border-[#c49a52] hover:bg-white disabled:opacity-60"
      >
        <GoogleIcon />
        <span>
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </span>
      </button>

      <p className="mt-5 text-center text-xs text-[#64748b]">
        Already have an account?{" "}
        <Link
          href={
            callbackUrl !== "/"
              ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/login"
          }
          className="font-bold text-[#173f35] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
        >
          Sign in instead
        </Link>
      </p>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf9f5] text-sm font-medium text-[#173f35]">
          Loading registration...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}

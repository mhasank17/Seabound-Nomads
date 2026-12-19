"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2, LogIn, UserPlus, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  requestPasswordReset,
  signInWithEmail,
  signUpCustomer,
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/actions/auth";

const INITIAL_STATE: AuthActionState = {};

export function LoginForm({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState(signInWithEmail, INITIAL_STATE);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      <div className="space-y-1.5">
        <Label htmlFor="login-email">Email Address</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email?.length)}
          aria-describedby={
            state.fieldErrors?.email?.length ? "login-email-error" : undefined
          }
          placeholder="you@example.com"
        />
        {state.fieldErrors?.email?.[0] && (
          <p id="login-email-error" className="text-xs text-red-700">
            {state.fieldErrors.email[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password">Password</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[#173F46] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="login-password"
          name="password"
          type="password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password?.length)}
          aria-describedby={
            state.fieldErrors?.password?.length ? "login-password-error" : undefined
          }
          placeholder="••••••••"
        />
        {state.fieldErrors?.password?.[0] && (
          <p id="login-password-error" className="text-xs text-red-700">
            {state.fieldErrors.password[0]}
          </p>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Sign In
          </>
        )}
      </Button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUpCustomer, INITIAL_STATE);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="reg-name">Full Name</Label>
        <Input
          id="reg-name"
          name="fullName"
          required
          aria-invalid={Boolean(state.fieldErrors?.fullName?.length)}
          aria-describedby={
            state.fieldErrors?.fullName?.length ? "reg-name-error" : undefined
          }
          placeholder="Your full name"
        />
        {state.fieldErrors?.fullName?.[0] && (
          <p id="reg-name-error" className="text-xs text-red-700">
            {state.fieldErrors.fullName[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-phone">Phone Number</Label>
        <Input
          id="reg-phone"
          name="phone"
          type="tel"
          aria-invalid={Boolean(state.fieldErrors?.phone?.length)}
          aria-describedby={
            state.fieldErrors?.phone?.length ? "reg-phone-error" : undefined
          }
          placeholder="+91 9XXXXXXXXX"
        />
        {state.fieldErrors?.phone?.[0] && (
          <p id="reg-phone-error" className="text-xs text-red-700">
            {state.fieldErrors.phone[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-email">Email Address</Label>
        <Input
          id="reg-email"
          name="email"
          type="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email?.length)}
          aria-describedby={
            state.fieldErrors?.email?.length ? "reg-email-error" : undefined
          }
          placeholder="you@example.com"
        />
        {state.fieldErrors?.email?.[0] && (
          <p id="reg-email-error" className="text-xs text-red-700">
            {state.fieldErrors.email[0]}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-password">Password (min 8 characters)</Label>
        <Input
          id="reg-password"
          name="password"
          type="password"
          required
          minLength={8}
          aria-invalid={Boolean(state.fieldErrors?.password?.length)}
          aria-describedby={
            state.fieldErrors?.password?.length ? "reg-password-error" : undefined
          }
          placeholder="Create a strong password"
        />
        {state.fieldErrors?.password?.[0] && (
          <p id="reg-password-error" className="text-xs text-red-700">
            {state.fieldErrors.password[0]}
          </p>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#91BFA9] bg-[#EBF3EE] px-4 py-3 text-sm text-[#173F46]"
        >
          {state.success}
        </div>
      )}

      <Button
        type="submit"
        variant="default"
        size="lg"
        className="w-full"
        disabled={pending}
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating Account...
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            Create Customer Account
          </>
        )}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    INITIAL_STATE
  );

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Registered Email</Label>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email?.length)}
          aria-describedby={
            state.fieldErrors?.email?.length ? "forgot-email-error" : undefined
          }
          placeholder="you@example.com"
        />
        {state.fieldErrors?.email?.[0] && (
          <p id="forgot-email-error" className="text-xs text-red-700">
            {state.fieldErrors.email[0]}
          </p>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      {state.success && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#91BFA9] bg-[#EBF3EE] px-4 py-3 text-sm text-[#173F46]"
        >
          {state.success}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Reset Link...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Send Password Reset Link
          </>
        )}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(
    updatePasswordAction,
    INITIAL_STATE
  );

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="new-password">New Password</Label>
        <Input
          id="new-password"
          name="password"
          type="password"
          required
          minLength={8}
          aria-invalid={Boolean(state.fieldErrors?.password?.length)}
          aria-describedby={
            state.fieldErrors?.password?.length ? "new-password-error" : undefined
          }
          placeholder="At least 8 characters"
        />
        {state.fieldErrors?.password?.[0] && (
          <p id="new-password-error" className="text-xs text-red-700">
            {state.fieldErrors.password[0]}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm-password">Confirm New Password</Label>
        <Input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          aria-invalid={Boolean(state.fieldErrors?.confirmPassword?.length)}
          aria-describedby={
            state.fieldErrors?.confirmPassword?.length
              ? "confirm-password-error"
              : undefined
          }
          placeholder="Re-enter password"
        />
        {state.fieldErrors?.confirmPassword?.[0] && (
          <p id="confirm-password-error" className="text-xs text-red-700">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      {state.success && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#91BFA9] bg-[#EBF3EE] px-4 py-3 text-sm text-[#173F46] space-y-2"
        >
          <p>{state.success}</p>
          <Link
            href="/dashboard"
            className="inline-block font-semibold underline text-[#173F46]"
          >
            Go to Dashboard →
          </Link>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}

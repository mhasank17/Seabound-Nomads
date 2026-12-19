"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateCustomerProfileAction,
  type AuthActionState,
} from "@/lib/actions/auth";

export function ProfileUpdateForm({
  profile,
}: {
  profile: {
    full_name: string;
    email: string;
    phone: string | null;
    city: string | null;
  };
}) {
  const [state, action, pending] = useActionState<AuthActionState, FormData>(
    updateCustomerProfileAction,
    {}
  );

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="prof-email">Email</Label>
        <Input id="prof-email" value={profile.email} disabled className="bg-[#D9DED5]/35" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-name">Full Name</Label>
        <Input
          id="prof-name"
          name="fullName"
          required
          defaultValue={profile.full_name}
          aria-invalid={Boolean(state.fieldErrors?.fullName?.length)}
          aria-describedby={
            state.fieldErrors?.fullName?.length ? "prof-name-error" : undefined
          }
        />
        {state.fieldErrors?.fullName?.[0] && (
          <p id="prof-name-error" className="text-xs text-red-700">
            {state.fieldErrors.fullName[0]}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="prof-phone">Phone</Label>
          <Input
            id="prof-phone"
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.phone?.length)}
            aria-describedby={
              state.fieldErrors?.phone?.length ? "prof-phone-error" : undefined
            }
            placeholder="+91 9XXXXXXXXX"
          />
          {state.fieldErrors?.phone?.[0] && (
            <p id="prof-phone-error" className="text-xs text-red-700">
              {state.fieldErrors.phone[0]}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prof-city">City</Label>
          <Input
            id="prof-city"
            name="city"
            defaultValue={profile.city ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.city?.length)}
            aria-describedby={
              state.fieldErrors?.city?.length ? "prof-city-error" : undefined
            }
            placeholder="Kochi, Bengaluru..."
          />
          {state.fieldErrors?.city?.[0] && (
            <p id="prof-city-error" className="text-xs text-red-700">
              {state.fieldErrors.city[0]}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {state.error}
        </div>
      )}
      {state.success && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#91BFA9] bg-[#EBF3EE] px-3 py-2 text-xs text-[#173F46]"
        >
          {state.success}
        </div>
      )}

      <Button type="submit" size="sm" disabled={pending}>
        <Save className="h-3.5 w-3.5" />
        {pending ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}

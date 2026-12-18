import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LoginForm } from "@/components/auth/auth-forms";
import { OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; notice?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentNavbarUser();
  const configured = isSupabaseServerConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="relative overflow-hidden bg-aqua-sand-section flex-1 flex items-center justify-center px-4 py-14">
        <OrganicSectionAura variant="aqua-sand" />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 sm:p-8 shadow-xl space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
              Traveler Portal
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
              Sign In to Your Account
            </h1>
            <p className="text-sm text-[#252C2D]/75 mt-1.5">
              Track your Lakshadweep tour enquiries, booking status, and profile details.
            </p>
          </div>

          {!configured && (
            <div className="rounded-xl border border-[#91BFA9] bg-[#FFF2C7]/70 p-4 text-xs text-[#173F46]">
              Supabase environment variables are not configured yet. Add{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable
              authentication.
            </div>
          )}

          <LoginForm redirectTo={sp.redirect || "/dashboard"} />

          <p className="text-center text-sm text-[#252C2D]/75">
            New to Seabound Nomads?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#173F46] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

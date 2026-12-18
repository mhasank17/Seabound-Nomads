import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default async function ForgotPasswordPage() {
  const user = await getCurrentNavbarUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="relative overflow-hidden bg-aqua-sand-section flex-1 flex items-center justify-center px-4 py-14">
        <OrganicSectionAura variant="aqua-sand" />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 sm:p-8 shadow-xl space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
              Account Recovery
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
              Reset Your Password
            </h1>
            <p className="text-sm text-[#252C2D]/75 mt-1.5">
              Enter your email address and we will send you a secure reset link.
            </p>
          </div>

          <ForgotPasswordForm />

          <p className="text-center text-sm text-[#252C2D]/75">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-[#173F46] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RegisterForm } from "@/components/auth/auth-forms";
import { OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Create Customer Account",
};

export default async function RegisterPage() {
  const user = await getCurrentNavbarUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="relative overflow-hidden bg-aqua-sand-section flex-1 flex items-center justify-center px-4 py-14">
        <OrganicSectionAura variant="aqua-sand" />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 sm:p-8 shadow-xl space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
              Customer Registration
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
              Create Your Account
            </h1>
            <p className="text-sm text-[#252C2D]/75 mt-1.5">
              Save your contact preferences and follow every enquiry from review to
              confirmation.
            </p>
          </div>

          <RegisterForm />

          <p className="text-center text-sm text-[#252C2D]/75">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#173F46] hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Set New Password",
};

export default async function ResetPasswordPage() {
  const user = await getCurrentNavbarUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="relative overflow-hidden bg-aqua-sand-section flex-1 flex items-center justify-center px-4 py-14">
        <OrganicSectionAura variant="aqua-sand" />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 sm:p-8 shadow-xl space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
              Security Update
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
              Choose a New Password
            </h1>
          </div>
          <ResetPasswordForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}

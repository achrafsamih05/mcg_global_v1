import type { Metadata } from "next";

import { AuthShell } from "@/app/_components/AuthShell";

import { SignupForm } from "./SignupForm";

export const metadata: Metadata = {
  title: "Sign up — MCG Global",
  description: "Create your MCG Global account.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join MCG Global and start moving goods worldwide."
    >
      <SignupForm />
    </AuthShell>
  );
}

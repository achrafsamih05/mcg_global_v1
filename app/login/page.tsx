import type { Metadata } from "next";

import { AuthShell } from "@/app/_components/AuthShell";

import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in — MCG Global",
  description: "Access your MCG Global workspace.",
};

interface LoginPageProps {
  searchParams: Promise<{
    redirectedFrom?: string;
    forbidden?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirectedFrom, forbidden } = await searchParams;

  const notice =
    forbidden === "1"
      ? "You don't have access to that workspace. Log in with the right account."
      : redirectedFrom
        ? "Please log in to continue."
        : undefined;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your MCG Global workspace."
    >
      <LoginForm redirectedFrom={redirectedFrom} notice={notice} />
    </AuthShell>
  );
}

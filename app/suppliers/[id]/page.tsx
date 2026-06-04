import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { PublicHeader } from "@/app/_components/PublicHeader";
import { StarRating } from "@/components/StarRating";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { SupplierWithProfile } from "@/utils/supabase/database.types";

export const dynamic = "force-dynamic";

interface SupplierProfilePageProps {
  params: Promise<{ id: string }>;
}

async function loadSupplier(id: string): Promise<SupplierWithProfile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("suppliers")
    .select(
      "*, profile:profiles!suppliers_id_fkey ( full_name, avatar_url, is_verified )",
    )
    .eq("id", id)
    .maybeSingle<SupplierWithProfile>();
  return data ?? null;
}

export async function generateMetadata({
  params,
}: SupplierProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  const supplier = await loadSupplier(id);
  return {
    title: supplier
      ? `${supplier.company_name} — MCG Global`
      : "Supplier — MCG Global",
  };
}

export default async function SupplierProfilePage({
  params,
}: SupplierProfilePageProps) {
  const { id } = await params;
  const supplier = await loadSupplier(id);

  if (!supplier) {
    notFound();
  }

  const isVerified = supplier.profile?.is_verified ?? false;
  const location = [supplier.city, supplier.country].filter(Boolean).join(", ");
  const contactMessage = `Hello ${supplier.company_name}, I found you on MCG Global and would like to discuss a sourcing opportunity.`;

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <nav className="mb-6 text-sm text-slate-400">
          <Link href="/suppliers" className="hover:text-slate-200">
            Suppliers
          </Link>
          <span className="px-2">/</span>
          <span className="text-slate-200">{supplier.company_name}</span>
        </nav>

        <div className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-brand-navy-400 bg-brand-navy text-2xl font-bold text-brand-orange">
                {supplier.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={supplier.logo_url}
                    alt={supplier.company_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  supplier.company_name.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    {supplier.company_name}
                  </h1>
                  {isVerified ? <VerifiedBadge size="md" /> : null}
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {supplier.category}
                  {location ? ` · ${location}` : ""}
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <StarRating rating={supplier.rating} />
                  <span className="text-sm text-slate-400">
                    {supplier.years_experience}{" "}
                    {supplier.years_experience === 1 ? "year" : "years"} of
                    experience
                  </span>
                </div>
              </div>
            </div>

            <WhatsAppButton
              number={supplier.whatsapp_number}
              message={contactMessage}
            />
          </div>

          {supplier.bio ? (
            <div className="mt-8 border-t border-brand-navy-400/60 pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                About
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                {supplier.bio}
              </p>
            </div>
          ) : null}

          <div className="mt-8 grid gap-4 border-t border-brand-navy-400/60 pt-6 sm:grid-cols-3">
            <Detail label="Category" value={supplier.category} />
            <Detail label="Location" value={location || "Not specified"} />
            <Detail
              label="Verification"
              value={isVerified ? "Verified partner" : "Not verified"}
            />
          </div>

          {!supplier.whatsapp_number ? (
            <p className="mt-6 rounded-lg border border-brand-navy-400 bg-brand-navy px-4 py-3 text-sm text-slate-400">
              This supplier hasn&apos;t published a WhatsApp contact yet.
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-brand-navy-400 bg-brand-navy p-4">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 font-medium text-slate-100">{value}</dd>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import type {
  DriverRow,
  ProductRequestRow,
  ProfileRow,
} from "@/utils/supabase/database.types";

import { DriverSpecsCard } from "./DriverSpecsCard";
import { DeliveryFeed } from "./DeliveryFeed";

export const dynamic = "force-dynamic";

export default async function DriverDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Driver record joined with the base profile (full_name, phone).
  const { data: driver } = await supabase
    .from("drivers")
    .select(
      "*, profile:profiles!drivers_id_fkey ( full_name, phone )",
    )
    .eq("id", user.id)
    .single<DriverRow & { profile: Pick<ProfileRow, "full_name" | "phone"> | null }>();

  if (!driver) {
    return <DriverProfileMissing />;
  }

  const profile = driver.profile ?? { full_name: "Driver", phone: null };

  // Available delivery feed: shipping-phase requests in the driver's city.
  let deliveries: ProductRequestRow[] = [];
  if (driver.city) {
    const { data } = await supabase
      .from("product_requests")
      .select("*")
      .eq("status", "shipping")
      .ilike("destination_city", driver.city)
      .order("created_at", { ascending: false })
      .returns<ProductRequestRow[]>();
    deliveries = data ?? [];
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Driver workspace
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Manage your availability and pick up deliveries in your city.
        </p>
      </header>

      <DriverSpecsCard driver={driver} profile={profile} />
      <DeliveryFeed city={driver.city} deliveries={deliveries} />
    </div>
  );
}

function DriverProfileMissing() {
  return (
    <div className="rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center">
      <h2 className="text-lg font-semibold text-white">
        Driver profile not found
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
        We couldn&apos;t find a driver record for your account. This is usually
        provisioned automatically on sign-up. Contact support if it persists.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-block rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
      >
        Back to dashboard
      </Link>
    </div>
  );
}

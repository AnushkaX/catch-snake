import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./DashboardClient";
import type { Catcher } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Dashboard",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: catcher } = await supabase
    .from("catchers")
    .select("*")
    .eq("user_id", user.id)
    .single<Catcher>();

  const { registered } = await searchParams;

  return (
    <DashboardClient
      user={{ email: user.email ?? "" }}
      catcher={catcher}
      justRegistered={registered === "true"}
    />
  );
}

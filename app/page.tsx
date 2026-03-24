import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import HomeClient from "@/components/HomeClient";
import type { Catcher } from "@/lib/types";
import { Shield, Search, Phone, UserPlus, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: catchers, error } = await supabase
    .from("catchers")
    .select("*")
    .order("created_at", { ascending: false });

  const catcherList: Catcher[] = catchers ?? [];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-gray-200/60 dark:border-forest-950">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950 via-bark-950 to-forest-950 opacity-0 dark:opacity-100 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-50 via-white to-forest-50 opacity-100 dark:opacity-0 pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-forest-500/5 dark:bg-forest-500/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 py-14 sm:py-20">
          {/* Emergency badge */}
          <div className="inline-flex items-center gap-2 mb-5 px-3 py-1.5 rounded-full text-xs font-semibold
            bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400
            border border-red-200/60 dark:border-red-900/40">
            <AlertTriangle size={13} className="animate-pulse" />
            Emergency service — always keep a safe distance from snakes
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
            <span className="text-5xl sm:text-6xl lg:text-7xl">🐍</span>
            <br />
            Need a{" "}
            <span className="text-forest-600 dark:text-forest-400">
              Snake Catcher
            </span>
            ?
          </h1>

          <p className="mt-4 max-w-xl text-base sm:text-lg text-gray-600 dark:text-gray-300">
            Find professional snake catchers near you — instantly. Search by
            location, filter by charge, and call directly.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <a
              href="#directory"
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm
                bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                text-white shadow-lg shadow-forest-500/20 transition-colors"
            >
              <Search size={16} />
              Find a Catcher Now
            </a>
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm
                border border-forest-600/40 dark:border-forest-700/50
                text-forest-700 dark:text-forest-300
                hover:bg-forest-50 dark:hover:bg-forest-950/50
                transition-colors"
            >
              <UserPlus size={16} />
              Register as Catcher
            </Link>
          </div>

          {/* Feature highlights */}
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
            {[
              { icon: Search, text: "Search by City" },
              { icon: Phone, text: "Call Directly" },
              { icon: Shield, text: "100% Free to Use" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <div className="h-9 w-9 rounded-xl bg-forest-100 dark:bg-forest-950/60 flex items-center justify-center">
                  <Icon size={16} className="text-forest-600 dark:text-forest-400" />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-sm text-red-700 dark:text-red-400">
            Unable to load catchers. Please refresh the page.
          </div>
        </div>
      )}

      {/* Directory */}
      <div id="directory">
        <HomeClient initialCatchers={catcherList} />
      </div>
    </>
  );
}

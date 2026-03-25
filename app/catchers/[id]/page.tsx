import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Phone,
  MapPin,
  Star,
  ArrowLeft,
  MessageCircle,
  Clock,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatCharge, getInitials, parseCities } from "@/lib/constants";
import type { Catcher } from "@/lib/types";

interface ProfilePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("catchers")
    .select("name, city, district")
    .eq("id", id)
    .single();

  if (!data) return { title: "Catcher Not Found" };

  return {
    title: `${data.name} — Snake Catcher in ${data.city}`,
    description: `Contact ${data.name}, a professional snake catcher serving ${data.city}, ${data.district}.`,
  };
}

export default async function CatcherProfilePage({ params }: ProfilePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: catcher } = await supabase
    .from("catchers")
    .select("*")
    .eq("id", id)
    .single<Catcher>();

  if (!catcher) notFound();

  const initials = getInitials(catcher.name);
  const chargeLabel = formatCharge(catcher.charge_type, catcher.charge_amount);
  const isFree = catcher.charge_type === "free";
  const cities = parseCities(catcher.city);
  const whatsappUrl = `https://wa.me/${catcher.phone.replace(/[^0-9]/g, "")}`;
  const joinedDate = new Date(catcher.created_at).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "long",
  });

  return (
    <div className="flex-1 bg-gray-50 dark:bg-bark-950">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-6 transition-colors"
        >
          <ArrowLeft size={15} />
          Back to directory
        </Link>

        {/* Emergency safety notice */}
        <div className="mb-5 flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-sm text-amber-800 dark:text-amber-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            <strong>Stay safe:</strong> Keep a safe distance from the snake. Do
            not attempt to handle it yourself.
          </span>
        </div>

        {/* Profile card */}
        <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-forest-950 shadow-sm overflow-hidden">
          {/* Header band */}
          <div className="bg-forest-700 dark:bg-forest-900 px-6 py-8 flex items-center gap-5">
            <div className="h-20 w-20 rounded-2xl bg-white/10 flex items-center justify-center text-white font-extrabold text-2xl select-none shadow-lg">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-white truncate">
                {catcher.name}
              </h1>
              <div className="flex items-start gap-1.5 mt-1 text-forest-200">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                <span className="text-sm">
                  {cities.join(", ")} · {catcher.district}, {catcher.province}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    isFree
                      ? "bg-forest-500/30 text-forest-100"
                      : "bg-safety-500/30 text-safety-200"
                  }`}
                >
                  {chargeLabel}
                </span>
                {catcher.is_available ? (
                  <span className="flex items-center gap-1.5 text-xs text-forest-200">
                    <span className="inline-block h-2 w-2 rounded-full bg-green-400 pulse-dot" />
                    Available Now
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-forest-300">
                    <span className="inline-block h-2 w-2 rounded-full bg-gray-400" />
                    Currently Busy
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Call to action — the big primary action */}
          <div className="p-5 border-b border-gray-100 dark:border-forest-950">
            <a
              href={`tel:${catcher.phone}`}
              className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl text-lg font-bold
                bg-green-600 hover:bg-green-700 active:bg-green-800
                text-white shadow-lg shadow-green-500/30
                transition-all active:scale-[0.98]"
            >
              <Phone size={22} fill="currentColor" />
              Call Now — {catcher.phone}
            </a>
          </div>

          {/* WhatsApp */}
          <div className="px-5 pt-4 pb-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl text-sm font-semibold
                bg-[#25D366] hover:bg-[#20ba59] text-white
                transition-colors"
            >
              <MessageCircle size={18} />
              Message on WhatsApp
            </a>
          </div>

          {/* Details grid */}
          <div className="px-5 py-4 grid grid-cols-2 gap-4">
            <DetailCard
              icon={<Star size={16} className="text-safety-500" fill="currentColor" />}
              label="Experience"
              value={`${catcher.experience_years} year${catcher.experience_years !== 1 ? "s" : ""}`}
            />
            <DetailCard
              icon={<Shield size={16} className="text-forest-500 dark:text-forest-400" />}
              label="Service Charge"
              value={chargeLabel}
              valueClass={isFree ? "text-forest-600 dark:text-forest-400 font-bold" : ""}
            />
            <DetailCard
              icon={<MapPin size={16} className="text-forest-500 dark:text-forest-400" />}
              label="Service Area"
              value={`${cities.join(", ")} (${catcher.district})`}
            />
            <DetailCard
              icon={<Clock size={16} className="text-gray-400" />}
              label="Member Since"
              value={joinedDate}
            />
          </div>

          {/* Bio */}
          {catcher.bio && (
            <div className="px-5 pb-5">
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-forest-950/20 border border-gray-100 dark:border-forest-950">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                  About
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {catcher.bio}
                </p>
              </div>
            </div>
          )}

          {/* Coverage note */}
          <div className="px-5 pb-6">
            <p className="text-center text-xs text-gray-400 dark:text-gray-500">
              Serving {catcher.city} and surrounding areas in {catcher.district} District
            </p>
          </div>
        </div>

        {/* Share hint */}
        <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
          Share this profile URL with someone who needs help quickly
        </p>
      </div>
    </div>
  );
}

function DetailCard({
  icon,
  label,
  value,
  valueClass = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-gray-50 dark:bg-forest-950/20 border border-gray-100 dark:border-forest-950">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
          {label}
        </span>
      </div>
      <p
        className={`text-sm font-semibold text-gray-800 dark:text-gray-200 ${valueClass}`}
      >
        {value}
      </p>
    </div>
  );
}

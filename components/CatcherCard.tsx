import Link from "next/link";
import { MapPin, Star, Phone } from "lucide-react";
import type { Catcher } from "@/lib/types";
import { formatCharge, getInitials, parseCities } from "@/lib/constants";

interface CatcherCardProps {
  catcher: Catcher;
}

export function CatcherCard({ catcher }: CatcherCardProps) {
  const initials = getInitials(catcher.name);
  const chargeLabel = formatCharge(catcher.charge_type, catcher.charge_amount);
  const isFree = catcher.charge_type === "free";
  const cities = parseCities(catcher.city);

  return (
    <article className="group relative flex flex-col rounded-2xl border border-forest-200/60 dark:border-forest-900/50
      bg-white dark:bg-bark-950
      hover:border-forest-400/60 dark:hover:border-forest-700/60
      hover:shadow-lg hover:shadow-forest-500/10
      transition-all duration-200">

      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Header row */}
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="shrink-0 h-12 w-12 rounded-xl bg-forest-700 dark:bg-forest-800 flex items-center justify-center
            text-white font-bold text-base select-none shadow-sm">
            {initials}
          </div>

          {/* Name + charge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm sm:text-base truncate leading-tight">
                {catcher.name}
              </h3>
              <span
                className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                  isFree
                    ? "bg-forest-100 text-forest-800 dark:bg-forest-900/60 dark:text-forest-300"
                    : "bg-safety-100 text-safety-700 dark:bg-safety-900/30 dark:text-safety-400"
                }`}
              >
                {chargeLabel}
              </span>
            </div>

            {/* Location */}
            <div className="flex items-start gap-1 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              <MapPin size={11} className="shrink-0 mt-0.5" />
              <span className="line-clamp-2">
                {cities.join(" · ")}, {catcher.district}
              </span>
            </div>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1 text-safety-600 dark:text-safety-500">
            <Star size={12} fill="currentColor" />
            <span className="font-medium">
              {catcher.experience_years} yr{catcher.experience_years !== 1 ? "s" : ""} exp
            </span>
          </div>

          {catcher.is_available ? (
            <div className="flex items-center gap-1 text-forest-600 dark:text-forest-400">
              <span className="inline-block h-2 w-2 rounded-full bg-forest-500 pulse-dot" />
              <span className="font-medium">Available</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500">
              <span className="inline-block h-2 w-2 rounded-full bg-gray-400" />
              <span>Busy</span>
            </div>
          )}
        </div>

        {catcher.bio && (
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
            {catcher.bio}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 flex gap-2">
        <Link
          href={`/catchers/${catcher.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold
            bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
            text-white transition-colors"
        >
          View Profile
        </Link>
        <a
          href={`tel:${catcher.phone}`}
          className="flex items-center justify-center gap-1.5 px-3 rounded-xl py-2.5 text-sm font-semibold
            bg-forest-100 hover:bg-forest-200 dark:bg-forest-900/50 dark:hover:bg-forest-900
            text-forest-700 dark:text-forest-300 transition-colors"
          aria-label={`Call ${catcher.name}`}
        >
          <Phone size={16} />
        </a>
      </div>
    </article>
  );
}

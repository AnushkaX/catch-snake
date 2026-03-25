"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X, AlertTriangle, ChevronDown } from "lucide-react";
import type { Catcher } from "@/lib/types";
import { ALL_DISTRICTS, parseCities } from "@/lib/constants";
import { CatcherCard } from "./CatcherCard";

type SortOption = "default" | "charge_asc" | "charge_free_first" | "exp_desc";

interface HomeClientProps {
  initialCatchers: Catcher[];
}

export default function HomeClient({ initialCatchers }: HomeClientProps) {
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [sort, setSort] = useState<SortOption>("default");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...initialCatchers];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (c) =>
          parseCities(c.city).some((city) => city.toLowerCase().includes(q)) ||
          c.district.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.province.toLowerCase().includes(q)
      );
    }

    if (selectedDistrict) {
      list = list.filter((c) => c.district === selectedDistrict);
    }

    if (sort === "charge_free_first") {
      list.sort((a, b) => {
        if (a.charge_type === "free" && b.charge_type !== "free") return -1;
        if (a.charge_type !== "free" && b.charge_type === "free") return 1;
        return (a.charge_amount ?? 0) - (b.charge_amount ?? 0);
      });
    } else if (sort === "charge_asc") {
      list.sort((a, b) => {
        const aVal = a.charge_type === "free" ? 0 : (a.charge_amount ?? 999999);
        const bVal = b.charge_type === "free" ? 0 : (b.charge_amount ?? 999999);
        return aVal - bVal;
      });
    } else if (sort === "exp_desc") {
      list.sort((a, b) => b.experience_years - a.experience_years);
    }

    return list;
  }, [initialCatchers, search, selectedDistrict, sort]);

  const hasActiveFilters = search || selectedDistrict || sort !== "default";

  function clearFilters() {
    setSearch("");
    setSelectedDistrict("");
    setSort("default");
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      {/* Section heading */}
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
          Find a Snake Catcher
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {initialCatchers.length} registered catcher{initialCatchers.length !== 1 ? "s" : ""} available across Sri Lanka
        </p>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        {/* Search input */}
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, city or district..."
            className="w-full pl-9 pr-4 py-3 rounded-lg text-sm
              bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
              text-gray-900 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500
              transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter toggle (mobile) / inline (desktop) */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="sm:hidden flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium
            border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-800/60
            text-gray-700 dark:text-gray-300
            hover:bg-gray-50 dark:hover:bg-gray-700/60 transition-colors"
        >
          <SlidersHorizontal size={16} />
          Filters
          {hasActiveFilters && (
            <span className="h-2 w-2 rounded-full bg-forest-500 ml-0.5" />
          )}
        </button>

        {/* Desktop filters */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="pl-3 pr-9 py-3 rounded-lg text-sm appearance-none
                bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500
                transition-colors cursor-pointer"
            >
              <option value="">All Districts</option>
              {ALL_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
          </div>

          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="pl-3 pr-9 py-3 rounded-lg text-sm appearance-none
                bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500
                transition-colors cursor-pointer"
            >
              <option value="default">Sort: Default</option>
              <option value="charge_free_first">Free First</option>
              <option value="charge_asc">Lowest Charge</option>
              <option value="exp_desc">Most Experienced</option>
            </select>
            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
          </div>
        </div>
      </div>

      {/* Mobile filter panel */}
      {showFilters && (
        <div className="sm:hidden mb-4 p-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col gap-3">
          <div className="relative">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full pl-3 pr-9 py-3 rounded-lg text-sm appearance-none
                bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                focus:outline-none focus:ring-2 focus:ring-forest-500/40"
            >
              <option value="">All Districts</option>
              {ALL_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
          </div>
          <div className="relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="w-full pl-3 pr-9 py-3 rounded-lg text-sm appearance-none
              bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
              text-gray-700 dark:text-gray-300
              focus:outline-none focus:ring-2 focus:ring-forest-500/40"
          >
            <option value="default">Sort: Default</option>
            <option value="charge_free_first">Free First</option>
            <option value="charge_asc">Lowest Charge</option>
            <option value="exp_desc">Most Experienced</option>
          </select>
          <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-xs text-gray-500 dark:text-gray-400">Filters:</span>
          {selectedDistrict && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-forest-100 text-forest-800 dark:bg-forest-900/60 dark:text-forest-300">
              {selectedDistrict}
              <button onClick={() => setSelectedDistrict("")} className="ml-0.5">
                <X size={11} />
              </button>
            </span>
          )}
          {sort !== "default" && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-safety-100 text-safety-700 dark:bg-safety-900/30 dark:text-safety-400">
              {sort === "charge_free_first" ? "Free First" : sort === "charge_asc" ? "Lowest Charge" : "Most Experienced"}
              <button onClick={() => setSort("default")} className="ml-0.5">
                <X size={11} />
              </button>
            </span>
          )}
          <button
            onClick={clearFilters}
            className="text-xs text-gray-500 dark:text-gray-400 underline hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gray-100 dark:bg-forest-950/50 flex items-center justify-center">
            <AlertTriangle size={28} className="text-gray-400 dark:text-gray-500" />
          </div>
          <div>
            <p className="font-semibold text-gray-700 dark:text-gray-300">No catchers found</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Try adjusting your search or{" "}
              <button onClick={clearFilters} className="text-forest-600 dark:text-forest-400 underline">
                clear all filters
              </button>
            </p>
          </div>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
            Showing {filtered.length} of {initialCatchers.length} catchers
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((catcher) => (
              <CatcherCard key={catcher.id} catcher={catcher} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

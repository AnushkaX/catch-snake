"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Phone,
  MapPin,
  Star,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  SRI_LANKA_PROVINCES,
  getDistrictsByProvince,
  getInitials,
  formatCharge,
  parseCities,
  joinCities,
} from "@/lib/constants";
import { CitiesInput } from "@/components/CitiesInput";
import type { RegistrationFormData } from "@/lib/types";

const TOTAL_STEPS = 5;

const STEP_LABELS = [
  "Account",
  "Personal",
  "Location",
  "Experience",
  "Review",
];

const STEP_ICONS = [User, Phone, MapPin, Star, CheckCircle2];

const INITIAL_DATA: RegistrationFormData = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  phone: "",
  province: "",
  district: "",
  city: "",
  experience_years: 0,
  charge_type: "free",
  charge_amount: "",
  bio: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [bootstrapping, setBootstrapping] = useState(true);
  /** Logged in without a catcher row — skip account step, insert profile only */
  const [existingUser, setExistingUser] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<RegistrationFormData>(INITIAL_DATA);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const sb = createClient();

    (async () => {
      const {
        data: { user },
      } = await sb.auth.getUser();

      if (cancelled) return;

      if (user) {
        const { data: existing } = await sb
          .from("catchers")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (cancelled) return;

        if (existing) {
          router.replace("/dashboard");
          return;
        }

        setExistingUser(true);
        setStep(2);
        if (user.email) {
          setForm((prev) => ({ ...prev, email: user.email ?? "" }));
        }
      }

      setBootstrapping(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function update(field: keyof RegistrationFormData, value: string | number) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Reset district when province changes
      if (field === "province") next.district = "";
      return next;
    });
    setError(null);
  }

  function validateStep(): string | null {
    if (step === 1) {
      if (!form.email.trim()) return "Email is required.";
      if (!/\S+@\S+\.\S+/.test(form.email)) return "Enter a valid email address.";
      if (form.password.length < 8) return "Password must be at least 8 characters.";
      if (form.password !== form.confirmPassword) return "Passwords do not match.";
    }
    if (step === 2) {
      if (!form.name.trim() || form.name.trim().length < 2)
        return "Full name must be at least 2 characters.";
      if (!form.phone.trim()) return "Phone number is required.";
      if (!/^[+]?[\d\s\-()]{7,15}$/.test(form.phone.trim()))
        return "Enter a valid phone number.";
    }
    if (step === 3) {
      if (!form.province) return "Please select a province.";
      if (!form.district) return "Please select a district.";
      if (parseCities(form.city).length === 0) return "Add at least one city or town.";
    }
    if (step === 4) {
      if (form.experience_years < 0 || form.experience_years > 50)
        return "Experience must be between 0 and 50 years.";
      if (form.charge_type === "paid") {
        const amt = parseFloat(form.charge_amount);
        if (!form.charge_amount || isNaN(amt) || amt <= 0)
          return "Please enter a valid service charge amount.";
      }
    }
    return null;
  }

  function handleNext() {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => s + 1);
  }

  async function insertCatcherProfile(userId: string) {
    const { error: insertError } = await supabase.from("catchers").insert({
      user_id: userId,
      name: form.name.trim(),
      phone: form.phone.trim(),
      province: form.province,
      district: form.district,
      city: form.city.trim(),
      experience_years: Number(form.experience_years),
      charge_type: form.charge_type,
      charge_amount:
        form.charge_type === "paid" ? parseFloat(form.charge_amount) : null,
      bio: form.bio.trim() || null,
      is_available: true,
    });

    if (insertError) {
      const msg = insertError.message ?? String(insertError);
      if (msg.toLowerCase().includes("relation") || msg.includes("404")) {
        throw new Error(
          "Database table not found. Please run the SQL schema in your Supabase project first (see supabase/schema.sql)."
        );
      }
      throw insertError;
    }
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user: sessionUser },
      } = await supabase.auth.getUser();

      // Already signed in (e.g. removed listing earlier) — only insert profile
      if (sessionUser) {
        await insertCatcherProfile(sessionUser.id);
        router.push("/dashboard?registered=true");
        return;
      }

      // 1. Create auth account
      const { data: authData, error: signUpError } =
        await supabase.auth.signUp({
          email: form.email,
          password: form.password,
        });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("Failed to create account. Please try again.");

      // 2. If email confirmation is required, Supabase won't create a session
      //    immediately, which means RLS will block the insert. Sign in explicitly
      //    to get a live session before writing to the database.
      if (!authData.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

        if (signInError) {
          throw new Error(
            "A confirmation email has been sent to " +
              form.email +
              ". Please confirm your email address, then sign in to complete your profile."
          );
        }
      }

      await insertCatcherProfile(authData.user.id);

      router.push("/dashboard?registered=true");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const districts = getDistrictsByProvince(form.province);

  const stepMeta = existingUser
    ? STEP_LABELS.slice(1).map((label, i) => ({
        label,
        icon: STEP_ICONS[i + 1],
        stepNum: i + 2,
      }))
    : STEP_LABELS.map((label, i) => ({
        label,
        icon: STEP_ICONS[i],
        stepNum: i + 1,
      }));

  const displayStepTotal = existingUser ? 4 : TOTAL_STEPS;
  const displayStepIndex = existingUser ? step - 1 : step;
  const progress =
    displayStepTotal > 1
      ? ((displayStepIndex - 1) / (displayStepTotal - 1)) * 100
      : 100;

  if (bootstrapping) {
    return (
      <div className="flex-1 bg-gray-50 dark:bg-bark-950 flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-forest-500" size={32} />
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 dark:bg-bark-950 flex flex-col items-center justify-start py-8 px-4 overflow-x-hidden">
      <div className="w-full max-w-lg min-w-0">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl select-none">
            🐍
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {existingUser
              ? "Add your catcher listing"
              : "Register as a Snake Catcher"}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {existingUser
              ? "You’re signed in — fill in your details to appear in the directory again."
              : "Join the directory and help people in your area"}
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-1 mb-3">
            {stepMeta.map(({ label, icon: Icon, stepNum }) => {
              const isActive = stepNum === step;
              const isDone = stepNum < step;
              return (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 flex-1 min-w-0"
                >
                  <div
                    className={`h-7 w-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold transition-all
                      ${isDone
                        ? "bg-forest-600 dark:bg-forest-700 text-white"
                        : isActive
                        ? "bg-forest-500 dark:bg-forest-600 text-white ring-2 ring-forest-500/30"
                        : "bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500"
                      }`}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : <Icon size={13} />}
                  </div>
                  <span
                    className={`hidden sm:block text-xs font-medium truncate transition-colors
                      ${isActive || isDone
                        ? "text-forest-700 dark:text-forest-400"
                        : "text-gray-400 dark:text-gray-600"
                      }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-forest-500 dark:bg-forest-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-right text-xs text-gray-400 dark:text-gray-500 mt-1">
            Step {displayStepIndex} of {displayStepTotal}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-forest-950 shadow-sm p-4 sm:p-6 min-w-0 overflow-hidden">
          {/* Error */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-sm text-red-700 dark:text-red-400">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Step 1: Account Setup */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Create Your Account
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Already have an account?{" "}
                <Link href="/login" className="text-forest-600 dark:text-forest-400 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {/* Step 2: Personal Info */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Personal Information
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="e.g. +94 77 123 4567"
                  autoComplete="tel"
                  className={inputClass}
                />
                <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  This will be publicly displayed for people to call you.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Location */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Your Location
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Province
                </label>
                <div className="relative">
                  <select
                    value={form.province}
                    onChange={(e) => update("province", e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select Province</option>
                    {SRI_LANKA_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  District
                </label>
                <div className="relative">
                  <select
                    value={form.district}
                    onChange={(e) => update("district", e.target.value)}
                    disabled={!form.province}
                    className={selectClass}
                  >
                    <option value="">
                      {form.province ? "Select District" : "Select Province first"}
                    </option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Cities / Towns Covered
                </label>
                <CitiesInput
                  cities={parseCities(form.city)}
                  onChange={(cities) => update("city", joinCities(cities))}
                  placeholder="Type a city and press Enter"
                />
                <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  Add all towns you serve. Press <kbd className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-700 font-mono text-xs">Enter</kbd> or <kbd className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-700 font-mono text-xs">,</kbd> after each one.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Experience & Charges */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Experience & Service Charge
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={form.experience_years}
                  onChange={(e) => update("experience_years", parseInt(e.target.value) || 0)}
                  min={0}
                  max={50}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Service Charge
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["free", "paid"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => update("charge_type", type)}
                      className={`py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        form.charge_type === type
                          ? type === "free"
                            ? "border-forest-500 bg-forest-50 dark:bg-forest-950/60 text-forest-700 dark:text-forest-300"
                            : "border-safety-500 bg-safety-50 dark:bg-safety-950/30 text-safety-700 dark:text-safety-400"
                          : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      {type === "free" ? "🙌 Free Service" : "💰 Paid Service"}
                    </button>
                  ))}
                </div>
              </div>

              {form.charge_type === "paid" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Charge Amount (LKR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400 pointer-events-none select-none">
                      LKR
                    </span>
                    <input
                      type="number"
                      value={form.charge_amount}
                      onChange={(e) => update("charge_amount", e.target.value)}
                      placeholder="e.g. 2500"
                      min={1}
                      className={`${inputClass} pl-12`}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Short Bio{" "}
                  <span className="text-gray-400 dark:text-gray-500 font-normal">
                    (optional)
                  </span>
                </label>
                <textarea
                  value={form.bio}
                  onChange={(e) => update("bio", e.target.value)}
                  placeholder="Tell people about your experience, areas covered, or certifications..."
                  rows={3}
                  maxLength={300}
                  className={`${inputClass} resize-none`}
                />
                <p className="mt-1 text-right text-xs text-gray-400 dark:text-gray-500">
                  {form.bio.length}/300
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Review Your Profile
              </h2>

              {/* Preview card */}
              <div className="rounded-2xl border border-forest-200 dark:border-forest-900/50 bg-forest-50/50 dark:bg-forest-950/20 p-5">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-xl bg-forest-700 dark:bg-forest-800 flex items-center justify-center text-white font-bold text-lg select-none">
                    {getInitials(form.name)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-gray-100">
                      {form.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {parseCities(form.city)[0]}, {form.district}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-sm min-w-0">
                  <ReviewField label="Province" value={form.province} />
                  <ReviewField label="District" value={form.district} />
                  <ReviewField label="Areas" value={parseCities(form.city).join(", ")} />
                  <ReviewField label="Phone" value={form.phone} />
                  <ReviewField
                    label="Experience"
                    value={`${form.experience_years} yr${form.experience_years !== 1 ? "s" : ""}`}
                  />
                  <ReviewField
                    label="Charge"
                    value={formatCharge(
                      form.charge_type,
                      form.charge_type === "paid" ? parseFloat(form.charge_amount) : null
                    )}
                    highlight={form.charge_type === "free"}
                  />
                </div>

                {form.bio && (
                  <div className="mt-3 pt-3 border-t border-forest-200 dark:border-forest-900/50">
                    <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Bio</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{form.bio}</p>
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                By registering, you agree that your name, phone number, and
                location will be publicly visible in the directory.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-4 flex gap-3">
          {step > 2 && (
            <button
              type="button"
              onClick={() => { setError(null); setStep((s) => s - 1); }}
              disabled={loading}
              className="flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-medium
                border border-gray-200 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                hover:bg-gray-50 dark:hover:bg-gray-800
                disabled:opacity-50 transition-colors"
            >
              <ChevronLeft size={16} />
              Back
            </button>
          )}
          {step === 2 && existingUser && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-medium
                border border-gray-200 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ChevronLeft size={16} />
              Dashboard
            </Link>
          )}
          {step === 2 && !existingUser && (
            <button
              type="button"
              onClick={() => { setError(null); setStep(1); }}
              disabled={loading}
              className="flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-medium
                border border-gray-200 dark:border-gray-700
                text-gray-700 dark:text-gray-300
                hover:bg-gray-50 dark:hover:bg-gray-800
                disabled:opacity-50 transition-colors"
            >
              <ChevronLeft size={16} />
              Back
            </button>
          )}

          {step < TOTAL_STEPS ? (
            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl text-sm font-semibold
                bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                text-white shadow-sm transition-colors"
            >
              Continue
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold
                bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                text-white shadow-sm disabled:opacity-70 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating your profile...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  {existingUser ? "Create listing" : "Create Profile & Register"}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Small helpers ─────────────────────────────────────────────────────────────

function ReviewField({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
      <p
        className={`text-sm font-medium truncate ${
          highlight
            ? "text-forest-600 dark:text-forest-400"
            : "text-gray-800 dark:text-gray-200"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

const inputClass =
  "w-full px-3.5 py-3 rounded-lg text-sm bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500 dark:focus:border-forest-500 transition-colors";

const selectClass =
  "w-full pl-3.5 pr-9 py-3 rounded-lg text-sm appearance-none bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500 dark:focus:border-forest-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

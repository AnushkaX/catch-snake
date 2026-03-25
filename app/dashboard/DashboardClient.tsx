"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Star,
  Phone,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  UserPlus,
  ChevronDown,
  X,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatCharge, getInitials, SRI_LANKA_PROVINCES, getDistrictsByProvince, parseCities, joinCities } from "@/lib/constants";
import { CitiesInput } from "@/components/CitiesInput";
import type { Catcher, RegistrationFormData } from "@/lib/types";

interface DashboardClientProps {
  user: { email: string };
  catcher: Catcher | null;
  justRegistered?: boolean;
}

export default function DashboardClient({
  user,
  catcher: initialCatcher,
  justRegistered,
}: DashboardClientProps) {
  const router = useRouter();
  const supabase = createClient();

  const [catcher, setCatcher] = useState<Catcher | null>(initialCatcher);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRegisteredBanner, setShowRegisteredBanner] = useState(!!justRegistered);
  // Capture the initial value in a ref so the effect deps array is always []
  const hadBannerOnMount = useRef(!!justRegistered);

  const [editForm, setEditForm] = useState<Partial<RegistrationFormData>>({});

  // Change password state
  const [showChangePw, setShowChangePw] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  // Auto-dismiss the registration banner after 5 s (runs once on mount only).
  useEffect(() => {
    if (!hadBannerOnMount.current) return;
    const t = setTimeout(() => setShowRegisteredBanner(false), 5000);
    return () => clearTimeout(t);
  }, []);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    if (newPassword.length < 8) { setPwError("Password must be at least 8 characters."); return; }
    if (newPassword !== confirmPassword) { setPwError("Passwords do not match."); return; }

    setPwLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    setPwLoading(false);

    if (updateError) { setPwError(updateError.message); return; }

    setPwSuccess(true);
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => { setPwSuccess(false); setShowChangePw(false); }, 3000);
  }

  function startEdit() {
    if (!catcher) return;
    setEditForm({
      name: catcher.name,
      phone: catcher.phone,
      province: catcher.province,
      district: catcher.district,
      city: catcher.city,
      experience_years: catcher.experience_years,
      charge_type: catcher.charge_type,
      charge_amount: catcher.charge_amount?.toString() ?? "",
      bio: catcher.bio ?? "",
    });
    setEditing(true);
    setError(null);
  }

  function updateEdit(field: keyof RegistrationFormData, value: string | number) {
    setEditForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "province") next.district = "";
      return next;
    });
  }

  async function handleSave() {
    if (!catcher) return;
    setSaving(true);
    setError(null);

    const { data, error: updateError } = await supabase
      .from("catchers")
      .update({
        name: editForm.name?.trim(),
        phone: editForm.phone?.trim(),
        province: editForm.province,
        district: editForm.district,
        city: editForm.city?.trim(),
        experience_years: Number(editForm.experience_years),
        charge_type: editForm.charge_type,
        charge_amount:
          editForm.charge_type === "paid"
            ? parseFloat(editForm.charge_amount ?? "0")
            : null,
        bio: editForm.bio?.trim() || null,
      })
      .eq("id", catcher.id)
      .select()
      .single<Catcher>();

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setCatcher(data);
    setEditing(false);
    setSuccess("Profile updated successfully.");
    setTimeout(() => setSuccess(null), 4000);
  }

  async function handleToggleAvailability() {
    if (!catcher) return;
    setToggling(true);

    const { data, error: toggleError } = await supabase
      .from("catchers")
      .update({ is_available: !catcher.is_available })
      .eq("id", catcher.id)
      .select()
      .single<Catcher>();

    setToggling(false);

    if (toggleError) {
      setError(toggleError.message);
      return;
    }

    setCatcher(data);
  }

  async function handleDelete() {
    if (!catcher) return;
    setDeleting(true);

    const { error: deleteError } = await supabase
      .from("catchers")
      .delete()
      .eq("id", catcher.id);

    if (deleteError) {
      setDeleting(false);
      setError(deleteError.message);
      setShowDeleteConfirm(false);
      return;
    }

    setCatcher(null);
    setShowDeleteConfirm(false);
    setDeleting(false);
    setShowRegisteredBanner(false);
    setSuccess("Your listing has been removed from the directory.");
  }

  const districts = getDistrictsByProvince(editForm.province ?? "");
  const chargeLabel = catcher
    ? formatCharge(catcher.charge_type, catcher.charge_amount)
    : "";

  return (
    <div className="flex-1 bg-gray-50 dark:bg-bark-950">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            My Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {user.email}
          </p>
        </div>

        {/* Welcome toast — auto-dismisses after 5 s */}
        {showRegisteredBanner && (
          <div className="mb-5 flex items-center gap-2.5 p-4 rounded-xl bg-forest-50 dark:bg-forest-950/40 border border-forest-200 dark:border-forest-900/50 text-sm text-forest-800 dark:text-forest-300">
            <CheckCircle2 size={16} className="text-forest-600 dark:text-forest-400 shrink-0" />
            <span className="flex-1">
              <strong>Registration successful!</strong> Your listing is now live in the directory.
            </span>
            <button
              onClick={() => setShowRegisteredBanner(false)}
              className="shrink-0 text-forest-500 hover:text-forest-700 dark:hover:text-forest-300 transition-colors"
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Success/error notifications */}
        {success && (
          <div className="mb-4 flex items-center gap-2.5 p-3.5 rounded-xl bg-forest-50 dark:bg-forest-950/40 border border-forest-200 dark:border-forest-900/40 text-sm text-forest-800 dark:text-forest-300">
            <CheckCircle2 size={15} className="shrink-0" />
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-sm text-red-700 dark:text-red-400">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* No profile yet */}
        {!catcher && !editing && (
          <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-forest-950 shadow-sm p-8 text-center">
            <div className="h-16 w-16 rounded-2xl bg-forest-100 dark:bg-forest-950/60 flex items-center justify-center mx-auto mb-4">
              <UserPlus size={28} className="text-forest-600 dark:text-forest-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              No listing yet
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              You haven&apos;t created your catcher profile yet. Register now
              to appear in the directory.
            </p>
            <Link
              href="/register"
              className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold
                bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                text-white transition-colors"
            >
              <UserPlus size={16} />
              Create Catcher Profile
            </Link>
          </div>
        )}

        {/* Profile exists */}
        {catcher && !editing && (
          <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-forest-950 shadow-sm overflow-hidden">
            {/* Profile header */}
            <div className="bg-forest-700 dark:bg-forest-900 px-5 py-5 flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 rounded-xl bg-white/10 flex items-center justify-center text-white font-bold text-lg select-none">
                {getInitials(catcher.name)}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-lg text-white truncate">
                  {catcher.name}
                </h2>
                <div className="flex items-start gap-1 text-forest-200 text-sm">
                  <MapPin size={13} className="mt-0.5 shrink-0" />
                  <span className="line-clamp-2">{parseCities(catcher.city).join(", ")} · {catcher.district}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={startEdit}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                    bg-white/15 hover:bg-white/25 text-white transition-colors"
                >
                  <Edit3 size={13} />
                  Edit
                </button>
                <Link
                  href={`/catchers/${catcher.id}`}
                  target="_blank"
                  className="flex items-center gap-1 text-xs text-forest-200 hover:text-white transition-colors"
                >
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>

            {/* Availability toggle */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-forest-950 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  Availability Status
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  {catcher.is_available
                    ? "You appear as available in the directory"
                    : "You're marked as busy / unavailable"}
                </p>
              </div>
              <button
                onClick={handleToggleAvailability}
                disabled={toggling}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  hover:bg-gray-100 dark:hover:bg-forest-950/50 disabled:opacity-50"
              >
                {toggling ? (
                  <Loader2 size={18} className="animate-spin text-gray-400" />
                ) : catcher.is_available ? (
                  <ToggleRight size={24} className="text-forest-500" />
                ) : (
                  <ToggleLeft size={24} className="text-gray-400" />
                )}
                <span className={catcher.is_available ? "text-forest-600 dark:text-forest-400" : "text-gray-500"}>
                  {catcher.is_available ? "Available" : "Unavailable"}
                </span>
              </button>
            </div>

            {/* Details */}
            <div className="px-6 py-4 grid grid-cols-2 gap-4">
              <DetailRow label="Phone" value={catcher.phone} icon={<Phone size={14} className="text-gray-400" />} />
              <DetailRow label="Experience" value={`${catcher.experience_years} years`} icon={<Star size={14} className="text-safety-500" fill="currentColor" />} />
              <DetailRow label="Province" value={catcher.province} icon={<MapPin size={14} className="text-gray-400" />} />
              <DetailRow label="Service Charge" value={chargeLabel} highlight={catcher.charge_type === "free"} icon={null} />
            </div>

            {catcher.bio && (
              <div className="px-6 pb-4">
                <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Bio</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{catcher.bio}</p>
              </div>
            )}

            {/* Actions */}
            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={startEdit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                  border border-forest-600/40 dark:border-forest-700/50
                  text-forest-700 dark:text-forest-300
                  hover:bg-forest-50 dark:hover:bg-forest-950/50
                  transition-colors"
              >
                <Edit3 size={15} />
                Edit Profile
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                  border border-red-200 dark:border-red-900/40
                  text-red-600 dark:text-red-400
                  hover:bg-red-50 dark:hover:bg-red-950/30
                  transition-colors"
              >
                <Trash2 size={15} />
                Remove Listing
              </button>
            </div>
          </div>
        )}

        {/* Edit form */}
        {editing && catcher && (
          <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-forest-950 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-5">
              Edit Your Profile
            </h2>

            <div className="space-y-4">
              <Field label="Full Name">
                <input type="text" value={editForm.name ?? ""} onChange={(e) => updateEdit("name", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Phone Number">
                <input type="tel" value={editForm.phone ?? ""} onChange={(e) => updateEdit("phone", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Province">
                <div className="relative">
                  <select value={editForm.province ?? ""} onChange={(e) => updateEdit("province", e.target.value)} className={selectClass}>
                    <option value="">Select Province</option>
                    {SRI_LANKA_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
                </div>
              </Field>
              <Field label="District">
                <div className="relative">
                  <select value={editForm.district ?? ""} onChange={(e) => updateEdit("district", e.target.value)} disabled={!editForm.province} className={selectClass}>
                    <option value="">{editForm.province ? "Select District" : "Select Province first"}</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-gray-500" />
                </div>
              </Field>
              <Field label="Cities / Towns Covered">
                <CitiesInput
                  cities={parseCities(editForm.city ?? "")}
                  onChange={(cities) => updateEdit("city", joinCities(cities))}
                />
                <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  Press <kbd className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-700 font-mono text-xs">Enter</kbd> or <kbd className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-700 font-mono text-xs">,</kbd> after each city.
                </p>
              </Field>
              <Field label="Years of Experience">
                <input type="number" value={editForm.experience_years ?? 0} onChange={(e) => updateEdit("experience_years", parseInt(e.target.value) || 0)} min={0} max={50} className={inputClass} />
              </Field>
              <Field label="Service Charge">
                <div className="grid grid-cols-2 gap-3">
                  {(["free", "paid"] as const).map((type) => (
                    <button key={type} type="button" onClick={() => updateEdit("charge_type", type)}
                      className={`py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                        editForm.charge_type === type
                          ? "border-forest-500 bg-forest-50 dark:bg-forest-950/60 text-forest-700 dark:text-forest-300"
                          : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400"
                      }`}>
                      {type === "free" ? "Free" : "Paid"}
                    </button>
                  ))}
                </div>
              </Field>
              {editForm.charge_type === "paid" && (
                <Field label="Charge Amount (LKR)">
                  <input type="number" value={editForm.charge_amount ?? ""} onChange={(e) => updateEdit("charge_amount", e.target.value)} min={1} className={inputClass} />
                </Field>
              )}
              <Field label="Bio (optional)">
                <textarea value={editForm.bio ?? ""} onChange={(e) => updateEdit("bio", e.target.value)} rows={3} maxLength={300} className={`${inputClass} resize-none`} />
              </Field>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setEditing(false); setError(null); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                  bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                  text-white disabled:opacity-70 transition-colors"
              >
                {saving ? (
                  <><Loader2 size={15} className="animate-spin" />Saving...</>
                ) : (
                  <><CheckCircle2 size={15} />Save Changes</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Change password card */}
        <div className="mt-4 rounded-2xl border border-gray-200 dark:border-forest-950 bg-white dark:bg-bark-900 overflow-hidden">
          <button
            onClick={() => { setShowChangePw(!showChangePw); setPwError(null); setPwSuccess(false); }}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <span className="flex items-center gap-2">
              <KeyRound size={16} className="text-gray-400 dark:text-gray-500" />
              Change Password
            </span>
            <ChevronDown
              size={15}
              className={`text-gray-400 transition-transform duration-200 ${showChangePw ? "rotate-180" : ""}`}
            />
          </button>

          {showChangePw && (
            <form onSubmit={handleChangePassword} className="px-5 pb-5 space-y-4 border-t border-gray-100 dark:border-gray-800 pt-4">
              {pwError && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-sm text-red-700 dark:text-red-400">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {pwError}
                </div>
              )}
              {pwSuccess && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-forest-50 dark:bg-forest-950/40 border border-forest-200 dark:border-forest-900/50 text-sm text-forest-700 dark:text-forest-400">
                  <CheckCircle2 size={15} />
                  Password updated successfully!
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    className={`${inputClass} pr-10`}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showCpw ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your new password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-10`}
                  />
                  <button type="button" onClick={() => setShowCpw(!showCpw)} tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {showCpw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                  bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                  text-white disabled:opacity-70 transition-colors"
              >
                {pwLoading ? (
                  <><Loader2 size={15} className="animate-spin" />Updating…</>
                ) : (
                  <><KeyRound size={15} />Update Password</>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Delete confirm modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/60 dark:bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-bark-900 rounded-2xl border border-gray-200 dark:border-red-950 shadow-xl p-6 max-w-sm w-full">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
                Remove your listing?
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                This will permanently remove your profile from the directory.
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  Keep Listing
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white disabled:opacity-70 transition-colors"
                >
                  {deleting ? (
                    <><Loader2 size={15} className="animate-spin" />Removing...</>
                  ) : (
                    <><Trash2 size={15} />Yes, Remove</>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-0.5">
        {icon}
        <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
      </div>
      <p className={`text-sm font-semibold ${highlight ? "text-forest-600 dark:text-forest-400" : "text-gray-800 dark:text-gray-200"}`}>
        {value}
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full px-3.5 py-3 rounded-lg text-sm bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500 dark:focus:border-forest-500 transition-colors";

const selectClass =
  "w-full pl-3.5 pr-9 py-3 rounded-lg text-sm appearance-none bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-forest-500/40 focus:border-forest-500 dark:focus:border-forest-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

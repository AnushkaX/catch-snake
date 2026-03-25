export interface Province {
  name: string;
  districts: string[];
}

export const SRI_LANKA_PROVINCES: Province[] = [
  {
    name: "Western Province",
    districts: ["Colombo", "Gampaha", "Kalutara"],
  },
  {
    name: "Central Province",
    districts: ["Kandy", "Matale", "Nuwara Eliya"],
  },
  {
    name: "Southern Province",
    districts: ["Galle", "Matara", "Hambantota"],
  },
  {
    name: "Northern Province",
    districts: ["Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu"],
  },
  {
    name: "Eastern Province",
    districts: ["Batticaloa", "Ampara", "Trincomalee"],
  },
  {
    name: "North Western Province",
    districts: ["Kurunegala", "Puttalam"],
  },
  {
    name: "North Central Province",
    districts: ["Anuradhapura", "Polonnaruwa"],
  },
  {
    name: "Uva Province",
    districts: ["Badulla", "Monaragala"],
  },
  {
    name: "Sabaragamuwa Province",
    districts: ["Ratnapura", "Kegalle"],
  },
];

export const ALL_DISTRICTS = SRI_LANKA_PROVINCES.flatMap((p) => p.districts).sort();

export const ALL_PROVINCES = SRI_LANKA_PROVINCES.map((p) => p.name);

export function getDistrictsByProvince(province: string): string[] {
  return SRI_LANKA_PROVINCES.find((p) => p.name === province)?.districts ?? [];
}

export function formatCharge(type: string, amount: number | null): string {
  if (type === "free") return "FREE";
  if (!amount) return "Contact for price";
  return `LKR ${amount.toLocaleString("en-LK")}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

/** Split the comma-separated city string into an array of trimmed city names */
export function parseCities(city: string): string[] {
  return city
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

/** Join an array of city names into the comma-separated string stored in DB */
export function joinCities(cities: string[]): string {
  return cities.join(", ");
}

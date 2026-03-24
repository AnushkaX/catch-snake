export type ChargeType = "free" | "paid";

export interface Catcher {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  city: string;
  district: string;
  province: string;
  experience_years: number;
  charge_type: ChargeType;
  charge_amount: number | null;
  is_available: boolean;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export type CatcherInsert = Omit<Catcher, "id" | "created_at" | "updated_at">;

export interface RegistrationFormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  phone: string;
  province: string;
  district: string;
  city: string;
  experience_years: number;
  charge_type: ChargeType;
  charge_amount: string;
  bio: string;
}

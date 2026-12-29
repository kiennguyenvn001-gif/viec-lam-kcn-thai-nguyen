import type { ApplicationStatus } from "@/lib/constants";

export interface Company {
  id: string;
  name: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Application {
  id: string;
  full_name: string;
  phone: string;
  area: string;
  availability: string;
  consent_contact: boolean;
  age_group: string | null;
  expected_salary: string | null;
  shift_preference: string | null;
  job_types: string[];
  preferred_companies: string[];
  need_accommodation: string | null;
  transportation: string | null;
  experience: string | null;
  notes: string | null;
  status: ApplicationStatus;
  admin_notes: string | null;
  is_duplicate: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApplicationFormPayload {
  full_name: string;
  phone: string;
  area: string;
  availability: string;
  consent_contact: boolean;
  age_group?: string;
  expected_salary?: string;
  shift_preference?: string;
  job_types: string[];
  preferred_companies: string[];
  need_accommodation?: string;
  transportation?: string;
  experience?: string;
  notes?: string;
  // Honeypot field chống bot
  website?: string;
}

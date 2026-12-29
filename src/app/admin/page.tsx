import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/AdminDashboard";
import type { Application, Company } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md bg-white rounded-2xl border border-amber-200 p-6 space-y-3 text-sm text-slate-700">
          <h1 className="text-lg font-bold text-slate-900">
            Chưa cấu hình Supabase
          </h1>
          <p>
            Vui lòng sao chép file <code>.env.example</code> thành{" "}
            <code>.env.local</code> và điền đầy đủ{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> và{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code>.
          </p>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const [{ data: applications }, { data: companies }] = await Promise.all([
    supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("companies")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  return (
    <AdminDashboard
      initialApplications={(applications as Application[]) ?? []}
      initialCompanies={(companies as Company[]) ?? []}
      adminEmail={user.email ?? "Admin"}
    />
  );
}

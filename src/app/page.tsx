import React from "react";
import { BriefcaseBusiness, MapPin } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { FALLBACK_COMPANIES } from "@/lib/constants";
import { JobRegistrationForm } from "@/components/JobRegistrationForm";

export const dynamic = "force-dynamic";

async function getActiveCompanies(): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return FALLBACK_COMPANIES;
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data, error } = await supabase
      .from("companies")
      .select("name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_COMPANIES;
    }

    return data.map((item) => item.name);
  } catch {
    return FALLBACK_COMPANIES;
  }
}

export default async function HomePage() {
  const companies = await getActiveCompanies();
  const zaloLink =
    process.env.NEXT_PUBLIC_ZALO_LINK || "https://zalo.me/0987654321";

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-700 via-blue-600/10 to-slate-50 pb-12">
      {/* Header xanh dương tin cậy */}
      <header className="bg-gradient-to-br from-blue-800 via-blue-700 to-blue-600 text-white pt-8 pb-14 px-4 shadow-sm">
        <div className="max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-semibold tracking-wide">
            <MapPin className="w-3.5 h-3.5" />
            <span>KHU CÔNG NGHIỆP THÁI NGUYÊN</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <BriefcaseBusiness className="w-7 h-7 shrink-0 text-blue-200" />
            <span>ĐĂNG KÝ NHU CẦU TÌM VIỆC</span>
          </h1>

          <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
            Điền nhanh nhu cầu trong 1 phút để được tư vấn công việc phù hợp tại
            Phổ Yên, Sông Công, Điềm Thụy, Đại Từ và TP Thái Nguyên.
          </p>
        </div>
      </header>

      {/* Form nổi lên trên nền xanh */}
      <div className="max-w-xl mx-auto px-4 -mt-8">
        <JobRegistrationForm companies={companies} zaloLink={zaloLink} />
      </div>
    </main>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  Users,
  Search,
  Download,
  Phone,
  MessageCircle,
  Pencil,
  Trash2,
  LogOut,
  Building2,
  ExternalLink,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import {
  APPLICATION_STATUSES,
  AREA_OPTIONS,
  AVAILABILITY_OPTIONS,
  SALARY_OPTIONS,
  SHIFT_OPTIONS,
  STATUS_BADGE_COLORS,
  type ApplicationStatus,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Application, Company } from "@/types/database";
import { AdminCompanyManager } from "@/components/AdminCompanyManager";
import { AdminEditApplicationModal } from "@/components/AdminEditApplicationModal";

interface AdminDashboardProps {
  initialApplications: Application[];
  initialCompanies: Company[];
  adminEmail: string;
}

export function AdminDashboard({
  initialApplications,
  initialCompanies,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"applications" | "companies">(
    "applications"
  );
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterArea, setFilterArea] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterShift, setFilterShift] = useState("");
  const [filterSalary, setFilterSalary] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Modal & status feedback
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // Thống kê tổng & 7 trạng thái
  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      "Mới tiếp nhận": 0,
      "Đã tư vấn": 0,
      "Đang cân nhắc": 0,
      "Hẹn phỏng vấn": 0,
      "Đã phỏng vấn": 0,
      "Đã nhận việc": 0,
      "Không có nhu cầu": 0,
    };
    for (const app of applications) {
      if (app.status in counts) {
        counts[app.status] += 1;
      }
    }
    return counts;
  }, [applications]);

  // Danh sách công ty để lọc
  const companyFilterOptions = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => set.add(c.name));
    applications.forEach((a) =>
      a.preferred_companies?.forEach((c) => set.add(c))
    );
    return Array.from(set);
  }, [companies, applications]);

  // Lọc ứng viên
  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (q) {
        const matchName = app.full_name.toLowerCase().includes(q);
        const matchPhone = app.phone.toLowerCase().includes(q);
        if (!matchName && !matchPhone) return false;
      }
      if (filterArea && app.area !== filterArea) return false;
      if (
        filterCompany &&
        !(app.preferred_companies ?? []).includes(filterCompany)
      ) {
        return false;
      }
      if (filterShift && app.shift_preference !== filterShift) return false;
      if (filterSalary && app.expected_salary !== filterSalary) return false;
      if (filterAvailability && app.availability !== filterAvailability) {
        return false;
      }
      if (filterStatus && app.status !== filterStatus) return false;
      return true;
    });
  }, [
    applications,
    searchQuery,
    filterArea,
    filterCompany,
    filterShift,
    filterSalary,
    filterAvailability,
    filterStatus,
  ]);

  const resetFilters = () => {
    setSearchQuery("");
    setFilterArea("");
    setFilterCompany("");
    setFilterShift("");
    setFilterSalary("");
    setFilterAvailability("");
    setFilterStatus("");
  };

  // Đổi trạng thái nhanh
  const handleQuickStatusChange = async (
    id: string,
    newStatus: ApplicationStatus
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("applications")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      showToast(`Lỗi cập nhật trạng thái: ${error.message}`);
      return;
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    showToast("Đã cập nhật trạng thái.");
  };

  // Lưu chỉnh sửa từ modal
  const handleSaveEdit = async (
    updated: Partial<Application> & { id: string }
  ) => {
    const supabase = createClient();
    const { id, ...fields } = updated;
    const { error } = await supabase
      .from("applications")
      .update(fields)
      .eq("id", id);

    if (error) {
      showToast(`Lỗi lưu hồ sơ: ${error.message}`);
      return;
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...fields } : a))
    );
    showToast("Đã lưu thay đổi hồ sơ.");
  };

  // Xóa ứng viên
  const handleDeleteApplication = async (app: Application) => {
    if (
      !window.confirm(
        `Xóa hồ sơ của "${app.full_name}" (${app.phone})? Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("applications")
      .delete()
      .eq("id", app.id);

    if (error) {
      showToast(`Lỗi xóa hồ sơ: ${error.message}`);
      return;
    }

    setApplications((prev) => prev.filter((a) => a.id !== app.id));
    showToast("Đã xóa hồ sơ.");
  };

  // Xuất Excel danh sách đang lọc
  const handleExportExcel = () => {
    const rows = filteredApplications.map((app, index) => ({
      STT: index + 1,
      "Họ và tên": app.full_name,
      "Số điện thoại": app.phone,
      "Khu vực": app.area,
      "Thời gian đi làm": app.availability,
      "Trạng thái": app.status,
      "Ghi chú tư vấn": app.admin_notes || "",
      "Độ tuổi": app.age_group || "",
      "Lương mong muốn": app.expected_salary || "",
      "Ca làm": app.shift_preference || "",
      "Hình thức công việc": (app.job_types ?? []).join(", "),
      "Công ty mong muốn": (app.preferred_companies ?? []).join(", "),
      "Cần chỗ ở": app.need_accommodation || "",
      "Phương tiện": app.transportation || "",
      "Kinh nghiệm": app.experience || "",
      "Ghi chú ứng viên": app.notes || "",
      "Trùng SĐT (>10p)": app.is_duplicate ? "Có" : "Không",
      "Ngày đăng ký": new Date(app.created_at).toLocaleString("vi-VN"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "UngVien");

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `ung-vien-thai-nguyen-${dateStr}.xlsx`);
    showToast(`Đã xuất ${rows.length} hồ sơ ra file Excel.`);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Toast thông báo */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Quản Trị Tuyển Dụng KCN Thái Nguyên
            </h1>
            <p className="text-xs text-slate-500">Đăng nhập: {adminEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Trang đăng ký
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex gap-2 border-t border-slate-100 pt-2 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
              activeTab === "applications"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="w-4 h-4" />
            Ứng viên ({applications.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("companies")}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
              activeTab === "companies"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Building2 className="w-4 h-4" />
            Quản lý công ty ({companies.length})
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        {activeTab === "companies" ? (
          <AdminCompanyManager
            companies={companies}
            onCompaniesChange={setCompanies}
          />
        ) : (
          <>
            {/* Dashboard thống kê: Tổng + 7 trạng thái */}
            <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              <button
                type="button"
                onClick={() => setFilterStatus("")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  filterStatus === ""
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-white text-slate-800 border-slate-200 hover:border-blue-300"
                }`}
              >
                <div className="text-xs font-medium opacity-85">
                  Tổng ứng viên
                </div>
                <div className="text-2xl font-extrabold mt-1">
                  {applications.length}
                </div>
              </button>

              {APPLICATION_STATUSES.map((st) => {
                const active = filterStatus === st;
                const colors = STATUS_BADGE_COLORS[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilterStatus(active ? "" : st)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50"
                        : "bg-white border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${colors.dot}`}
                      />
                      <span className="text-xs font-medium text-slate-600 truncate">
                        {st}
                      </span>
                    </div>
                    <div className="text-xl font-bold text-slate-900 mt-1">
                      {statusCounts[st]}
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Thanh tìm kiếm, bộ lọc & nút Xuất Excel */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên hoặc số điện thoại..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Xóa lọc
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    Xuất Excel ({filteredApplications.length})
                  </button>
                </div>
              </div>

              {/* 6 bộ lọc */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <select
                  value={filterArea}
                  onChange={(e) => setFilterArea(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Tất cả khu vực</option>
                  {AREA_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Tất cả công ty</option>
                  {companyFilterOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={filterShift}
                  onChange={(e) => setFilterShift(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Tất cả ca làm</option>
                  {SHIFT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={filterSalary}
                  onChange={(e) => setFilterSalary(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Tất cả mức lương</option>
                  {SALARY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={filterAvailability}
                  onChange={(e) => setFilterAvailability(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Thời gian đi làm</option>
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                >
                  <option value="">Tất cả trạng thái</option>
                  {APPLICATION_STATUSES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Danh sách ứng viên */}
            {filteredApplications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
                Không có ứng viên nào phù hợp với bộ lọc hiện tại.
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="grid grid-cols-1 gap-3 lg:hidden">
                  {filteredApplications.map((app) => {
                    const colors = STATUS_BADGE_COLORS[app.status];
                    return (
                      <div
                        key={app.id}
                        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-slate-900 text-base">
                                {app.full_name}
                              </h3>
                              {app.is_duplicate && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                                  <AlertTriangle className="w-3 h-3" />
                                  Gửi lại SĐT
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-blue-700 mt-0.5">
                              {app.phone}
                            </p>
                          </div>

                          <span className="text-xs text-slate-400">
                            {new Date(app.created_at).toLocaleDateString(
                              "vi-VN"
                            )}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
                          <div>
                            <span className="text-slate-400">Khu vực:</span>{" "}
                            <strong className="text-slate-800">
                              {app.area}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-400">Đi làm:</span>{" "}
                            <strong className="text-slate-800">
                              {app.availability}
                            </strong>
                          </div>
                          {app.expected_salary && (
                            <div>
                              <span className="text-slate-400">Lương:</span>{" "}
                              {app.expected_salary}
                            </div>
                          )}
                          {app.shift_preference && (
                            <div>
                              <span className="text-slate-400">Ca:</span>{" "}
                              {app.shift_preference}
                            </div>
                          )}
                        </div>

                        {(app.preferred_companies?.length > 0 ||
                          app.job_types?.length > 0) && (
                          <div className="text-xs text-slate-600 space-y-1">
                            {app.preferred_companies?.length > 0 && (
                              <div>
                                <span className="text-slate-400">Công ty:</span>{" "}
                                {app.preferred_companies.join(", ")}
                              </div>
                            )}
                            {app.job_types?.length > 0 && (
                              <div>
                                <span className="text-slate-400">
                                  Công việc:
                                </span>{" "}
                                {app.job_types.join(", ")}
                              </div>
                            )}
                          </div>
                        )}

                        {app.admin_notes && (
                          <div className="rounded-lg bg-blue-50/70 border border-blue-100 px-3 py-2 text-xs text-slate-700">
                            <strong>Ghi chú TV:</strong> {app.admin_notes}
                          </div>
                        )}

                        <div className="pt-1">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              handleQuickStatusChange(
                                app.id,
                                e.target.value as ApplicationStatus
                              )
                            }
                            className={`w-full min-h-[44px] px-3 rounded-xl border text-sm font-semibold ${colors.bg} ${colors.text} ${colors.border}`}
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-4 gap-2 pt-1">
                          <a
                            href={`tel:${app.phone}`}
                            className="min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Phone className="w-4 h-4" />
                            Gọi
                          </a>
                          <a
                            href={`https://zalo.me/${app.phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Zalo
                          </a>
                          <button
                            type="button"
                            onClick={() => setEditingApp(app)}
                            className="min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteApplication(app)}
                            className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Xóa
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3.5 px-4">Ứng viên</th>
                        <th className="py-3.5 px-4">Khu vực / Đi làm</th>
                        <th className="py-3.5 px-4">Nhu cầu chi tiết</th>
                        <th className="py-3.5 px-4">Trạng thái</th>
                        <th className="py-3.5 px-4">Ghi chú tư vấn</th>
                        <th className="py-3.5 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredApplications.map((app) => {
                        const colors = STATUS_BADGE_COLORS[app.status];
                        return (
                          <tr key={app.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-bold text-slate-900">
                                {app.full_name}
                              </div>
                              <div className="text-blue-700 font-semibold text-xs mt-0.5">
                                {app.phone}
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5">
                                {new Date(app.created_at).toLocaleString(
                                  "vi-VN"
                                )}
                              </div>
                              {app.is_duplicate && (
                                <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                                  <AlertTriangle className="w-3 h-3" />
                                  Gửi lại SĐT
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top text-xs space-y-1">
                              <div className="font-semibold text-slate-800">
                                {app.area}
                              </div>
                              <div className="text-slate-600">
                                {app.availability}
                              </div>
                              {app.age_group && (
                                <div className="text-slate-500">
                                  {app.age_group}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top text-xs text-slate-600 space-y-1 max-w-xs">
                              {app.expected_salary && (
                                <div>Lương: {app.expected_salary}</div>
                              )}
                              {app.shift_preference && (
                                <div>Ca: {app.shift_preference}</div>
                              )}
                              {app.preferred_companies?.length > 0 && (
                                <div>
                                  CTy: {app.preferred_companies.join(", ")}
                                </div>
                              )}
                              {app.job_types?.length > 0 && (
                                <div>Việc: {app.job_types.join(", ")}</div>
                              )}
                              {app.notes && (
                                <div className="italic text-slate-500">
                                  &ldquo;{app.notes}&rdquo;
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top">
                              <select
                                value={app.status}
                                onChange={(e) =>
                                  handleQuickStatusChange(
                                    app.id,
                                    e.target.value as ApplicationStatus
                                  )
                                }
                                className={`min-h-[38px] px-2.5 py-1 rounded-lg border text-xs font-semibold ${colors.bg} ${colors.text} ${colors.border}`}
                              >
                                {APPLICATION_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3.5 px-4 align-top text-xs text-slate-700 max-w-[200px]">
                              {app.admin_notes || (
                                <span className="text-slate-400 italic">
                                  Chưa có ghi chú
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top">
                              <div className="flex items-center justify-end gap-1.5">
                                <a
                                  href={`tel:${app.phone}`}
                                  title="Gọi điện"
                                  className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                >
                                  <Phone className="w-4 h-4" />
                                </a>
                                <a
                                  href={`https://zalo.me/${app.phone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Nhắn Zalo"
                                  className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => setEditingApp(app)}
                                  title="Sửa / Ghi chú"
                                  className="p-2 rounded-lg bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteApplication(app)}
                                  title="Xóa"
                                  className="p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </main>

      {editingApp && (
        <AdminEditApplicationModal
          application={editingApp}
          onClose={() => setEditingApp(null)}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  Power,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Company } from "@/types/database";

interface AdminCompanyManagerProps {
  companies: Company[];
  onCompaniesChange: (next: Company[]) => void;
}

export function AdminCompanyManager({
  companies,
  onCompaniesChange,
}: AdminCompanyManagerProps) {
  const [newName, setNewName] = useState("");
  const [newSortOrder, setNewSortOrder] = useState("100");
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("100");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    setAdding(true);
    setErrorMsg("");

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("companies")
        .insert({
          name: trimmed,
          sort_order: Number(newSortOrder) || 100,
          is_active: true,
        })
        .select()
        .single();

      if (error) {
        setErrorMsg(`Không thể thêm công ty: ${error.message}`);
        return;
      }

      const next = [...companies, data as Company].sort(
        (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
      );
      onCompaniesChange(next);
      setNewName("");
      setNewSortOrder("100");
    } finally {
      setAdding(false);
    }
  };

  const handleToggleActive = async (company: Company) => {
    setBusyId(company.id);
    setErrorMsg("");
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("companies")
        .update({ is_active: !company.is_active })
        .eq("id", company.id);

      if (error) {
        setErrorMsg(`Không thể cập nhật trạng thái: ${error.message}`);
        return;
      }

      onCompaniesChange(
        companies.map((c) =>
          c.id === company.id ? { ...c, is_active: !c.is_active } : c
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (company: Company) => {
    setEditingId(company.id);
    setEditName(company.name);
    setEditSortOrder(String(company.sort_order));
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;

    setBusyId(id);
    setErrorMsg("");
    try {
      const supabase = createClient();
      const nextSort = Number(editSortOrder) || 100;
      const { error } = await supabase
        .from("companies")
        .update({ name: trimmed, sort_order: nextSort })
        .eq("id", id);

      if (error) {
        setErrorMsg(`Không thể sửa công ty: ${error.message}`);
        return;
      }

      const next = companies
        .map((c) =>
          c.id === id ? { ...c, name: trimmed, sort_order: nextSort } : c
        )
        .sort(
          (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
        );
      onCompaniesChange(next);
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (company: Company) => {
    if (!window.confirm(`Xóa công ty "${company.name}" khỏi danh sách?`)) {
      return;
    }

    setBusyId(company.id);
    setErrorMsg("");
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("companies")
        .delete()
        .eq("id", company.id);

      if (error) {
        setErrorMsg(`Không thể xóa công ty: ${error.message}`);
        return;
      }

      onCompaniesChange(companies.filter((c) => c.id !== company.id));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form thêm công ty */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">
            Thêm công ty mới
          </h2>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Tên công ty
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Luxshare ICT"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Thứ tự
            </label>
            <input
              type="number"
              value={newSortOrder}
              onChange={(e) => setNewSortOrder(e.target.value)}
              className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={adding}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
            >
              {adding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Thêm công ty</span>
            </button>
          </div>
        </div>
      </form>

      {/* Danh sách công ty */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Danh sách công ty ({companies.length})
          </h3>
          <span className="text-xs text-slate-500">
            Chỉ công ty đang bật mới hiện trên trang đăng ký
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {companies.map((company) => {
            const isEditing = editingId === company.id;
            const isBusy = busyId === company.id;

            return (
              <div
                key={company.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                {isEditing ? (
                  <div className="flex-1 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-lg border border-blue-300 text-sm"
                    />
                    <input
                      type="number"
                      value={editSortOrder}
                      onChange={(e) => setEditSortOrder(e.target.value)}
                      className="w-24 min-h-[44px] px-3 rounded-lg border border-slate-200 text-sm"
                      title="Thứ tự hiển thị"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveEdit(company.id)}
                      className="min-h-[44px] px-3 rounded-lg bg-blue-600 text-white text-sm font-medium inline-flex items-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="min-h-[44px] px-3 rounded-lg border border-slate-200 text-slate-600 text-sm inline-flex items-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      Hủy
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-slate-400 w-8">
                        #{company.sort_order}
                      </span>
                      <span
                        className={`font-semibold text-sm ${
                          company.is_active
                            ? "text-slate-900"
                            : "text-slate-400 line-through"
                        }`}
                      >
                        {company.name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          company.is_active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {company.is_active ? "Đang bật" : "Đang tắt"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(company)}
                        className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          company.is_active
                            ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        {company.is_active ? "Tắt" : "Bật"}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(company)}
                        className="min-h-[40px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Sửa
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(company)}
                        className="min-h-[40px] px-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Xóa
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

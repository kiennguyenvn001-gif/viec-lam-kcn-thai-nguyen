"use client";

import React from "react";
import { Check } from "lucide-react";

interface SinglePillGroupProps {
  label: string;
  required?: boolean;
  hint?: string;
  options: readonly string[];
  value: string;
  onChange: (val: string) => void;
  error?: string;
}

export function SinglePillGroup({
  label,
  required,
  hint,
  options,
  value,
  onChange,
  error,
}: SinglePillGroupProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <label className="text-sm font-semibold text-slate-800">
          {label}
          {required && <span className="ml-1 text-red-600">*</span>}
        </label>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(selected && !required ? "" : option)}
              aria-pressed={selected}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 text-left active:scale-[0.98] ${
                selected
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20"
                  : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              {selected && <Check className="w-4 h-4 shrink-0" />}
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

interface MultiPillGroupProps {
  label: string;
  hint?: string;
  options: readonly string[];
  values: string[];
  onChange: (vals: string[]) => void;
  exclusiveOption?: string;
}

export function MultiPillGroup({
  label,
  hint,
  options,
  values,
  onChange,
  exclusiveOption,
}: MultiPillGroupProps) {
  const toggleOption = (option: string) => {
    const isSelected = values.includes(option);

    if (exclusiveOption && option === exclusiveOption) {
      onChange(isSelected ? [] : [exclusiveOption]);
      return;
    }

    let next = values.filter((v) => v !== exclusiveOption);
    if (isSelected) {
      next = next.filter((v) => v !== option);
    } else {
      next = [...next, option];
    }
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <label className="text-sm font-semibold text-slate-800">{label}</label>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = values.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleOption(option)}
              aria-pressed={selected}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 text-left active:scale-[0.98] ${
                selected
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20"
                  : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              {selected && <Check className="w-4 h-4 shrink-0" />}
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

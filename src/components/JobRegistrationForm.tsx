"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import {
  ACCOMMODATION_OPTIONS,
  AGE_GROUP_OPTIONS,
  ANY_COMPANY_OPTION,
  AREA_OPTIONS,
  AVAILABILITY_OPTIONS,
  EXPERIENCE_OPTIONS,
  JOB_TYPE_OPTIONS,
  SALARY_OPTIONS,
  SHIFT_OPTIONS,
  TRANSPORTATION_OPTIONS,
  VN_PHONE_REGEX,
  normalizePhone,
} from "@/lib/constants";
import { MultiPillGroup, SinglePillGroup } from "@/components/PillGroup";

interface JobRegistrationFormProps {
  companies: string[];
  zaloLink: string;
}

interface FormErrors {
  full_name?: string;
  phone?: string;
  area?: string;
  availability?: string;
  consent_contact?: string;
  submit?: string;
}

export function JobRegistrationForm({
  companies,
  zaloLink,
}: JobRegistrationFormProps) {
  // Trường bắt buộc
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [availability, setAvailability] = useState("");
  const [consentContact, setConsentContact] = useState(false);

  // Trường tùy chọn
  const [ageGroup, setAgeGroup] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [shiftPreference, setShiftPreference] = useState("");
  const [jobTypes, setJobTypes] = useState<string[]>([]);
  const [preferredCompanies, setPreferredCompanies] = useState<string[]>([]);
  const [needAccommodation, setNeedAccommodation] = useState("");
  const [transportation, setTransportation] = useState("");
  const [experience, setExperience] = useState("");
  const [notes, setNotes] = useState("");

  // Honeypot chống bot
  const [website, setWebsite] = useState("");

  // UI state
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const companyOptions = [ANY_COMPANY_OPTION, ...companies];

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const cleanName = fullName.trim();
    const cleanPhone = normalizePhone(phone);

    if (cleanName.length < 2) {
      nextErrors.full_name = "Vui lòng nhập họ và tên (tối thiểu 2 ký tự).";
    }
    if (!VN_PHONE_REGEX.test(cleanPhone)) {
      nextErrors.phone =
        "Số điện thoại phải đủ 10 số hợp lệ tại Việt Nam (VD: 0987654321).";
    }
    if (!area) {
      nextErrors.area = "Vui lòng chọn khu vực bạn muốn làm việc.";
    }
    if (!availability) {
      nextErrors.availability = "Vui lòng chọn thời gian có thể đi làm.";
    }
    if (!consentContact) {
      nextErrors.consent_contact =
        "Vui lòng đồng ý để tư vấn viên liên hệ hỗ trợ bạn.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: normalizePhone(phone),
          area,
          availability,
          consent_contact: consentContact,
          age_group: ageGroup || undefined,
          expected_salary: expectedSalary || undefined,
          shift_preference: shiftPreference || undefined,
          job_types: jobTypes,
          preferred_companies: preferredCompanies,
          need_accommodation: needAccommodation || undefined,
          transportation: transportation || undefined,
          experience: experience || undefined,
          notes: notes.trim() || undefined,
          website,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({
          submit: data.error || "Gửi thông tin thất bại. Vui lòng thử lại.",
        });
        return;
      }

      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors({
        submit:
          "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName("");
    setPhone("");
    setArea("");
    setAvailability("");
    setConsentContact(false);
    setAgeGroup("");
    setExpectedSalary("");
    setShiftPreference("");
    setJobTypes([]);
    setPreferredCompanies([]);
    setNeedAccommodation("");
    setTransportation("");
    setExperience("");
    setNotes("");
    setErrors({});
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6 sm:p-8 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Cảm ơn bạn đã gửi thông tin!
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Hồ sơ nhu cầu tìm việc của bạn đã được ghi nhận. Tư vấn viên sẽ xem
            xét và liên hệ trao đổi các vị trí phù hợp tại Thái Nguyên trong
            thời gian sớm nhất.
          </p>
        </div>

        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 text-xs sm:text-sm text-slate-600 text-left leading-relaxed">
          <strong className="text-blue-900">Lưu ý:</strong> Việc tiếp nhận hồ sơ
          và kết quả phỏng vấn phụ thuộc vào nhu cầu tuyển dụng thực tế và tiêu
          chuẩn của từng doanh nghiệp tại thời điểm nộp hồ sơ. Tư vấn hoàn toàn
          miễn phí.
        </div>

        <div className="space-y-3 pt-2">
          <a
            href={zaloLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-md shadow-blue-600/20 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Nhắn Zalo ngay</span>
          </a>

          <button
            type="button"
            onClick={handleReset}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Đăng ký thêm cho người khác</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {errors.submit && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-red-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <div className="space-y-2">
            <p className="font-medium">{errors.submit}</p>
            <a
              href={zaloLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-blue-700 font-semibold underline"
            >
              <MessageCircle className="w-4 h-4" />
              Nhắn Zalo hỗ trợ trực tiếp
            </a>
          </div>
        </div>
      )}

      {/* Honeypot ẩn chống bot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* PHẦN 1: THÔNG TIN BẮT BUỘC */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">
            1
          </span>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Thông tin cơ bản <span className="text-red-600 text-sm">(Bắt buộc)</span>
          </h2>
        </div>

        {/* Họ và tên */}
        <div className="space-y-1.5">
          <label
            htmlFor="full_name"
            className="block text-sm font-semibold text-slate-800"
          >
            Họ và tên <span className="text-red-600">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Văn A"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.full_name) setErrors({ ...errors, full_name: undefined });
            }}
            className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-base bg-white focus:outline-none focus:ring-2 transition-shadow ${
              errors.full_name
                ? "border-red-400 focus:ring-red-200"
                : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.full_name && (
            <p className="text-xs font-medium text-red-600">{errors.full_name}</p>
          )}
        </div>

        {/* Số điện thoại */}
        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-sm font-semibold text-slate-800"
          >
            Số điện thoại (Zalo) <span className="text-red-600">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="Ví dụ: 0987654321"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors({ ...errors, phone: undefined });
            }}
            className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-base bg-white focus:outline-none focus:ring-2 transition-shadow ${
              errors.phone
                ? "border-red-400 focus:ring-red-200"
                : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          <p className="text-xs text-slate-500">
            Nhập 10 số để tư vấn viên liên hệ qua SĐT hoặc Zalo
          </p>
          {errors.phone && (
            <p className="text-xs font-medium text-red-600">{errors.phone}</p>
          )}
        </div>

        {/* Khu vực */}
        <SinglePillGroup
          label="Khu vực làm việc mong muốn"
          required
          options={AREA_OPTIONS}
          value={area}
          onChange={(val) => {
            setArea(val);
            if (errors.area) setErrors({ ...errors, area: undefined });
          }}
          error={errors.area}
        />

        {/* Thời gian đi làm */}
        <SinglePillGroup
          label="Thời gian có thể đi làm"
          required
          options={AVAILABILITY_OPTIONS}
          value={availability}
          onChange={(val) => {
            setAvailability(val);
            if (errors.availability)
              setErrors({ ...errors, availability: undefined });
          }}
          error={errors.availability}
        />
      </section>

      {/* PHẦN 2: MONG MUỐN CHI TIẾT (TÙY CHỌN) */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
              2
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Nhu cầu chi tiết{" "}
              <span className="text-slate-500 font-normal text-sm">
                (Không bắt buộc)
              </span>
            </h2>
          </div>
          <Sparkles className="w-4 h-4 text-blue-500" />
        </div>

        <SinglePillGroup
          label="Độ tuổi"
          options={AGE_GROUP_OPTIONS}
          value={ageGroup}
          onChange={setAgeGroup}
        />

        <SinglePillGroup
          label="Mức lương mong muốn"
          options={SALARY_OPTIONS}
          value={expectedSalary}
          onChange={setExpectedSalary}
        />

        <SinglePillGroup
          label="Ca làm mong muốn"
          options={SHIFT_OPTIONS}
          value={shiftPreference}
          onChange={setShiftPreference}
        />

        <MultiPillGroup
          label="Hình thức công việc"
          hint="Có thể chọn nhiều"
          options={JOB_TYPE_OPTIONS}
          values={jobTypes}
          onChange={setJobTypes}
        />

        <MultiPillGroup
          label="Công ty mong muốn"
          hint="Có thể chọn nhiều"
          options={companyOptions}
          values={preferredCompanies}
          onChange={setPreferredCompanies}
          exclusiveOption={ANY_COMPANY_OPTION}
        />

        <SinglePillGroup
          label="Cần hỗ trợ chỗ ở / ký túc xá"
          options={ACCOMMODATION_OPTIONS}
          value={needAccommodation}
          onChange={setNeedAccommodation}
        />

        <SinglePillGroup
          label="Phương tiện đi lại"
          options={TRANSPORTATION_OPTIONS}
          value={transportation}
          onChange={setTransportation}
        />

        <SinglePillGroup
          label="Kinh nghiệm làm việc tại KCN"
          options={EXPERIENCE_OPTIONS}
          value={experience}
          onChange={setExperience}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="notes"
            className="block text-sm font-semibold text-slate-800"
          >
            Ghi chú thêm
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            placeholder="Ví dụ: Đi làm cùng bạn, có bằng lái xe B2, hoặc yêu cầu khác..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-base bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </section>

      {/* PHẦN 3: XÁC NHẬN & GỬI */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 sm:p-6 space-y-4">
        <label className="flex items-start gap-3 cursor-pointer select-none min-h-[48px] py-1">
          <input
            type="checkbox"
            checked={consentContact}
            onChange={(e) => {
              setConsentContact(e.target.checked);
              if (errors.consent_contact)
                setErrors({ ...errors, consent_contact: undefined });
            }}
            className="mt-0.5 w-6 h-6 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
          />
          <span className="text-sm text-slate-700 leading-relaxed">
            Tôi đồng ý để bộ phận tư vấn việc làm liên hệ qua điện thoại / Zalo
            theo thông tin đã cung cấp. <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.consent_contact && (
          <p className="text-xs font-medium text-red-600">
            {errors.consent_contact}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[54px] px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-base shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Đang gửi thông tin...</span>
            </>
          ) : (
            <span>GỬI ĐĂNG KÝ NGAY</span>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Thông tin của bạn được bảo mật & hỗ trợ hoàn toàn miễn phí</span>
        </div>
      </section>
    </form>
  );
}

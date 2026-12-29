export const APPLICATION_STATUSES = [
  "Mới tiếp nhận",
  "Đã tư vấn",
  "Đang cân nhắc",
  "Hẹn phỏng vấn",
  "Đã phỏng vấn",
  "Đã nhận việc",
  "Không có nhu cầu",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_BADGE_COLORS: Record<
  ApplicationStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  "Mới tiếp nhận": {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  "Đã tư vấn": {
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    border: "border-cyan-200",
    dot: "bg-cyan-500",
  },
  "Đang cân nhắc": {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  "Hẹn phỏng vấn": {
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
  },
  "Đã phỏng vấn": {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
  },
  "Đã nhận việc": {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  "Không có nhu cầu": {
    bg: "bg-slate-100",
    text: "text-slate-600",
    border: "border-slate-200",
    dot: "bg-slate-400",
  },
};

export const AREA_OPTIONS = [
  "Đại Từ",
  "Phổ Yên",
  "Sông Công",
  "TP Thái Nguyên",
  "Phú Bình",
  "Đồng Hỷ",
  "Khác",
] as const;

export const AVAILABILITY_OPTIONS = [
  "Đi làm ngay",
  "3 ngày",
  "7 ngày",
  "15 ngày",
  "30 ngày",
  "Chưa xác định",
] as const;

export const AGE_GROUP_OPTIONS = [
  "18 - 25 tuổi",
  "26 - 35 tuổi",
  "36 - 45 tuổi",
  "Trên 45 tuổi",
] as const;

export const SALARY_OPTIONS = [
  "7 - 9 triệu",
  "9 - 12 triệu",
  "12 - 15 triệu",
  "Trên 15 triệu",
  "Thỏa thuận",
] as const;

export const SHIFT_OPTIONS = [
  "Ca ngày",
  "Ca đêm",
  "Xoay ca (ngày/đêm)",
  "Hành chính",
] as const;

export const JOB_TYPE_OPTIONS = [
  "Công nhân sản xuất",
  "Kiểm hàng (QC)",
  "Kho / Đóng gói",
  "Lái xe / Giao nhận",
  "Tổ trưởng / Quản lý",
  "Kỹ thuật / Bảo trì",
  "Thời vụ / Part-time",
  "Khác",
] as const;

export const ACCOMMODATION_OPTIONS = [
  "Có, cần ký túc xá / trọ",
  "Không cần",
] as const;

export const TRANSPORTATION_OPTIONS = [
  "Xe máy cá nhân",
  "Xe đưa đón công ty",
  "Xe buýt / Tự túc",
  "Chưa có phương tiện",
] as const;

export const EXPERIENCE_OPTIONS = [
  "Chưa có kinh nghiệm",
  "Dưới 1 năm",
  "1 - 3 năm",
  "Trên 3 năm",
] as const;

export const ANY_COMPANY_OPTION = "Công ty nào phù hợp cũng được";

export const FALLBACK_COMPANIES = [
  "Goertek",
  "DBG",
  "Trina Solar",
  "SRTech",
  "Hatech",
  "Samsung",
  "Ausda",
  "SN Vina",
  "Samju Vina",
  "Glonics",
  "Khác",
];

// Regex số điện thoại Việt Nam 10 số (đầu số 03, 05, 07, 08, 09)
export const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.\-()]/g, "").trim();
}

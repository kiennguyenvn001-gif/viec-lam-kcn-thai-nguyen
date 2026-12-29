-- ============================================================================
-- SCHEMA SUPABASE: HỆ THỐNG THU THẬP NHU CẦU TÌM VIỆC KCN THÁI NGUYÊN
-- Chạy toàn bộ script này trong Supabase SQL Editor
-- ============================================================================

-- Bật extension tạo UUID nếu chưa có
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. BẢNG COMPANIES (Danh sách công ty KCN Thái Nguyên)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed dữ liệu mẫu công ty
INSERT INTO public.companies (name, is_active, sort_order) VALUES
  ('Goertek', true, 10),
  ('DBG', true, 20),
  ('Trina Solar', true, 30),
  ('SRTech', true, 40),
  ('Hatech', true, 50),
  ('Samsung', true, 60),
  ('Ausda', true, 70),
  ('SN Vina', true, 80),
  ('Samju Vina', true, 90),
  ('Glonics', true, 100),
  ('Khác', true, 999)
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. BẢNG APPLICATIONS (Hồ sơ nhu cầu tìm việc của người lao động)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Thông tin bắt buộc
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  availability TEXT NOT NULL,
  consent_contact BOOLEAN NOT NULL DEFAULT false,

  -- Thông tin tùy chọn
  age_group TEXT,
  expected_salary TEXT,
  shift_preference TEXT,
  job_types TEXT[] NOT NULL DEFAULT '{}',
  preferred_companies TEXT[] NOT NULL DEFAULT '{}',
  need_accommodation TEXT,
  transportation TEXT,
  experience TEXT,
  notes TEXT,

  -- Quản lý nội bộ & chống trùng
  status TEXT NOT NULL DEFAULT 'Mới tiếp nhận' CHECK (
    status IN (
      'Mới tiếp nhận',
      'Đã tư vấn',
      'Đang cân nhắc',
      'Hẹn phỏng vấn',
      'Đã phỏng vấn',
      'Đã nhận việc',
      'Không có nhu cầu'
    )
  ),
  admin_notes TEXT,
  is_duplicate BOOLEAN NOT NULL DEFAULT false,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index tối ưu tìm kiếm, lọc và kiểm tra trùng SĐT trong 10 phút
CREATE INDEX IF NOT EXISTS idx_applications_phone_created_at
  ON public.applications (phone, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_applications_status
  ON public.applications (status);

CREATE INDEX IF NOT EXISTS idx_applications_area
  ON public.applications (area);

CREATE INDEX IF NOT EXISTS idx_applications_created_at
  ON public.applications (created_at DESC);

-- Trigger tự động cập nhật updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) CHẶT CHẼ
-- ----------------------------------------------------------------------------
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Xóa policy cũ nếu chạy lại script
DROP POLICY IF EXISTS "anon_select_active_companies" ON public.companies;
DROP POLICY IF EXISTS "admin_all_companies" ON public.companies;
DROP POLICY IF EXISTS "anon_insert_applications" ON public.applications;
DROP POLICY IF EXISTS "admin_all_applications" ON public.applications;

-- [companies] anon chỉ được SELECT công ty đang bật (is_active = true)
CREATE POLICY "anon_select_active_companies"
  ON public.companies
  FOR SELECT
  TO anon
  USING (is_active = true);

-- [companies] authenticated (Admin) được toàn quyền
CREATE POLICY "admin_all_companies"
  ON public.companies
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- [applications] anon chỉ được INSERT đơn (bắt buộc đã tick đồng ý liên hệ)
CREATE POLICY "anon_insert_applications"
  ON public.applications
  FOR INSERT
  TO anon
  WITH CHECK (consent_contact = true);

-- [applications] authenticated (Admin) được toàn quyền SELECT, INSERT, UPDATE, DELETE
CREATE POLICY "admin_all_applications"
  ON public.applications
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

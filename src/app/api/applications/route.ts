import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  AREA_OPTIONS,
  AVAILABILITY_OPTIONS,
  VN_PHONE_REGEX,
  normalizePhone,
} from "@/lib/constants";
import type { ApplicationFormPayload } from "@/types/database";

const TEN_MINUTES_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ApplicationFormPayload>;

    // 1. Kiểm tra honeypot chống bot
    if (body.website && body.website.trim().length > 0) {
      // Trả về 200 giả để bot không phát hiện bị chặn
      return NextResponse.json({ success: true }, { status: 200 });
    }

    // 2. Validate các trường bắt buộc
    const fullName = (body.full_name ?? "").trim();
    const phone = normalizePhone(body.phone ?? "");
    const area = (body.area ?? "").trim();
    const availability = (body.availability ?? "").trim();
    const consentContact = Boolean(body.consent_contact);

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự)." },
        { status: 400 }
      );
    }

    if (!VN_PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        {
          error:
            "Số điện thoại chưa đúng định dạng 10 số Việt Nam (VD: 0987654321).",
        },
        { status: 400 }
      );
    }

    if (!AREA_OPTIONS.includes(area as (typeof AREA_OPTIONS)[number])) {
      return NextResponse.json(
        { error: "Vui lòng chọn khu vực mong muốn." },
        { status: 400 }
      );
    }

    if (
      !AVAILABILITY_OPTIONS.includes(
        availability as (typeof AVAILABILITY_OPTIONS)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Vui lòng chọn thời gian có thể đi làm." },
        { status: 400 }
      );
    }

    if (!consentContact) {
      return NextResponse.json(
        {
          error:
            "Vui lòng tích chọn đồng ý để bộ phận tư vấn liên hệ hỗ trợ bạn.",
        },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      return NextResponse.json(
        {
          error:
            "Hệ thống chưa được cấu hình kết nối cơ sở dữ liệu. Vui lòng liên hệ quản trị viên.",
        },
        { status: 500 }
      );
    }

    const adminClient = createAdminClient();
    let isDuplicate = false;

    // 3. Kiểm tra trùng SĐT nếu có Service Role Key
    if (adminClient) {
      const { data: existingRows, error: lookupError } = await adminClient
        .from("applications")
        .select("id, created_at")
        .eq("phone", phone)
        .order("created_at", { ascending: false })
        .limit(1);

      if (lookupError) {
        console.error("Lỗi kiểm tra trùng SĐT:", lookupError);
        return NextResponse.json(
          { error: "Không thể kiểm tra dữ liệu. Vui lòng thử lại sau." },
          { status: 500 }
        );
      }

      if (existingRows && existingRows.length > 0) {
        const lastCreatedAt = new Date(existingRows[0].created_at).getTime();
        const elapsedMs = Date.now() - lastCreatedAt;

        if (elapsedMs < TEN_MINUTES_MS) {
          return NextResponse.json(
            {
              error:
                "Số điện thoại này vừa được đăng ký trong 10 phút gần đây. Bạn vui lòng chờ ít phút hoặc bấm Nhắn Zalo để được hỗ trợ ngay.",
              code: "RATE_LIMITED_DUPLICATE",
            },
            { status: 429 }
          );
        }

        // Gửi lại sau 10 phút: vẫn lưu nhưng gắn cờ is_duplicate = true
        isDuplicate = true;
      }
    }

    // 4. Lưu hồ sơ vào Supabase (ưu tiên adminClient để set is_duplicate; fallback anon insert nếu chưa cấu hình service role)
    const dbClient =
      adminClient ??
      createClient(url, anonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

    const record = {
      full_name: fullName,
      phone,
      area,
      availability,
      consent_contact: true,
      age_group: body.age_group?.trim() || null,
      expected_salary: body.expected_salary?.trim() || null,
      shift_preference: body.shift_preference?.trim() || null,
      job_types: Array.isArray(body.job_types) ? body.job_types : [],
      preferred_companies: Array.isArray(body.preferred_companies)
        ? body.preferred_companies
        : [],
      need_accommodation: body.need_accommodation?.trim() || null,
      transportation: body.transportation?.trim() || null,
      experience: body.experience?.trim() || null,
      notes: body.notes?.trim() || null,
      is_duplicate: isDuplicate,
    };

    const { error: insertError } = await dbClient
      .from("applications")
      .insert(record);

    if (insertError) {
      console.error("Lỗi lưu hồ sơ ứng viên:", insertError);
      return NextResponse.json(
        { error: "Đã có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, is_duplicate: isDuplicate },
      { status: 201 }
    );
  } catch (err) {
    console.error("Lỗi API POST /api/applications:", err);
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }
}

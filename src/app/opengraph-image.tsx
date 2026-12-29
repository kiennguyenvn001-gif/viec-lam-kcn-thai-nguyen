import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Đăng ký nhu cầu tìm việc KCN Thái Nguyên";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #2563eb 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            background: "rgba(255, 255, 255, 0.14)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            borderRadius: "9999px",
            padding: "12px 28px",
            alignSelf: "flex-start",
            fontSize: "26px",
            fontWeight: 600,
          }}
        >
          KHU CÔNG NGHIỆP THÁI NGUYÊN
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            ĐĂNG KÝ NHU CẦU TÌM VIỆC
          </div>
          <div
            style={{
              fontSize: "32px",
              color: "#dbeafe",
              lineHeight: 1.4,
            }}
          >
            Kết nối việc làm Phổ Yên • Sông Công • Điềm Thụy • Đại Từ
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "24px",
            color: "#eff6ff",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              color: "#1d4ed8",
              padding: "14px 28px",
              borderRadius: "16px",
              fontWeight: 700,
            }}
          >
            Điền nhanh 1 phút trên điện thoại
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "14px 28px",
              borderRadius: "16px",
              fontWeight: 600,
            }}
          >
            Tư vấn miễn phí
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

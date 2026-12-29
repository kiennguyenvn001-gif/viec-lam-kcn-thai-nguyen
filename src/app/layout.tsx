import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1d4ed8",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Đăng Ký Nhu Cầu Tìm Việc KCN Thái Nguyên",
  description:
    "Hỗ trợ kết nối việc làm khu công nghiệp tại Thái Nguyên (Phổ Yên, Sông Công, Điềm Thụy, Yên Bình...). Đăng ký nhanh trong 1 phút trên điện thoại, tư vấn miễn phí.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteUrl,
    siteName: "Việc Làm KCN Thái Nguyên",
    title: "ĐĂNG KÝ NHU CẦU TÌM VIỆC - KCN THÁI NGUYÊN",
    description:
      "Điền nhanh thông tin trong 1 phút để được tư vấn công việc phù hợp tại các KCN Thái Nguyên. Hỗ trợ miễn phí, bảo mật thông tin.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ĐĂNG KÝ NHU CẦU TÌM VIỆC - KCN THÁI NGUYÊN",
    description:
      "Điền nhanh thông tin trong 1 phút để được tư vấn công việc phù hợp tại các KCN Thái Nguyên.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={inter.className}>
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}

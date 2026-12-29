# Hệ Thống Thu Thập Nhu Cầu Tìm Việc KCN Thái Nguyên

Ứng dụng web tối ưu cho người lao động khu công nghiệp tại Thái Nguyên mở trực tiếp từ link Zalo trên điện thoại Android/iPhone, kết hợp trang quản trị `/admin` bảo mật bằng Supabase Auth và xuất Excel (`.xlsx`).

## Tính năng chính

- **Trang công khai (`/`)**:
  - Giao diện mobile-first, tông xanh dương/trắng tin cậy, nút bấm cao tối thiểu `48px`.
  - Chọn nhanh bằng nút Pills/Chips, kiểm tra SĐT Việt Nam 10 số, chống bot (honeypot).
  - Chặn gửi trùng cùng SĐT trong 10 phút; gửi lại sau 10 phút vẫn lưu và gắn cờ `is_duplicate = true`.
  - Tích hợp sẵn Meta Open Graph (`/opengraph-image`) để chia sẻ link qua Zalo hiển thị đẹp mắt.
  - Màn hình thành công kèm nút **Nhắn Zalo ngay**.
- **Trang quản trị (`/admin` & `/admin/login`)**:
  - Đăng nhập bằng Supabase Auth, bảo vệ route qua Next.js Middleware.
  - Dashboard thống kê tổng ứng viên và 7 trạng thái xử lý.
  - Tìm kiếm theo tên/SĐT, lọc theo khu vực, công ty, ca làm, mức lương, thời gian đi làm, trạng thái.
  - Thao tác 1 chạm: Gọi điện (`tel:`), mở chat Zalo (`https://zalo.me/...`), đổi trạng thái nhanh, ghi chú tư vấn, sửa/xóa hồ sơ.
  - Xuất danh sách đang lọc ra file Excel (`.xlsx`).
  - Quản lý danh sách công ty: Thêm, Sửa, Bật/Tắt hiển thị trên form công khai.

---

## Bước 1: Tạo dự án Supabase và chạy Schema SQL

1. Truy cập [https://supabase.com](https://supabase.com) và đăng nhập.
2. Nhấn **New Project**, đặt tên dự án (ví dụ `tuyen-dung-thai-nguyen`), chọn Region gần nhất (Singapore), đặt mật khẩu Database và chờ khởi tạo.
3. Trong menu bên trái, chọn **SQL Editor** → **New query**.
4. Mở file `supabase/schema.sql` trong dự án này, sao chép toàn bộ nội dung dán vào SQL Editor và nhấn **Run**.
   - Script sẽ tự động tạo bảng `companies`, `applications`, seed 11 công ty mẫu tại Thái Nguyên, và bật **Row Level Security (RLS)** chặt chẽ (`anon` chỉ được `INSERT` đơn mới và `SELECT` các công ty đang bật).

---

## Bước 2: Tạo tài khoản Admin

1. Trong Supabase Dashboard, chọn **Authentication** → **Users**.
2. Nhấn **Add user** → **Create new user**.
3. Nhập **Email** và **Password** cho tài khoản quản trị viên.
4. Tích chọn **Auto Confirm User** (để đăng nhập ngay không cần xác minh email) rồi nhấn **Create user**.

---

## Bước 3: Lấy khóa API và cấu hình biến môi trường

1. Trong Supabase Dashboard, vào **Project Settings** → **API**.
2. Sao chép các giá trị sau:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` *(lưu ý: chỉ dùng ở server cho API `/api/applications`, tuyệt đối không đặt prefix `NEXT_PUBLIC_`)*
3. Tạo file `.env.local` từ `.env.example`:

```bash
cp .env.example .env.local
```

Điền đầy đủ thông tin vào `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_ZALO_LINK=https://zalo.me/0987654321
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## Bước 4: Chạy thử trên máy cá nhân (Local)

Yêu cầu cài đặt **Node.js 20+** (hoặc LTS mới nhất).

```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển
npm run dev
```

Mở trình duyệt tại:
- Trang công khai: `http://localhost:3000`
- Trang quản trị: `http://localhost:3000/admin`

Kiểm tra build production trước khi deploy:

```bash
npm run build
```

---

## Bước 5: Deploy lên Vercel

1. Đẩy mã nguồn lên GitHub (hoặc GitLab/Bitbucket).
2. Truy cập [https://vercel.com](https://vercel.com) → **Add New...** → **Project**, chọn repository vừa đẩy.
3. Trong mục **Environment Variables**, thêm đầy đủ 5 biến giống `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_ZALO_LINK`
   - `NEXT_PUBLIC_SITE_URL` *(đặt thành URL domain Vercel của bạn, ví dụ `https://tuyen-dung-thai-nguyen.vercel.app`, để ảnh Open Graph chia sẻ lên Zalo hiển thị chuẩn)*
4. Nhấn **Deploy** và chờ hoàn tất.
5. Sau khi có domain chính thức, nếu cần cập nhật `NEXT_PUBLIC_SITE_URL`, hãy sửa trong Vercel Settings → Environment Variables rồi chọn **Redeploy**.

# La Bàn – mục tiêu và nhật ký

Web cá nhân để theo dõi mục tiêu và ghi nhật ký mỗi ngày. Dữ liệu đồng bộ qua Supabase, đăng nhập bằng link gửi qua email.

## Cài đặt Supabase (một lần)

1. Tạo project mới ở supabase.com (gói Free).
2. **SQL Editor** → dán nội dung `supabase.sql` → Run.
3. **Authentication → URL Configuration**: đặt *Site URL* và thêm vào *Redirect URLs* địa chỉ web, ví dụ `https://<tên-github>.github.io/loi/`.
4. **Project Settings → API**: chép *Project URL* và khoá *anon / publishable* vào `config.js`.
5. Sau khi đăng nhập lần đầu, nên tắt **Authentication → Sign In / Providers → Allow new users to sign up** để chỉ mình bạn dùng được.

Khoá anon là khoá công khai, đặt trong web là bình thường; dữ liệu được bảo vệ bằng Row Level Security trong `supabase.sql`. Không bao giờ đặt khoá `service_role` vào đây.

## Cấu trúc

- `index.html` – giao diện (template)
- `runtime.js` – bộ dựng giao diện nhỏ
- `app.js` – logic và lưu trữ
- `config.js` – cấu hình Supabase
- `vendor/supabase.js` – thư viện supabase-js 2.120.0 (bản UMD)

Không có `config.js` hợp lệ thì web vẫn chạy, dữ liệu lưu tạm trên trình duyệt.

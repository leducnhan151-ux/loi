# La Bàn: hệ thống thiết kế

Tài liệu này mô tả các giá trị chuẩn (token) dùng trong `index.html`. Định nghĩa nằm ở khối `:root` trong thẻ `<style>` đầu trang.

**Quy tắc chung:** giao diện mới dùng `var(--…)`, không viết thẳng mã màu, cỡ chữ, bo góc hay bóng đổ.

**Ngoại lệ:**
- Hình minh họa SVG (núi, trời, sông) được dùng màu riêng.
- Thuộc tính `fill` và `stroke` trên SVG không nhận `var()`.

## 1. Màu theo vai trò

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--c-ink` | #1F2B27 | Chữ chính |
| `--c-ink-2` | #3F4A45 | Chữ phụ, mô tả |
| `--c-ink-3` | #56625C | Chữ mờ: ngày giờ, chú thích (vẫn đạt 4,5:1 trên nền giấy) |
| `--c-ink-inv` | #F3F5F1 | Chữ trên nền tối |
| `--c-forest` | #1F3A32 | Thương hiệu: menu, nút chính trung tính |
| `--c-green` | #1D5E42 | Liên kết |
| `--c-accent` | #E8A86B | Điểm nhấn: nút Ghi nhanh, viền focus, trạng thái đang chọn |
| `--c-accent-soft` / `--c-accent-ink` | #F6E7C8 / #7A4A12 | Thẻ nhắc nhở và chữ trên nền đó |
| `--c-paper` | #F3EFE5 | Nền trang |
| `--c-surface` | #FFFDF8 | Nền thẻ thông tin |
| `--c-surface-2` | #FBFBF7 | Nền hộp thoại |
| `--c-line-soft` | #E4E7DF | Nền nút phụ, nhóm chọn |
| `--c-line` | #C9CFC3 | Viền trang trí |
| `--c-line-strong` | #7F8A80 | Viền ô nhập, nút viền (≥3:1) |
| `--c-run*` | #BE5220, #D9622B, #9A3F15, #7A3412, #F8E3D7 | Chạy bộ (buổi sáng) |
| `--c-study*` | #3A6FC4, #234E91, #1B355E, #8FB3EA, #DFE8F7 | IELTS (buổi tối) |
| `--c-sand*` | #F3D9A8, #D9C39A, #2B2113 | Nút trên nền tối, câu nói |

**Màu từng núi mục tiêu** lấy từ `PAL` trong `app.js`. Mỗi núi có ba màu:
- `color`: nền nút, đã chỉnh để chữ trắng đạt ≥4,5:1;
- `ink`: chữ đậm;
- `soft`: nền nhạt.

## 2. Chữ

Tiêu đề, câu trích và con số lớn dùng **Lora**. Mọi chữ còn lại dùng **Be Vietnam Pro**.

| Token | px | Dùng cho |
|---|---|---|
| `--fs-xs` | 12 | Nhãn nhỏ, huy hiệu |
| `--fs-sm` | 13 | Chú thích, nhãn "Tuần này" |
| `--fs-base` | 14 | Nút phụ, menu |
| `--fs-md` | 15 | Nội dung chính |
| `--fs-lg` | 16 | Nút chính, câu dịch |
| `--fs-xl` | 18 | Trạng thái đã xong, nhãn khung |
| `--fs-2xl` | 20 | Câu trích phụ |
| `--fs-3xl` | 24 | Tiêu đề thẻ (h2) |
| `--fs-4xl` | 28 | Câu nói hôm nay, số liệu vừa |
| `--fs-5xl` | 34 | Phần trăm tiến độ |
| `--fs-6xl` | 44 | Band IELTS |
| `--fs-display` | 56 | Tiêu đề trang (h1), giống nhau ở mọi màn |

Không dùng nửa pixel. Thang có 12 bậc, thay cho 25 giá trị cũ. Mọi trang đều có `h1` cỡ `--fs-display`; màn Hôm nay dùng lời chào theo giờ.

## 3. Bo góc

| Token | px | Dùng cho |
|---|---|---|
| `--r-xs` | 4 | Thanh tiến độ nhỏ, chú giải |
| `--r-sm` | 8 | Ô đánh dấu, ô nhỏ |
| `--r-md` | 12 | **Mọi nút và ô nhập** |
| `--r-lg` | 16 | Ô trong thẻ, thông báo |
| `--r-card` | 24 | **Mọi thẻ và hộp thoại** |
| `--r-pill` | 999 | Nhãn, viên thuốc, lối tắt núi |

## 4. Khoảng cách

Dùng thang 4 · 8 · 12 · 16 · 20 · 24 · 28 · 32 · 40. Có thêm biến `--s-1` … `--s-10` cho mã mới. Dưới 16px được phép dùng 2, 6, 10, 14 cho các chi tiết nhỏ.

| Chỗ dùng | Giá trị |
|---|---|
| Đệm trong thẻ | `--card-pad` = 24px 28px |
| Khoảng giữa các thẻ trong cột | 20px |
| Khoảng giữa các khối trang | 32px |

## 5. Bóng đổ (3 mức)

| Token | Dùng cho |
|---|---|
| `--sh-1` | Chip biểu tượng, nút nổi nhẹ |
| `--sh-2` | Mọi thẻ |
| `--sh-3` | Lớp nổi: hộp thoại, nút Ghi nhanh, thông báo, trạng thái rê chuột `.lift` |

Viền focus (`outline 3px --c-accent`) và các vòng `inset` không tính là bóng đổ.

## 6. Hai loại thẻ

1. **Thẻ hành động**:
   - Nền màu, gradient hoặc nền nhạt của núi, kèm hình minh họa góc phải.
   - Dùng cho Chạy bộ, IELTS và từng núi mục tiêu.
   - Luôn có một nút chính để ghi nhận.
2. **Thẻ thông tin**:
   - Nền `--c-surface` trắng ngà, class `.card`.
   - Dùng cho Nhịp tuần, Việc hôm nay, Hành trình và Một câu buổi tối.

Cả hai loại dùng chung `--r-card`, `--card-pad` và `--sh-2`.

## 7. Nút ghi nhận

| Trạng thái | Hình thức | Ví dụ |
|---|---|---|
| Chưa làm | Nút chính, mở đầu bằng **"Ghi …"** | "Ghi buổi chạy sáng nay", "Ghi buổi học tối nay", "Ghi +23 trang", "Ghi đã làm hôm nay" |
| Đã làm | Huy hiệu "✓ Đã …" | "✓ Đã ghi +23 trang", "✓ Đã làm hôm nay" |

Ngay cạnh huy hiệu luôn có nút **Hoàn tác** hoặc **Đổi ý**.

## 8. Chuyển động

**Thời lượng:**
- Phản hồi nút: 200ms.
- Thẻ và trang: 260–360ms, kiểu `ease-out`.
- Chuyển cảnh bản đồ: dài hơn, vì có chủ đích.

**Không lặp vô hạn:** `ping`, `bob`, `tw` (sao) và mây chỉ lặp vài vòng rồi dừng.

**Chế độ giảm chuyển động:**
- Bật bằng công tắc "Giảm chuyển động" ở menu. Lựa chọn được lưu trong `localStorage['loi.motion']` và áp dụng qua class `html.calm`.
- Nếu hệ điều hành đang bật giảm chuyển động và người dùng chưa chọn, app hiện một gợi ý để chọn một lần.

**Hiệu năng:** chỉ tạo hiệu ứng bằng `transform` và `opacity`. Núm công tắc dùng `translateX`.

## 9. Truy cập (WCAG 2.1 AA)

- Chữ đạt ≥4,5:1; viền ô nhập và nút đạt ≥3:1.
- Vùng bấm ≥44×44px.
- Có liên kết "Bỏ qua, tới nội dung chính".
- Hộp thoại giữ focus bên trong; Esc đóng; focus quay về nút đã mở.
- Danh sách có `role="list"`.

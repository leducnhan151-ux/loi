# Bản đồ sống: ý tưởng chờ làm

Các ý tưởng đã chốt, gom lại để làm một lần khi chỉnh bản mẫu lần sau.

## Thêm mục tiêu (chốt 16/12/2026)

- **Vị trí núi mới:** tự xếp theo hạn chót.
  - Mục tiêu gần hạn mọc gần đường mòn hôm nay; mục tiêu dài hạn mọc xa hơn.
  - Người dùng không phải đặt tay.
- **Độ cao núi:** theo độ lớn mục tiêu (tổng số buổi, trang hoặc trạm, và độ dài thời gian).
  - Ví dụ 200 buổi IELTS cao hơn 5 trạm Blog.
- **Khi thêm:** núi mọc lên có chuyển động, rừng lan ra quanh chân núi, cắm cờ màu của mục tiêu, có đường leo và người leo ở chân núi.
- **Mục tiêu đã xong:** núi giữ nguyên, cờ đổi sang vàng, trên đỉnh có ụ đá ghi ngày chinh phục.
- **Tạm dừng:** sương phủ mờ ngọn núi, người leo dựng lều nghỉ giữa sườn.
- **Bỏ:** núi lún dần thành đồi thấp, vẫn còn dấu vết trên bản đồ.

## Ghi chú kỹ thuật

- Bản mẫu hiện chỉ chứa được **4 núi**: shader địa hình dùng `vec4` cho 4 mục tiêu.
  - Để thêm tùy ý, cần chuyển phần độ cao từng núi sang texture hoặc mảng.
- Tầng "Mục tiêu năm" cần tự phóng to hoặc thu nhỏ cho vừa mọi đỉnh khi có nhiều núi.

## Câu hỏi còn mở

- Dòng IELTS "Đã học Đọc 45 phút lúc 22:10": có bỏ giờ giống dòng chạy bộ không?
- Thanh menu bên trái trên máy bạn có bị mất thật không, hay ảnh chụp chỉ bị cắt?

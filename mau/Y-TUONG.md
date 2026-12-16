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

## Thể hiện "đang đi đến đâu" rõ và hấp dẫn hơn (chốt 16/12/2026)

Hiện tại tiến độ chỉ là vòng màu trên sườn núi, một người leo nhỏ và nhãn %, nên chưa đủ rõ. Sẽ làm cả 5 phần sau:

1. **Các trạm trên đường lên đỉnh** (kiểu leo Everest)
   - Gồm Trại gốc, Trại 1, Trại 2, Trại 3 và Đỉnh; mỗi trạm ứng với 25%.
   - Trạm đã tới: có cờ cắm và lều sáng đèn.
   - Trạm kế tiếp: ghi chú tay kiểu "còn 12 buổi tới Trại 3".
2. **Nắng phủ phần đã leo**
   - Phần núi đã leo được ánh vàng rực như bình minh tràn lên sườn.
   - Phần còn lại nằm trong bóng lạnh và tuyết.
   - Khi đánh dấu một buổi, vệt nắng dâng lên thêm.
3. **Lát cắt núi khi bấm vào** (thay cho thẻ mục tiêu hiện tại)
   - Bảng bên cạnh vẽ hình dáng ngọn núi giống app leo núi.
   - Trên đó có đường đi, chấm "bạn ở đây", các trạm, phần còn lại và ngày dự kiến lên đỉnh theo nhịp hiện tại.
4. **Người leo "kế hoạch" đi cùng**
   - Một bóng mờ đứng ở chỗ đáng lẽ phải tới, tính theo hạn chót.
   - Đi trước kế hoạch thì hiện màu xanh, ví dụ "nhanh hơn kế hoạch 6 buổi".
   - Bị tụt lại thì hiện màu cam, ví dụ "chậm 4 buổi".
5. **Dãy núi chân trời** (dải tổng quan)
   - Một dải ngang phía dưới vẽ bóng mọi ngọn núi xếp cạnh nhau.
   - Mỗi núi được tô màu tới độ cao đã leo, kèm %; nếu có bóng "kế hoạch" thì hiện luôn trên dải.
   - Bấm vào núi nào thì bản đồ bay tới núi đó.

## Bớt cảnh phụ, dồn chi tiết vào đường đi và mục tiêu (chốt 16/12/2026)

**Lược bỏ** (cách hiểu của Claude, chờ bạn xác nhận):
- 3 con suối và 3 hồ nước, cùng tên các hồ, suối.
- Chim bay.
- Cây rải rác, rừng xa và tên "Rừng Kỷ Luật".
- Phần đất ngoài khu vực đường đi và các núi mục tiêu chỉ còn là nền giấy phác nhẹ, ít màu, để mắt dồn vào đường đi và đỉnh núi.

**Giữ lại:**
- Rừng trên sườn núi mục tiêu.
- Lửa trại và lều ở chỗ hôm nay; lều trạm tuần; ụ đá đầu tháng.
- Ánh sáng đổi theo giờ.

**Chi tiết sẽ thêm quanh đường đi** (đề xuất, chờ bạn duyệt):
- **Đường phía trước tỏa nhánh tới từng đỉnh:** từ chỗ hôm nay, đường mòn chia nhánh dẫn tới mọi núi mục tiêu, không chỉ riêng IELTS. Nhìn là thấy mình đang đứng đâu so với từng mục tiêu.
- **Biển chỉ đường ở ngã rẽ:** ví dụ "↗ IELTS · còn 116 buổi", "↖ Chạy bộ · còn 63 buổi".
- **Dấu chân có hình:** ngày chạy là dấu giày, ngày học IELTS là cuốn sách mở, ngày làm cả hai có cả hai dấu, ngày trống là vòng nhạt.
- **Ngày có ghi chú:** cắm một cờ giấy nhỏ; rê chuột vào là hiện nội dung.
- **Vùng quanh đường đi và núi mục tiêu:** có màu và chi tiết đậm hơn, càng xa càng nhạt dần thành nét phác.

## Ghi chú kỹ thuật

- Bản mẫu hiện chỉ chứa được **4 núi**: shader địa hình dùng `vec4` cho 4 mục tiêu.
  - Để thêm tùy ý, cần chuyển phần độ cao từng núi sang texture hoặc mảng.
- Tầng "Mục tiêu năm" cần tự phóng to hoặc thu nhỏ cho vừa mọi đỉnh khi có nhiều núi.
- Người leo "kế hoạch" và ngày dự kiến lên đỉnh cần thêm dữ liệu cho mỗi mục tiêu: ngày bắt đầu và hạn chót.

## Câu hỏi còn mở

- Dòng IELTS "Đã học Đọc 45 phút lúc 22:10": có bỏ giờ giống dòng chạy bộ không?
- Thanh menu bên trái trên máy bạn có bị mất thật không, hay ảnh chụp chỉ bị cắt?

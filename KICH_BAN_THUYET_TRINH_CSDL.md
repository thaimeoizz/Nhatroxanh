# KỊCH BẢN THUYẾT TRÌNH: NHÀ TRỌ XANH

**Thời lượng:** 12–15 phút. **Trọng tâm:** sơ đồ ER và cơ sở dữ liệu.

## 1. Mở đầu: dự án, lý do và giải pháp (0–2 phút)

**Nói:**

> “Nhà Trọ Xanh là hệ thống quản lý khu nhà trọ. Hệ thống cần lưu thông tin về phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và sự cố bảo trì.”

> “Nếu quản lý bằng sổ sách, việc tra cứu và tổng hợp dữ liệu sẽ mất thời gian, dễ sai sót và khó kiểm tra tính chính xác. Giải pháp của nhóm em là xây dựng một cơ sở dữ liệu quan hệ trên PostgreSQL, từ mô hình ER đến các bảng, ràng buộc và truy vấn SQL để hỗ trợ quản lý và báo cáo.”

**Câu chuyển ý:**

> “Sau khi nêu lý do và giải pháp, nhóm em sẽ đi vào phần chuyên môn trước tiên: mô hình ER.”

**Hướng dẫn:** Nói ngắn gọn về dự án và lý do; không đi vào chi tiết giao diện hoặc đọc lại yêu cầu đề bài.

## 2. Sơ đồ ER (2–6 phút)

### 2–3 phút: quy ước về hình và thuộc tính

**Cho xem:** `hinh/so_do_ER.jpg`.

**Nói:**

> “Trên sơ đồ ER, hình chữ nhật là thực thể, oval là thuộc tính và hình thoi là mối liên kết. Thuộc tính được gạch chân là khóa; `(UQ)` nghĩa là duy nhất; oval nét kép là thuộc tính đa trị.”

**Các quy ước cần giải thích:**

| Ký hiệu trên sơ đồ | Định nghĩa | Ví dụ trong sơ đồ |
|---|---|---|
| Hình chữ nhật | **Thực thể:** đối tượng cần lưu trữ trong hệ thống. | `PhongTro`, `HopDong`, `HoaDon` |
| Oval | **Thuộc tính:** thông tin của thực thể hoặc của mối liên kết. | `ten_phong`, `vai_tro` |
| Oval nét kép | **Thuộc tính đa trị:** một thực thể có thể có nhiều giá trị cùng lúc. | `tien_nghi` của `PhongTro` |
| Chữ gạch chân trong oval | **Thuộc tính khóa:** dùng để định danh từng bản ghi của thực thể. | `ma_phong`, `ma_khach`, `so_hop_dong` |
| `(UQ)` | **Ràng buộc duy nhất:** giá trị không được trùng; đây không nhất thiết là khóa chính. | `ten_phong (UQ)`, `cccd (UQ)` |
| Hình thoi | **Mối liên kết:** quan hệ giữa hai hoặc nhiều thực thể. | `Thuê`, `Tham gia`, `Sử dụng` |
| Đường nối | Thể hiện sự liên hệ giữa thực thể, mối liên kết và thuộc tính. | Nối `PhongTro` với `Thuê`, nối `Thuê` với `HopDong` |

**Hướng dẫn:** Chỉ vào từng ký hiệu khi nói. Bảng trên là ghi chú để giải thích chi tiết nếu thầy hỏi; không cần đọc hết bảng trong buổi trình bày.

### 3–4 phút: các thực thể

**Nói:**

> “Mô hình có 8 thực thể: PhongTro, KhachThue, HopDong, HoaDon, DichVu, PhieuThuChi, SuCoBaoTri và LichSuGia. Mỗi thực thể đại diện cho một đối tượng cần lưu trữ trong hệ thống.”

**Hướng dẫn:** Chỉ lần lượt vào các hình chữ nhật; không cần đọc hết thuộc tính của từng thực thể.

### 4–5 phút: bản số và các mối liên kết

**Quy ước bản số:**

| Ký hiệu | Ý nghĩa |
|---|---|
| `1` | Một bản ghi ở phía đó của mối liên kết. |
| `N` hoặc `M` | Nhiều bản ghi ở phía đó; `N` và `M` là hai phía, không nhất thiết bằng nhau. |
| `1–N` | Quan hệ một–nhiều: một bản ghi phía “một” có thể liên kết với nhiều bản ghi phía “nhiều”. |
| `N–M` | Quan hệ nhiều–nhiều: nhiều bản ghi ở cả hai phía có thể liên kết với nhau. |

**Nói:**

> “`1` nghĩa là một bản ghi, `N` hoặc `M` nghĩa là nhiều bản ghi. `1–N` là một–nhiều, còn `N–M` là nhiều–nhiều. Sơ đồ có 7 mối liên kết: PhongTro–HopDong là 1–N; HopDong–KhachThue là N–M qua Tham gia; PhongTro–SuCoBaoTri là 1–N; HopDong–HoaDon là 1–N; HoaDon–DichVu là N–M qua Sử dụng; HoaDon–PhieuThuChi là 1–N; DichVu–LichSuGia là 1–N.”

**Hướng dẫn:** Chỉ vào các hình thoi tương ứng. Nếu thời gian gấp, chỉ giải thích kỹ ba mối quan hệ: Thuê, Tham gia và Sử dụng.

### 5–6 phút: thuộc tính đặc biệt và thuộc tính của mối liên kết

**Nói:**

> “`tien_nghi` được vẽ bằng oval nét kép vì là thuộc tính đa trị: một phòng có thể có nhiều tiện nghi. `thoi_han_con_lai` là thuộc tính dẫn xuất vì giá trị của nó được tính từ ngày kết thúc hợp đồng và ngày hiện tại, không cần lưu riêng trong bảng. Ngoài ra, mối liên kết Tham gia có thuộc tính `vai_tro`, còn mối liên kết Sử dụng có `don_gia_chot`.”

**Giải thích thêm:**

- **Thuộc tính của thực thể:** thuộc về một đối tượng, ví dụ `ten_phong` của `PhongTro`.
- **Thuộc tính của mối liên kết:** thuộc về chính quan hệ giữa các thực thể, ví dụ `vai_tro` của `Tham gia` và `don_gia_chot` của `Sử dụng`.
- **Thuộc tính dẫn xuất:** giá trị được tính từ dữ liệu có sẵn; `thoi_han_con_lai` được tính từ `ngay_ket_thuc` và ngày hiện tại.

**Câu chuyển ý:**

> “Từ sơ đồ ER này, nhóm em sẽ chuyển các thực thể, mối liên kết và thuộc tính đặc biệt thành các bảng quan hệ.”

## 3. Chuyển ER sang mô hình quan hệ (6–8 phút)

**Nói:**

> “Khi chuyển sang mô hình quan hệ, 8 thực thể thành 8 bảng chính. Ba bảng phát sinh thêm là `tiennghiphong`, `thamgia` và `sudung`. Kết quả là 11 bảng, 54 cột và 10 khóa ngoại.”

**Giải thích từng bảng phát sinh:**

- **`tiennghiphong`:** tách thuộc tính đa trị `tien_nghi`. Mỗi phòng có nhiều tiện nghi nên mỗi tiện nghi nằm trên một dòng; khóa chính là `(ma_phong, tien_nghi)`.
- **`thamgia`:** tách quan hệ nhiều – nhiều giữa HopDong và KhachThue; khóa chính là `(so_hop_dong, ma_khach)`, kèm `vai_tro` để ghi nhận vai trò của khách.
- **`sudung`:** tách quan hệ nhiều – nhiều giữa HoaDon và DichVu; khóa chính là `(ma_hoa_don, ma_dich_vu)`, kèm `don_gia_chot` để giữ giá đã chốt.

**Các quy tắc khác:**

- Quan hệ 1–N được chuyển thành khóa ngoại ở bảng phía “nhiều”.
- `thoi_han_con_lai` là thuộc tính dẫn xuất nên không cần lưu thành cột; khi cần sẽ tính bằng SQL.

**Câu chuyển ý:**

> “Sau khi có các bảng, cần khóa và ràng buộc để dữ liệu giữa chúng luôn đúng.”

## 4. Khóa và ràng buộc (8–10 phút)

**Nói:**

> “Khóa chính dùng để định danh duy nhất từng dòng và không được để trống. Khóa ngoại trỏ tới khóa chính của bảng cha, giúp dữ liệu giữa các bảng liên kết với nhau và giữ toàn vẹn tham chiếu.”

**Giải thích `UNIQUE`:**

> “`UNIQUE` dùng để ngăn dữ liệu trùng. Ví dụ `UNIQUE(so_hop_dong, ky_thang)` đảm bảo trong một hợp đồng, mỗi kỳ tháng chỉ có một hóa đơn.”

**Giải thích `CHECK`:**

> “`CHECK` dùng để giới hạn giá trị, ví dụ giá thuê không âm, tiền cọc không âm hoặc ngày kết thúc phải sau ngày bắt đầu.”

**Lưu ý khi nói:** Chỉ cần nêu hai ví dụ chính là `UNIQUE` và `CHECK`; phần còn lại dùng để trả lời câu hỏi.

**Nếu thầy hỏi về xóa dữ liệu:**

> “`CASCADE` xóa bản ghi con theo bản ghi cha; `RESTRICT` không cho xóa nếu còn bản ghi con; `SET NULL` đưa khóa ngoại của bản ghi con về NULL.”

**Câu chuyển ý:**

> “Sau khi có cấu trúc bảng và ràng buộc, nhóm em sẽ demo một câu SQL để thấy các bảng được nối với nhau như thế nào.”

## 5. Demo SQL (10–12 phút)

**Chuẩn bị:** Mở Supabase SQL Editor của dự án. Chỉ chạy một câu `SELECT`; không chạy nhóm thay đổi dữ liệu và không chạy toàn bộ `schema.sql` trên database thật.

**Chạy đúng câu sau:**

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

**Nói trước khi chạy:**

> “Câu này dùng `JOIN` qua bảng trung gian `thamgia` để nối khách thuê với hợp đồng và phòng. Đây chính là cách quan hệ nhiều – nhiều trong ER được cài trên SQL.”

**Giải thích từng phần:**

- `FROM khachthue k`: lấy dữ liệu từ bảng khách thuê.
- `JOIN thamgia tg ON tg.ma_khach = k.ma_khach`: nối khách với bảng trung gian theo mã khách.
- `JOIN hopdong h ON h.so_hop_dong = tg.so_hop_dong`: nối tiếp với hợp đồng theo số hợp đồng.
- `JOIN phongtro p ON p.ma_phong = h.ma_phong`: nối với phòng theo mã phòng.
- `SELECT`: chọn các cột cần hiển thị.
- `ORDER BY k.ho_ten`: sắp kết quả theo tên khách.

**Nói sau khi chạy:**

> “Kết quả gồm khách, hợp đồng, phòng và vai trò của khách trong hợp đồng. Vì câu này dùng `JOIN`, chỉ những khách có tham gia hợp đồng mới xuất hiện.”

## 6. Report/view và kết luận (12–15 phút, phần mở rộng)

**Chạy nếu view đã tồn tại:**

```sql
SELECT * FROM v_doanh_thu_theo_thang ORDER BY ky_thang;
```

**Nói:**

> “View `v_doanh_thu_theo_thang` là một report trên CSDL. Nó tổng hợp theo từng tháng: số hóa đơn, doanh thu, số đã thu và số còn nợ. VIEW lưu câu truy vấn để dùng lại, không lưu dữ liệu riêng.”

**Các report có thể nêu thêm:**

- Tỉ lệ lấp đầy phòng từ câu C1.
- Thu chi theo loại phiếu và quỹ tiền cọc từ các câu C5, C6.
- Sự cố bảo trì theo trạng thái từ câu C8.

**Kết luận:**

> “Tóm lại, nhóm em đã đi từ dự án và lý do, qua sơ đồ ER, chuyển sang mô hình quan hệ, đặt khóa và ràng buộc, rồi dùng SQL và view để khai thác dữ liệu trên CSDL.”

Nếu chỉ cần **12 phút**, bỏ phần report/view mở rộng và dùng câu kết luận ngay sau phần demo SQL.

## 7. Hỏi đáp nếu buổi thi đủ 20 phút

Dành **8 phút hỏi đáp** nếu trình bày 12 phút, hoặc **5 phút** nếu trình bày 15 phút.

### Câu hỏi có thể gặp

**Vì sao 8 thực thể lại thành 11 bảng?**

> “Vì `tien_nghi` là thuộc tính đa trị cần một bảng riêng; hai quan hệ nhiều – nhiều `Tham gia` và `Sử dụng` cần hai bảng trung gian. Tổng cộng là 8 + 3 = 11 bảng.”

**Khóa chính và khóa ngoại khác nhau thế nào?**

> “Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ và giữ toàn vẹn tham chiếu.”

**Vì sao `phieuthuchi.ma_hoa_don` không đặt UNIQUE?**

> “Một hóa đơn có thể được thu nhiều lần, mỗi lần thu là một phiếu riêng. Nếu đặt UNIQUE thì phiếu thu thứ hai của cùng hóa đơn sẽ bị database chặn. File `schema.sql` hiện tại để cột này là khóa ngoại cho phép NULL và không có UNIQUE.”

**`CHECK` và `FOREIGN KEY` khác nhau thế nào?**

> “`CHECK` giới hạn giá trị theo một điều kiện được định nghĩa. `FOREIGN KEY` bắt cột phải trỏ tới một bản ghi có thật ở bảng khác.”

**`JOIN` và `LEFT JOIN` khác nhau thế nào?**

> “`JOIN` chỉ trả về các dòng có khớp ở cả hai bảng. `LEFT JOIN` giữ tất cả dòng ở bảng bên trái, ngay cả khi không có dòng khớp ở bảng bên phải.”

**Vì sao `thoi_han_con_lai` không cần lưu trong bảng?**

> “Đó là thuộc tính dẫn xuất, có thể tính từ `ngay_ket_thuc` và ngày hiện tại khi truy vấn, nên không cần lưu riêng thành cột.”

**VIEW và report trên CSDL dùng để làm gì?**

> “VIEW lưu một câu truy vấn để dùng lại. Report là kết quả có ý nghĩa nghiệp vụ, ví dụ doanh thu theo tháng, tỉ lệ lấp đầy phòng hoặc thu chi theo loại phiếu.”

**Nếu cần nêu đóng góp:** Nguyễn Quang Thái 60% phụ trách thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng hệ thống; Nguyễn Thị Mỹ Linh 40% phụ trách khảo sát, mô tả ràng buộc, kiểm thử và chuẩn bị báo cáo/trình bày.

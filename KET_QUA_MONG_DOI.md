# KẾT QUẢ MONG ĐỢI KHI CHẠY THỬ

> **Lưu ý mới:** file `truy_van.sql` đã được sửa để **chạy được trên mọi cơ sở dữ liệu**, kể cả cơ sở dữ liệu nhà trọ bạn đang dùng. Câu lệnh không còn gắn cứng năm, mã phòng hay kỳ tháng nữa. Vì vậy khi chạy trên dữ liệu thật của bạn, **số liệu sẽ khác** các con số ghi dưới đây — đó là đúng, không phải lỗi. Cách hiểu: *ra được kết quả, không báo lỗi* là đạt.

Tài liệu này ghi sẵn **kết quả đúng** của các câu lệnh trong `truy_van.sql` (48 câu), tính trên bộ dữ liệu mẫu nằm trong `schema.sql`. Khi bạn chạy từng câu trong Supabase, hãy mở tài liệu này ra so: giống là đúng, khác thì chép lại kết quả thật rồi nhờ kiểm tra.

---

## 1. Chuẩn bị trước khi thử

**Tạo chỗ thử riêng** (không đụng tới dữ liệu của app):

1. Vào supabase.com → **New project** → đặt tên `nhatroxanh-test` → đặt mật khẩu → tạo.
2. Đợi khoảng 2 phút cho dự án chạy xong.
3. Vào **SQL Editor** → **New query**.
4. Mở file `schema.sql`, copy toàn bộ, dán vào → **Run**. Báo `Success` là xong.
5. Muốn thử câu nào trong `truy_van.sql` thì copy **đúng câu đó**, xóa hết ô trắng (Ctrl+A → Delete), dán vào, **Run**.

**Số bản ghi sau khi chạy `schema.sql`** (chạy câu G3 hoặc câu cuối file để kiểm tra):

| Bảng | Số bản ghi |
|---|---|
| phongtro | 6 |
| tiennghiphong | 16 |
| khachthue | 5 |
| hopdong | 3 |
| thamgia | 5 |
| dichvu | 5 |
| lichsugia | 3 |
| hoadon | 6 |
| sudung | 13 |
| sucobaotri | 3 |
| phieuthuchi | 17 |

---

## 2. Kết quả nhóm A — Truy vấn cơ bản

**A1.** Liệt kê phòng, sắp theo giá tăng dần → **6 dòng**, rẻ nhất là Phòng 103 (2.300.000), đắt nhất Phòng 201 (3.200.000).

**A2.** Phòng trống giá dưới 3.000.000 → **2 dòng**

| ma_phong | ten_phong | gia_thue |
|---|---|---|
| P103 | Phòng 103 | 2300000 |
| P203 | Phòng 203 | 2600000 |

**A3.** Tên khách chứa chữ "an" → **1 dòng**: Nguyễn Văn An.

**A4.** Hợp đồng bắt đầu trong năm 2026 → **3 dòng**: HD01, HD02, HD03.

**A5.** Đếm phòng theo trạng thái → **3 dòng**: Đang thuê 3, Trống 2, Bảo trì 1.

---

## 3. Kết quả nhóm B — Truy vấn kết hợp

**B1.** Phòng kèm tiện nghi → **6 dòng**, mỗi phòng gộp tiện nghi thành một chuỗi. Riêng P201 có 4 tiện nghi (Máy lạnh, Nóng lạnh, Wifi, Gác lửng).

**B2.** Hợp đồng kèm phòng → **3 dòng**: HD01 – Phòng 101, HD02 – Phòng 102, HD03 – Phòng 201.

**B3.** Khách thuê và hợp đồng → **5 dòng** (mỗi khách 1 dòng). Lưu ý **Phạm Thu Dung** cũng có mặt.

**B4.** Hóa đơn kèm phòng và khách chính → **6 dòng**

| ma_hoa_don | ky_thang | ten_phong | khach_chinh | tong_tien | trang_thai_thu |
|---|---|---|---|---|---|
| HDN-202612-P201 | 2026-12 | Phòng 201 | Vũ Đức Hải | 4700000 | Quá hạn |
| HDN-202612-P102 | 2026-12 | Phòng 102 | Lê Hoàng Cường | 4700000 | Thu 1 phần |
| HDN-202612-P101 | 2026-12 | Phòng 101 | Nguyễn Văn An | 4300000 | Chưa thu |
| HDN-202611-P201 | 2026-11 | Phòng 201 | Vũ Đức Hải | 4200000 | Đã thu |
| HDN-202611-P102 | 2026-11 | Phòng 102 | Lê Hoàng Cường | 4500000 | Đã thu |
| HDN-202611-P101 | 2026-11 | Phòng 101 | Nguyễn Văn An | 3650000 | Đã thu |

**B5.** Chi tiết dịch vụ trong hóa đơn → **13 dòng** (đúng bằng số bản ghi bảng `sudung`).

**B6.** Phiếu thu chi kèm hóa đơn → **6 dòng**. Hai phiếu cuối hiện `(thu/chi tay)` vì không gắn hóa đơn nào (PTC05 thu tiền cọc, PTC06 chi bảo trì).

**B7.** Sự cố kèm phòng → **3 dòng**.

---

## 4. Kết quả nhóm C — Truy vấn thống kê

**C1.** Doanh thu theo kỳ tháng → **2 dòng**

| ky_thang | so_hoa_don | tong_tien_hoa_don | da_thu | con_no |
|---|---|---|---|---|
| 2026-11 | 3 | 12350000 | 12350000 | 0 |
| 2026-12 | 3 | 13700000 | 0 | 13700000 |

**C2.** Doanh thu theo phòng năm 2026 → **3 dòng**

| ten_phong | doanh_thu |
|---|---|
| Phòng 102 | 9200000 |
| Phòng 201 | 8900000 |
| Phòng 101 | 7950000 |

**C3.** Thu chi theo loại phiếu → **2 dòng**

| loai_phieu | so_phieu | tong_tien |
|---|---|---|
| Chi | 1 | 300000 |
| Thu | 5 | 16850000 |

**C4.** Tổng điện nước tháng 12/2026 → **1 dòng**: điện 105 kWh, nước 6 m³.

**C5.** Phòng dùng điện nhiều nhất từng kỳ → **5 dòng**. Kỳ 2026-11 hòa nhau (Phòng 101 và Phòng 201 cùng 30); kỳ 2026-12 cả 3 phòng đều 35 nên hiện cả 3.

**C6.** Dịch vụ có tổng giá trị cao nhất → **5 dòng**: Wifi 300.000, Gửi xe máy 100.000, Rác sinh hoạt 60.000, Tiền nước 45.000, Tiền điện 10.500.

**C7.** Tỷ lệ lấp đầy → **1 dòng**

| tong_phong | dang_thue | trong | bao_tri | ty_le_lap_day_pct |
|---|---|---|---|---|
| 6 | 3 | 2 | 1 | 50.00 |

**C8.** Phòng có tổng nợ vượt 5.000.000 → **BẢNG TRỐNG, 0 dòng** (xem mục 7).

---

## 5. Kết quả nhóm D và E

**D1.** Khách chưa từng có hợp đồng → **BẢNG TRỐNG, 0 dòng** (xem mục 7).

**D2.** Phòng chưa từng có hóa đơn → **3 dòng**: Phòng 103 (Trống), Phòng 202 (Bảo trì), Phòng 203 (Trống).

**D3.** Khách chính của phòng đang thuê → **3 dòng**: Phòng 101 – Nguyễn Văn An, Phòng 102 – Lê Hoàng Cường, Phòng 201 – Vũ Đức Hải.

**D4.** Hóa đơn cao hơn trung bình (trung bình = 4.341.667) → **3 dòng**: HDN-202612-P102 (4.700.000), HDN-202612-P201 (4.700.000), HDN-202611-P102 (4.500.000).

**D5.** Kỳ tháng doanh thu cao nhất → **1 dòng**: 2026-12, doanh thu 13.700.000.

**D6.** Khách ở nhiều hợp đồng nhất → **3 dòng**, mỗi người đều 1 hợp đồng (Nguyễn Văn An, Trần Thị Bích, Lê Hoàng Cường).

**E1.** Xếp hạng phòng theo doanh thu → **3 dòng**: hạng 1 Phòng 102 (9.200.000), hạng 2 Phòng 201 (8.900.000), hạng 3 Phòng 101 (7.950.000).

**E2.** Lũy kế theo tháng → **2 dòng**: 2026-11 doanh thu 12.350.000 lũy kế 12.350.000; 2026-12 doanh thu 13.700.000 lũy kế 26.050.000.

**E3.** So sánh với tháng trước → **2 dòng**. Dòng 2026-11 có `thang_truoc` và `chenh_lech` là **NULL** (vì chưa có tháng trước), dòng 2026-12 có chênh lệch **1.350.000**.

**E4.** Phân loại hóa đơn → **6 dòng, tất cả đều "Trung bình"** (vì mọi hóa đơn đều từ 3 triệu đến dưới 5 triệu).

**E5.** Danh sách khách và số hợp đồng → **5 dòng**, mỗi người 1 hợp đồng (vì dùng LEFT JOIN nên không mất khách nào).

**E6.** Doanh thu theo nguồn → **2 dòng**: Tiền điện 367.500, Tiền nước 90.000.

**E7.** Tính thuộc tính dẫn xuất `thoi_han_con_lai` của hợp đồng → mỗi hợp đồng một dòng, cho biết còn bao nhiêu ngày và tình trạng (Còn hiệu lực / Sắp hết hạn / Đã hết hạn). Với dữ liệu mẫu, cả 3 hợp đồng HD01, HD02, HD03 đều có ngày kết thúc trong năm 2026 – 2027 nên kết quả thay đổi tùy ngày chạy câu lệnh.

---

## 6. Nhóm F và G — cẩn thận, chúng làm thay đổi dữ liệu

**Nhóm F hiện đã được vô hiệu hóa bằng dấu `--` trong file, nên chạy file từ đầu đến cuối cũng không làm thay đổi dữ liệu.** Chỉ khi bạn chủ động bỏ dấu `--` thì nhóm này mới thêm / sửa / xóa dữ liệu. Chạy xong thì số liệu không còn giống bảng ở mục 1 nữa. Muốn thử lại từ đầu thì chạy lại `schema.sql`.

Nếu muốn thử nhóm F trên dữ liệu mẫu (không phải dữ liệu thật), bỏ dấu `--` ở đầu từng dòng rồi chạy theo thứ tự: F1 (thêm phòng P999) → F2 (thêm tiện nghi) → F3 (tăng giá một phòng trống thêm 100.000) → F4 (chuyển một phòng trống sang Đang thuê) → F5 (thêm phiếu thu PTC-TEST) → F6 (đánh dấu hóa đơn đó đã thu) → F7 (xóa phiếu PTC-TEST) → F8 (xóa hợp đồng HD-TEST cùng dữ liệu liên quan) → F9 (xóa một phòng trống).

Chạy xong, muốn trả dữ liệu mẫu về như cũ thì chạy lại `schema.sql`.

**Nhóm G — kết quả mong đợi**

- **G1** (hóa đơn mồ côi) → **0 dòng**. Trống là **tốt**, nghĩa là dữ liệu không có lỗi.
- **G2** (khách trong hợp đồng không tồn tại) → **0 dòng**. Trống là **tốt**.
- **G3** (đếm bản ghi 11 bảng) → 11 dòng như bảng ở mục 1 (hoặc ít hơn nếu đã chạy nhóm F).
- **G4, G5** → tạo 2 view, chỉ báo `Success`, không hiện bảng. Muốn xem kết quả thì chạy câu ở G6 (bỏ dấu `--` ở đầu dòng rồi chạy).

---

## 7. Ba câu trả về bảng trống — không phải lỗi

Có 3 câu chạy ra **0 dòng**. Đây là chuyện **bình thường**, vì dữ liệu mẫu quá "đẹp" nên không có trường hợp nào rơi vào điều kiện lọc:

| Câu | Hỏi gì | Vì sao trống |
|---|---|---|
| D1 | Khách nào chưa có hợp đồng | Cả 5 khách trong dữ liệu mẫu đều đã có hợp đồng |
| G1, G2 | Dữ liệu có bị lỗi mồ côi không | Không có lỗi — trống chính là câu trả lời tốt |

**Câu C8 đã được sửa** để không còn đặt ngưỡng cứng 5 triệu, nên trên dữ liệu mẫu nó sẽ ra **3 dòng** (Phòng 102 nợ 4.700.000, Phòng 201 nợ 4.700.000, Phòng 101 nợ 4.300.000) thay vì bảng trống như trước.

**Nếu thầy hỏi "sao câu này không ra gì"**, bạn trả lời được ngay:

> *"Thưa thầy, câu C8 lọc phòng có tổng nợ trên 5 triệu. Trong bộ dữ liệu mẫu em có, phòng nợ nhiều nhất là Phòng 102 và Phòng 201, mỗi phòng 4,7 triệu, nên chưa phòng nào thỏa điều kiện nên kết quả rỗng. Câu lệnh vẫn chạy đúng ạ."*

**Cách chứng minh câu lệnh chạy đúng:** tự thêm một khoản nợ lớn hơn rồi chạy lại C8, nó sẽ ra kết quả. Ví dụ chạy thêm câu này:

```sql
UPDATE hoadon SET tong_tien = 8000000 WHERE ma_hoa_don = 'HDN-202612-P201';
```

Chạy lại C8 sẽ hiện **Phòng 201, tổng nợ 8.000.000**. Muốn trả lại như cũ thì chạy lại `schema.sql`.

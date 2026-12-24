<!--COVER-->
KICKER: BẢN NHÁP THUYẾT TRÌNH
SUBJECT: HỆ QUẢN TRỊ CƠ SỞ DỮ LIỆU
TITLE: Cơ sở dữ liệu Nhà Trọ Xanh
SUBTITLE: Mô hình ER – bảng quan hệ – ràng buộc – truy vấn SQL
AUTHORS:
- Nguyễn Quang Thái — 22001351
- Nguyễn Thị Mỹ Linh — 22001327
DATE: Hà Nội, 12/2026
<!--ENDCOVER-->

# BẢN RIÊNG DÙNG ĐỂ THUYẾT TRÌNH

> **Căn cứ trình bày:** yêu cầu của thầy và lịch thi/nộp được ghi ở mục 1 theo thông tin bạn đã cung cấp. Nội dung trọng tâm là cơ sở dữ liệu.

**Mục đích:** dùng để trình bày và trả lời câu hỏi, tập trung vào mô hình ER, chuyển ER sang mô hình quan hệ, khóa và ràng buộc, truy vấn SQL cùng các view. Bản này không thay thế báo cáo nộp chính.

**Nguồn đối chiếu:** `schema.sql`, `truy_van.sql` và `hinh/so_do_ER.jpg` đang có trong dự án. Nếu có bản SQL khác đã gửi trước đó, cần đối chiếu lại thay vì mặc định hai bản giống nhau.

---

## 1. Yêu cầu của thầy và lịch thi/nộp

| Nội dung | Yêu cầu |
|---|---|
| Midterm | Xây dựng và báo cáo **mô hình ER**: sơ đồ, mô tả, ràng buộc và đóng góp của mỗi thành viên. |
| Cuối kỳ | Cài đặt sơ đồ ER này trên **SQL**. Các giao diện web, apps, shell… là tùy chọn. |
| Thi cuối kỳ | **08:30 ngày 29/12**, mỗi nhóm **20 phút gồm cả hỏi đáp**. Các nhóm tránh trùng đề bài. |
| Gửi trước buổi thi 1 ngày | File `.sql`, báo cáo đề bài, các câu lệnh SQL và **report khả dĩ trên CSDL**. |

Bài trình bày đi theo năm bước:

1. Giới thiệu dự án, lý do và giải pháp.
2. Trình bày mô hình ER: thực thể, thuộc tính và mối liên kết.
3. Chuyển ER sang các bảng quan hệ.
4. Giải thích khóa chính, khóa ngoại, `UNIQUE`, `CHECK` và toàn vẹn tham chiếu.
5. Demo SQL, các view và report trên CSDL.

**Điểm cần nhớ:** trọng tâm là ER → bảng quan hệ → ràng buộc → SQL, không phải kể thêm các tính năng web.

### Tóm tắt nhanh để nhớ

- ER: **8 thực thể, 7 mối liên kết**.
- Quan hệ: **11 bảng, 54 cột, 10 khóa ngoại**.
- Ràng buộc chính: khóa chính, khóa ngoại, `UNIQUE`, `CHECK`.
- SQL: `SELECT`, `JOIN`, `GROUP BY`, subquery, hàm cửa sổ và `VIEW`.

---

## 2. Những kiến thức cơ sở dữ liệu cần nắm

### 2.1. Cơ sở dữ liệu và PostgreSQL

- **Cơ sở dữ liệu (CSDL):** nơi lưu trữ dữ liệu có tổ chức, ví dụ các bảng phòng trọ, khách thuê, hợp đồng và hóa đơn.
- **DBMS:** phần mềm quản trị CSDL, giúp tạo bảng, lưu dữ liệu, truy vấn và kiểm tra ràng buộc.
- **PostgreSQL:** một DBMS quan hệ. Supabase đang cung cấp PostgreSQL cho dự án.
- **Bảng:** tập hợp các bản ghi có cùng cấu trúc cột.
- **Dòng:** một bản ghi cụ thể, ví dụ một phòng trọ.
- **Cột:** một thuộc tính, ví dụ `ma_phong`, `ten_phong`, `gia_thue`.

### 2.2. Mô hình ER và mô hình quan hệ

Mô hình **thực thể – liên kết (ER)** mô tả bài toán ở mức khái niệm:

- **Thực thể:** đối tượng cần lưu, như `PhongTro`, `KhachThue`, `HoaDon`.
- **Thuộc tính:** thông tin của thực thể, như `ma_phong`, `ten_phong`, `gia_thue`.
- **Mối liên kết:** quan hệ giữa các thực thể, như phòng có hợp đồng, hóa đơn lập từ hợp đồng.
- **Bản số:** `1–N` nghĩa là một bên có nhiều bản ghi ở bên kia; `N–M` nghĩa là nhiều – nhiều.
- **Khóa:** thuộc tính hoặc tập thuộc tính dùng để phân biệt các bản ghi.

Khi chuyển sang mô hình quan hệ:

- Mỗi thực thể hoặc mối liên kết cần thiết được chuyển thành một **bảng**.
- **Khóa chính (`PRIMARY KEY`)** định danh duy nhất một dòng, không được NULL và không trùng.
- **Khóa ngoại (`FOREIGN KEY`)** trỏ tới khóa chính của bảng khác để giữ liên kết.
- **Bảng trung gian** dùng cho quan hệ nhiều – nhiều hoặc thuộc tính đa trị.
- **Ràng buộc** là quy tắc bắt dữ liệu phải đúng, như không trùng khóa, giá trị không âm, ngày kết thúc sau ngày bắt đầu.

### 2.3. Các kỹ thuật SQL cần trình bày

| Kỹ thuật | Ý nghĩa ngắn gọn |
|---|---|
| `SELECT`, `WHERE`, `ORDER BY` | Chọn cột, lọc dòng, sắp xếp kết quả. |
| `JOIN`, `LEFT JOIN` | Ghép dữ liệu từ nhiều bảng qua khóa liên kết. |
| `GROUP BY`, `COUNT`, `SUM`, `AVG` | Thống kê theo nhóm. |
| `CASE`, `FILTER` | Tính có điều kiện trong truy vấn thống kê. |
| Subquery | Dùng kết quả của một câu `SELECT` trong câu khác. |
| Hàm cửa sổ `RANK`, `LAG`, `SUM(...) OVER` | Xếp hạng, so sánh kỳ trước, tính lũy kế. |
| `VIEW` | Lưu một câu truy vấn thành đối tượng để dùng lại. |
| Chỉ mục | Cấu trúc hỗ trợ tìm kiếm nhanh; PostgreSQL tự tạo cho khóa chính và ràng buộc duy nhất. |

---

## 3. Mô hình ER của hệ thống Nhà Trọ Xanh

### 3.1. Tổng quan

Mô hình ER gồm **8 thực thể** và **7 mối liên kết**:

- Thực thể: `PhongTro`, `KhachThue`, `HopDong`, `HoaDon`, `DichVu`, `PhieuThuChi`, `SuCoBaoTri`, `LichSuGia`.
- Hai thuộc tính đặc biệt: `tien_nghi` là **đa trị**; `thoi_han_con_lai` là **dẫn xuất**.

![](hinh/so_do_ER.jpg)

**Hình 1.** Sơ đồ ER thật của hệ thống Nhà Trọ Xanh.

### 3.2. Các mối liên kết

| Mối liên kết | Thực thể tham gia | Bản số | Ý nghĩa |
|---|---|---|---|
| Thuê | PhongTro – HopDong | 1 – N | Một phòng có nhiều hợp đồng theo thời gian. |
| Tham gia | HopDong – KhachThue | N – M | Một hợp đồng có nhiều khách; một khách có thể tham gia nhiều hợp đồng. |
| Gặp sự cố | PhongTro – SuCoBaoTri | 1 – N | Một phòng có nhiều sự cố; mỗi sự cố thuộc một phòng. |
| Lập | HopDong – HoaDon | 1 – N | Một hợp đồng có nhiều hóa đơn theo kỳ tháng. |
| Sử dụng | HoaDon – DichVu | N – M | Một hóa đơn dùng nhiều dịch vụ; một dịch vụ xuất hiện trong nhiều hóa đơn. |
| Ghi sổ | HoaDon – PhieuThuChi | 1 – N | Một hóa đơn có thể có nhiều phiếu thu; phiếu chi nhập tay có thể không gắn hóa đơn. |
| Điều chỉnh | DichVu – LichSuGia | 1 – N | Một dịch vụ có nhiều lần thay đổi giá. |

**Hai mối liên kết có thuộc tính riêng:**

- `Tham gia` có `vai_tro`: Khách chính hoặc Người ở cùng.
- `Sử dụng` có `don_gia_chot`: đơn giá tại thời điểm lập hóa đơn.

**Hai thuộc tính đặc biệt:**

- `tien_nghi` là đa trị: một phòng có nhiều tiện nghi, nên tách thành bảng `tiennghiphong`.
- `thoi_han_con_lai` là dẫn xuất: tính từ `ngay_ket_thuc` và ngày hiện tại, không cần lưu thành cột; có thể tính bằng SQL ở câu E5.

---

## 4. Chuyển từ ER sang mô hình quan hệ

### 4.1. Vì sao 8 thực thể thành 11 bảng?

- 8 thực thể chuyển thành 8 bảng chính.
- Thuộc tính đa trị `tien_nghi` tách thành bảng `tiennghiphong`.
- Quan hệ nhiều – nhiều `Tham gia` tách thành bảng `thamgia`.
- Quan hệ nhiều – nhiều `Sử dụng` tách thành bảng `sudung`.

**Kết quả: 8 + 1 + 1 + 1 = 11 bảng, tổng cộng 54 cột.**

### 4.2. Danh sách 11 bảng

| STT | Bảng | Khóa chính | Vai trò |
|---|---|---|---|
| 1 | `phongtro` | `ma_phong` | Thông tin phòng trọ. |
| 2 | `tiennghiphong` | `ma_phong` + `tien_nghi` | Tiện nghi của từng phòng. |
| 3 | `khachthue` | `ma_khach` | Hồ sơ khách thuê. |
| 4 | `hopdong` | `so_hop_dong` | Hợp đồng thuê phòng. |
| 5 | `thamgia` | `so_hop_dong` + `ma_khach` | Khách tham gia hợp đồng và vai trò. |
| 6 | `sucobaotri` | `ma_su_co` | Sự cố bảo trì. |
| 7 | `hoadon` | `ma_hoa_don` | Hóa đơn theo hợp đồng và kỳ tháng. |
| 8 | `dichvu` | `ma_dich_vu` | Danh mục dịch vụ. |
| 9 | `sudung` | `ma_hoa_don` + `ma_dich_vu` | Dịch vụ đã dùng trong hóa đơn. |
| 10 | `lichsugia` | `ma_lich_su` | Lịch sử thay đổi giá dịch vụ. |
| 11 | `phieuthuchi` | `ma_phieu` | Sổ thu chi. |

### 4.3. Khóa ngoại nối các bảng

| Khóa ngoại | Bảng cha được tham chiếu |
|---|---|
| `tiennghiphong.ma_phong` | `phongtro.ma_phong` |
| `hopdong.ma_phong` | `phongtro.ma_phong` |
| `sucobaotri.ma_phong` | `phongtro.ma_phong` |
| `thamgia.so_hop_dong` | `hopdong.so_hop_dong` |
| `thamgia.ma_khach` | `khachthue.ma_khach` |
| `hoadon.so_hop_dong` | `hopdong.so_hop_dong` |
| `sudung.ma_hoa_don` | `hoadon.ma_hoa_don` |
| `sudung.ma_dich_vu` | `dichvu.ma_dich_vu` |
| `lichsugia.ma_dich_vu` | `dichvu.ma_dich_vu` |
| `phieuthuchi.ma_hoa_don` | `hoadon.ma_hoa_don` |

**Cách nhớ:** bảng con giữ khóa ngoại; bảng cha giữ khóa chính. Khóa ngoại giúp dữ liệu giữa các bảng liên kết với nhau.

---

## 5. Ràng buộc và toàn vẹn dữ liệu

### 5.1. Bốn nhóm ràng buộc chính

| Nhóm | Ví dụ trong hệ thống |
|---|---|
| Khóa chính | Mỗi bảng có khóa chính; `thamgia` và `sudung` dùng khóa chính ghép. |
| Duy nhất | `ten_phong`, `cccd`, `ten_dich_vu` không trùng; `UNIQUE(so_hop_dong, ky_thang)` nghĩa là một hợp đồng chỉ có một hóa đơn mỗi tháng. |
| Miền giá trị | Giá thuê, tiền cọc, chi phí, tổng tiền không âm; số tiền phiếu phải lớn hơn 0; ngày kết thúc phải sau ngày bắt đầu; trạng thái và loại phiếu thuộc danh sách cho phép. |
| Toàn vẹn tham chiếu | Hóa đơn phải có hợp đồng thật; dịch vụ đã dùng phải có dịch vụ thật; không được để dữ liệu “mồ côi”. |

### 5.2. Các hành vi khi xóa dữ liệu

| Hành vi | Ý nghĩa | Ví dụ trong `schema.sql` |
|---|---|---|
| `CASCADE` | Xóa cha thì xóa các bản ghi con liên quan trực tiếp. | Xóa một phòng không còn hợp đồng có thể xóa tiện nghi liên quan trong `tiennghiphong`. |
| `RESTRICT` | Không cho xóa cha nếu còn bản ghi con. | Không xóa dịch vụ khi còn dịch vụ đã dùng trong `sudung`. |
| `SET NULL` | Đặt khóa ngoại của bản ghi con về NULL. | Xóa hóa đơn thì `phieuthuchi.ma_hoa_don` trở thành NULL. |

`CASCADE` không có nghĩa là mọi dữ liệu liên quan đều bị xóa: các khóa ngoại dùng `RESTRICT` vẫn có thể chặn việc xóa cha.

### 5.3. Vì sao `phieuthuchi.ma_hoa_don` không đặt UNIQUE?

Một hóa đơn có thể được thu làm nhiều lần. Mỗi lần thu là một phiếu riêng, nên nhiều phiếu có thể cùng `ma_hoa_don`.

Trong `schema.sql` hiện tại, `phieuthuchi.ma_hoa_don` là **khóa ngoại cho phép NULL và không có `UNIQUE`**. Nếu một bản SQL khác đặt `UNIQUE` trên cột này, **lần thu thứ hai sẽ bị database chặn**. Đây là điểm cần đối chiếu rõ khi thầy hỏi về quan hệ `HoaDon – PhieuThuChi`.

### 5.4. `CHECK` chưa bao phủ tất cả quy tắc

File hiện tại có các `CHECK` cho giá trị không âm, ngày hợp lệ và danh sách trạng thái. Tuy nhiên, file **chưa** có ràng buộc bắt `cccd` đúng 12 ký tự, `dien_moi >= dien_cu`, `nuoc_moi >= nuoc_cu` hoặc định dạng `ky_thang`. Đây là điều cần nói rõ nếu thầy hỏi; không ghi là đã có ràng buộc đó.

### 5.5. Chỉ mục

SQL của hệ thống **không khai báo chỉ mục riêng**. PostgreSQL tự tạo chỉ mục cho khóa chính và các ràng buộc duy nhất. Với quy mô nhỏ có thể chưa cần thêm chỉ mục; nếu dữ liệu lớn hơn, cần xem xét theo câu truy vấn thực tế.

---

## 6. Các câu SQL nên dùng để demo

File `truy_van.sql` có **39 mục được đánh số** chia 7 nhóm A–G. Nhóm F đã được comment; G6 gồm hai câu đọc view cũng đang comment. Khi thuyết trình chỉ cần chọn vài câu tiêu biểu, không đọc toàn bộ file.

| Nhóm | Nội dung | Số mục |
|---|---|---:|
| A | Truy vấn cơ bản | 5 |
| B | Truy vấn kết hợp `JOIN` | 6 |
| C | Thống kê, `GROUP BY`, `FILTER` | 8 |
| D | Truy vấn lồng | 4 |
| E | Hàm cửa sổ, `CASE`, thuộc tính dẫn xuất | 6 |
| F | `INSERT`/`UPDATE` đã vô hiệu hóa | 4 |
| G | Kiểm tra toàn vẹn và view | 6 |

**Lưu ý an toàn:** không chạy nhóm F. File `schema.sql` có khối `DROP TABLE ... CASCADE`, nên **không chạy toàn bộ file này trên database thật**.

### 6.1. Câu A2 — SELECT, WHERE, ORDER BY

```sql
SELECT ma_phong, ten_phong, gia_thue, tang, dien_tich
FROM phongtro
WHERE trang_thai = 'Trống'
ORDER BY gia_thue;
```

**Ý nghĩa:** lấy các phòng đang trống, sắp theo giá thuê tăng dần. Đây là câu dễ nhất để mở đầu phần SQL.

### 6.2. Câu A5 — GROUP BY và COUNT

```sql
SELECT trang_thai, COUNT(*) AS so_phong
FROM phongtro
GROUP BY trang_thai
ORDER BY so_phong DESC;
```

**Ý nghĩa:** đếm số phòng theo từng trạng thái. `GROUP BY` gom các dòng có cùng trạng thái trước khi đếm.

### 6.3. Câu B3 — JOIN qua bảng trung gian

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

**Ý nghĩa:** lấy khách thuê, hợp đồng, phòng và vai trò. Đây là ví dụ rõ về bảng trung gian `thamgia` trong quan hệ nhiều – nhiều.

### 6.4. Câu C1 — Thống kê và FILTER

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Ý nghĩa:** tính tổng phòng, số phòng đang thuê, trống, bảo trì và tỉ lệ lấp đầy. `NULLIF` tránh chia cho 0 khi không có phòng.

### 6.5. Câu D3 — Subquery

```sql
SELECT ma_hoa_don, ky_thang, tong_tien, trang_thai_thu
FROM hoadon
WHERE tong_tien > (SELECT AVG(tong_tien) FROM hoadon)
ORDER BY tong_tien DESC;
```

**Ý nghĩa:** lấy hóa đơn có tổng tiền cao hơn mức trung bình. Câu `SELECT AVG(tong_tien) FROM hoadon` là subquery.

### 6.6. Câu E2 — Hàm cửa sổ

```sql
SELECT ky_thang,
       SUM(tong_tien) AS doanh_thu_thang,
       SUM(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS luy_ke
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;
```

**Ý nghĩa:** tính doanh thu từng tháng và doanh thu lũy kế. `OVER` tính trên tập kết quả mà không phá vỡ `GROUP BY`.

### 6.7. Câu G1 — Kiểm tra toàn vẹn tham chiếu

```sql
SELECT hd.ma_hoa_don, hd.so_hop_dong
FROM hoadon hd
LEFT JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
WHERE h.so_hop_dong IS NULL;
```

**Ý nghĩa:** tìm hóa đơn không khớp hợp đồng nào. Kết quả trống nghĩa là không có hóa đơn “mồ côi”.

### 6.8. Thuộc tính dẫn xuất ở câu E5

Câu E5 tính số ngày còn lại bằng:

```sql
(h.ngay_ket_thuc - CURRENT_DATE) AS so_ngay_con_lai
```

Đây là ví dụ của **thuộc tính dẫn xuất**: giá trị được tính từ dữ liệu có sẵn, không lưu riêng trong bảng.

### 6.9. Các view trong file `truy_van.sql`

File có hai view:

- `v_doanh_thu_theo_thang`: tổng hợp hóa đơn theo kỳ tháng.
- `v_phong_khach_chinh`: danh sách phòng kèm khách chính.

Định nghĩa view G4 trong file:

```sql
CREATE OR REPLACE VIEW v_doanh_thu_theo_thang AS
SELECT hd.ky_thang,
       COUNT(*)            AS so_hoa_don,
       SUM(hd.tong_tien)   AS doanh_thu,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu'  THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang;
```

Định nghĩa view G5 trong file:

```sql
CREATE OR REPLACE VIEW v_phong_khach_chinh AS
SELECT p.ma_phong,
       p.ten_phong,
       p.gia_thue,
       p.trang_thai,
       k.ho_ten AS khach_chinh,
       k.so_dien_thoai
FROM phongtro p
LEFT JOIN hopdong h ON h.ma_phong = p.ma_phong
LEFT JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
LEFT JOIN khachthue k ON k.ma_khach = tg.ma_khach;
```

Cách đọc hai view khi chúng đã tồn tại:

```sql
SELECT * FROM v_doanh_thu_theo_thang ORDER BY ky_thang;
SELECT * FROM v_phong_khach_chinh ORDER BY ma_phong;
```

**Lưu ý:** `CREATE OR REPLACE VIEW` thay đổi cấu trúc database, không phải câu chỉ đọc. Chỉ chạy khi đã được phép; buổi demo nên dùng câu `SELECT` ở trên. G6 trong file đang comment và dòng đầu thiếu `SELECT *`, nên không bật nguyên dòng đó.

### 6.10. Report khả dĩ trên CSDL

Có thể chọn một số báo cáo sau để trình bày; mỗi báo cáo đều có câu SQL hoặc view tương ứng trong `truy_van.sql`:

| Report | Câu SQL/view tương ứng |
|---|---|
| Tỷ lệ lấp đầy phòng | Câu C1 |
| Doanh thu theo tháng, số đã thu và còn nợ | View `v_doanh_thu_theo_thang`; câu E2 tính doanh thu và lũy kế |
| Thu chi theo loại phiếu và quỹ tiền cọc | Các câu C5, C6 |
| Sự cố bảo trì theo trạng thái | Câu C8 |
| Phòng kèm khách chính | View `v_phong_khach_chinh` |

Chỉ cần chọn **2–3 report** để demo trong buổi thi, không cần chạy toàn bộ file.

---

## 7. Kịch bản báo cáo 12–15 phút

Phần trình bày chính dài **12–15 phút**. Mở đầu là dự án, lý do và giải pháp; sau đó đi vào sơ đồ ER và các kiến thức quan trọng của CSDL. Không đi sâu vào web.

| Thời gian | Phần | Nội dung cần trình bày |
|---|---|---|
| 0–2 phút | Dự án, lý do và giải pháp | Giới thiệu Nhà Trọ Xanh, vấn đề quản lý và giải pháp CSDL. |
| 2–6 phút | Sơ đồ ER | 8 thực thể, 7 mối liên kết; chỉ các liên kết quan trọng và hai thuộc tính đặc biệt. |
| 6–8 phút | Chuyển ER sang quan hệ | Ba bảng phát sinh; tổng cộng 11 bảng, 54 cột, 10 khóa ngoại. |
| 8–10 phút | Khóa và ràng buộc | Khóa chính, khóa ngoại, `UNIQUE`, `CHECK` và toàn vẹn tham chiếu. |
| 10–12 phút | Demo SQL | Một câu B3 để giải thích `JOIN` qua bảng trung gian `thamgia`. |
| 12–15 phút | Report/view và kết luận | Phần mở rộng nếu cần đủ 15 phút; giới thiệu một report trên CSDL. |

Nếu chỉ cần **12 phút**, bỏ phần 12–15 phút và nói câu kết luận ngắn ở cuối phần SQL. Nếu buổi thi vẫn đủ **20 phút gồm hỏi đáp** theo yêu cầu thầy, dành thời gian còn lại cho hỏi đáp.

### Câu nói theo từng phần

**0–2 phút — Dự án, lý do và giải pháp**

> “Nhà Trọ Xanh là hệ thống quản lý khu nhà trọ. Việc quản lý phòng, khách thuê, hợp đồng, hóa đơn và thu chi bằng sổ sách dễ sai sót, khó tra cứu và tổng hợp báo cáo. Giải pháp của nhóm em là xây dựng cơ sở dữ liệu quan hệ trên PostgreSQL, từ mô hình ER đến các bảng, ràng buộc và truy vấn SQL để hỗ trợ quản lý và báo cáo.”

**2–6 phút — Sơ đồ ER**

> “Sơ đồ ER của nhóm em có 8 thực thể và 7 mối liên kết. Em sẽ chỉ các liên kết chính: PhongTro–HopDong là 1–N; HopDong–KhachThue là N–M; HoaDon–DichVu là N–M; HoaDon–PhieuThuChi là 1–N. `tien_nghi` là thuộc tính đa trị và `thoi_han_con_lai` là thuộc tính dẫn xuất.”

**6–8 phút — Chuyển ER sang mô hình quan hệ**

> “Từ ER, 8 thực thể thành 8 bảng. `tien_nghi` tách thành bảng `tiennghiphong`; hai quan hệ nhiều – nhiều `Tham gia` và `Sử dụng` thành `thamgia` và `sudung`. Kết quả là 11 bảng, 54 cột và 10 khóa ngoại.”

**8–10 phút — Khóa và ràng buộc**

> “Khóa chính dùng để định danh từng dòng. Khóa ngoại nối các bảng và giữ toàn vẹn tham chiếu. `UNIQUE` dùng để ngăn dữ liệu trùng, `CHECK` dùng để giới hạn giá trị.”

**10–12 phút — Demo SQL**

> “Câu B3 dùng `JOIN` qua bảng trung gian `thamgia` để nối khách thuê, hợp đồng và phòng. Đây là cách quan hệ nhiều – nhiều trong ER được cài trên SQL. Câu SQL đầy đủ nằm ở mục 6.3.”

**12–15 phút — Report/view và kết luận (phần mở rộng)**

> “View `v_doanh_thu_theo_thang` là một report trên CSDL: xem doanh thu, số đã thu và còn nợ theo tháng. Tóm lại, nhóm em đã đi từ sơ đồ ER đến bảng quan hệ, các ràng buộc và câu lệnh SQL.”

### Nếu buổi thi đủ 20 phút

Dành thời gian còn lại cho hỏi đáp: **5 phút** nếu trình bày 15 phút, hoặc **8 phút** nếu trình bày 12 phút. Tập trung câu hỏi vào ER, khóa, ràng buộc, SQL và report.

### Cách chạy demo an toàn

1. Mở Supabase SQL Editor của dự án.
2. Mỗi lần chỉ chạy **một câu `SELECT`**: bấm Ctrl+A → Delete → Ctrl+V → Run.
3. Không chạy nhóm F; không chạy toàn bộ `schema.sql` trên database thật vì file hiện có khối `DROP TABLE ... CASCADE`.
4. Chỉ chạy `CREATE VIEW` khi đã xác nhận việc thay đổi database được phép.
5. Nếu kết quả trống hoặc không khớp dữ liệu thực tế, không bịa số; hãy đối chiếu lại dữ liệu.

---

## 8. Câu hỏi có thể gặp và cách trả lời

### 8.1. Mô hình ER là gì?

Mô hình ER mô tả các đối tượng cần lưu, thuộc tính và quan hệ giữa chúng ở mức khái niệm, trước khi chuyển thành bảng trong database.

### 8.2. Tại sao 8 thực thể lại thành 11 bảng?

Vì `tien_nghi` là thuộc tính đa trị cần một bảng riêng; hai quan hệ nhiều – nhiều là `Tham gia` và `Sử dụng` cũng cần hai bảng trung gian. Tổng cộng là 8 + 3 = 11 bảng.

### 8.3. Khóa chính và khóa ngoại khác nhau thế nào?

Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ.

### 8.4. Tại sao `thamgia` dùng khóa chính ghép?

Vì một khách có thể tham gia nhiều hợp đồng và một hợp đồng có nhiều khách. Cặp `(so_hop_dong, ma_khach)` giúp mỗi khách chỉ xuất hiện một lần trong một hợp đồng.

### 8.5. `sudung.don_gia_chot` dùng để làm gì?

Nó lưu đơn giá tại thời điểm lập hóa đơn. Nhờ vậy, khi bảng giá dịch vụ thay đổi, hóa đơn cũ vẫn giữ đúng giá đã chốt.

### 8.6. `tien_nghi` là thuộc tính gì và xử lý ra sao?

Đó là thuộc tính đa trị vì một phòng có nhiều tiện nghi. Nó được tách thành bảng `tiennghiphong` để mỗi tiện nghi nằm trên một dòng.

### 8.7. `thoi_han_con_lai` có cần lưu trong bảng không?

Không cần. Nó là thuộc tính dẫn xuất, có thể tính từ `ngay_ket_thuc` và `CURRENT_DATE` khi truy vấn.

### 8.8. `UNIQUE(so_hop_dong, ky_thang)` có ý nghĩa gì?

Nó đảm bảo trong một hợp đồng, mỗi kỳ tháng chỉ có một hóa đơn, tránh trùng hóa đơn.

### 8.9. Vì sao không đặt UNIQUE cho `phieuthuchi.ma_hoa_don`?

Vì một hóa đơn có thể thu nhiều lần. Nếu đặt `UNIQUE`, database sẽ chặn phiếu thu thứ hai của cùng hóa đơn. File `schema.sql` hiện tại đã để cột này là khóa ngoại không có `UNIQUE` và cho phép NULL.

### 8.10. `CHECK` và `FOREIGN KEY` khác nhau thế nào?

`CHECK` giới hạn giá trị theo điều kiện được định nghĩa. `FOREIGN KEY` bắt cột phải trỏ tới một bản ghi có thật ở bảng khác.

### 8.11. `CASCADE`, `RESTRICT` và `SET NULL` khác nhau ra sao?

`CASCADE` xóa bản ghi con theo bản ghi cha; `RESTRICT` không cho xóa nếu còn bản ghi con; `SET NULL` đặt khóa ngoại của bản ghi con về NULL.

### 8.12. `JOIN` và `LEFT JOIN` khác nhau thế nào?

`JOIN` chỉ trả về các dòng có khớp ở cả hai bảng. `LEFT JOIN` giữ tất cả dòng ở bảng bên trái, ngay cả khi không có dòng khớp ở bảng bên phải.

### 8.13. `GROUP BY` và hàm cửa sổ khác nhau thế nào?

`GROUP BY` gom các dòng trước khi tính tổng hoặc đếm. Hàm cửa sổ tính trên từng dòng trong tập kết quả, có thể giữ nhiều dòng chi tiết và thêm cột lũy kế, xếp hạng hoặc so sánh kỳ trước.

### 8.14. Subquery dùng để làm gì?

Subquery là một câu `SELECT` nằm trong câu khác, dùng để lấy giá trị hoặc tập kết quả phục vụ điều kiện của câu ngoài.

### 8.15. `VIEW` là gì?

`VIEW` là một câu truy vấn được lưu thành đối tượng trong database. Nó không lưu dữ liệu riêng; mỗi lần truy vấn view, database thực thi câu `SELECT` tương ứng.

### 8.16. Làm sao biết dữ liệu không có hóa đơn mồ côi?

Dùng khóa ngoại để ngăn dữ liệu không hợp lệ và chạy câu G1: nếu kết quả trống thì không có hóa đơn nào thiếu hợp đồng.

### 8.17. Có cần tạo chỉ mục riêng không?

File SQL chưa khai báo chỉ mục riêng. PostgreSQL đã tự tạo chỉ mục cho khóa chính và ràng buộc duy nhất; với dữ liệu lớn hơn, có thể cần thêm chỉ mục theo câu truy vấn thực tế.

### 8.18. `CHECK` đã đảm bảo mọi quy tắc chưa?

Chưa. File hiện tại chưa có `CHECK` bắt `cccd` đúng 12 ký tự, chỉ số mới không nhỏ hơn chỉ số cũ hoặc định dạng `ky_thang`. Cần bổ sung nếu nghiệp vụ yêu cầu, sau khi đối chiếu và được phép sửa SQL.

---

## 9. Chuẩn bị trước buổi thi

### Hồ sơ cần gửi trước 1 ngày

- [ ] `schema.sql` — cấu trúc CSDL.
- [ ] `truy_van.sql` — các câu lệnh SQL.
- [ ] Báo cáo đề tài.
- [ ] Phần **report khả dĩ trên CSDL** (có thể dùng mục 6.10).

Nếu thi ngày 29/12 thì mốc gửi là trước ngày 28/12.

### Chuẩn bị trình bày

- [ ] Kiểm tra các nhóm không trùng đề bài.
- [ ] Ôn kịch bản **12–15 phút** ở mục 7; nếu thi đủ 20 phút gồm hỏi đáp, dành thời gian còn lại cho hỏi đáp.
- [ ] Mở `schema.sql`, `truy_van.sql`, sơ đồ ER và bản báo cáo này.
- [ ] Chạy thử câu B3 hoặc A2 trên Supabase, mỗi lần chỉ một câu `SELECT`.
- [ ] Không chạy nhóm F; không chạy toàn bộ `schema.sql` trên database thật vì có khối `DROP TABLE ... CASCADE`.
- [ ] Chỉ chạy `CREATE VIEW` khi đã được phép thay đổi database.
- [ ] Chuẩn bị câu trả lời cho các câu hỏi ở mục 8.

**Lưu ý đối chiếu SQL:** nội dung này bám theo hai file SQL đang có trong dự án. Nếu có bản SQL khác đã gửi trước đó, hãy đối chiếu cấu trúc, ràng buộc và dữ liệu Supabase đang chạy trước khi nộp; không mặc định hai bản giống nhau.

---

## 10. Phân công và đóng góp

| Thành viên | Tỉ lệ | Nội dung chính |
|---|---:|---|
| Nguyễn Quang Thái | 60% | Phân tích nghiệp vụ, thiết kế ER, chuyển ER sang mô hình quan hệ, viết `schema.sql`, viết truy vấn SQL và xây dựng giao diện web. |
| Nguyễn Thị Mỹ Linh | 40% | Khảo sát yêu cầu, mô tả thực thể – thuộc tính – ràng buộc, chạy thử truy vấn và đối chiếu với web, viết báo cáo và chuẩn bị trình bày. |

**Tổng cộng: 100%.**

---

## 11. Kết luận

Hệ thống Nhà Trọ Xanh được mô hình hóa bằng ER, chuyển thành 11 bảng quan hệ với khóa chính, khóa ngoại và ràng buộc rõ ràng. Bộ truy vấn SQL minh họa được các kỹ thuật cơ bản và nâng cao của PostgreSQL, đồng thời có hai view để dùng lại. Đây là các nội dung cốt lõi cần trình bày về cơ sở dữ liệu.

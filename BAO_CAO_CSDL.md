# BÁO CÁO ĐỀ TÀI & CƠ SỞ DỮ LIỆU

## Hệ thống quản lý nhà trọ Nhà Trọ Xanh

- **Môn học:** Hệ quản trị cơ sở dữ liệu
- **Tên đề tài:** Xây dựng hệ thống quản lý nhà trọ Nhà Trọ Xanh
- **Công nghệ:** React 19 + TypeScript + Vite, Tailwind CSS 4, Express, Firebase Authentication, Supabase PostgreSQL
- **Tài liệu đi kèm:**
  - `schema.sql` — script tạo 11 bảng, ràng buộc và dữ liệu mẫu
  - `truy_van.sql` — các câu lệnh SQL truy vấn, thống kê và báo cáo

---

## 1. Tóm tắt đề tài

Nhà Trọ Xanh là ứng dụng web quản lý vận hành khu nhà trọ trên nền tảng đám mây. Hệ thống hỗ trợ chủ trọ thực hiện toàn bộ nghiệp vụ: quản lý phòng trọ, khách thuê, hợp đồng, chốt chỉ số điện nước, lập hóa đơn, thu tiền (kèm mã VietQR), quản lý thu chi và tiền cọc, theo dõi sự cố bảo trì, và lập báo cáo tài chính.

Dữ liệu nghiệp vụ được lưu trữ tập trung trên **PostgreSQL** thông qua dịch vụ **Supabase**, đảm bảo tính nhất quán, toàn vẹn và khả năng truy xuất nhanh.

---

## 2. Phân tích yêu cầu

### 2.1. Yêu cầu chức năng

| STT | Chức năng | Mô tả |
|---|---|---|
| 1 | Quản lý phòng | Thêm, sửa, xóa phòng; lưu mã, tên, giá thuê, tầng, diện tích, trạng thái |
| 2 | Quản lý khách thuê | Lưu hồ sơ khách (CCCD, SĐT, quê quán, biển số xe) |
| 3 | Quản lý hợp đồng | Lập hợp đồng, gán nhiều khách vào một phòng, theo dõi thời hạn và tiền cọc |
| 4 | Chốt điện nước | Nhập chỉ số cũ/mới, tính tiền theo đồng hồ, theo người hoặc khoán phòng |
| 5 | Lập hóa đơn | Tính tiền phòng (có thể tính lẻ ngày), dịch vụ, phụ thu, giảm trừ |
| 6 | Thu tiền | Thu đủ hoặc thu từng phần, tạo mã VietQR, in phiếu thu |
| 7 | Thu chi | Sổ thu chi tách riêng quỹ tiền cọc |
| 8 | Bảo trì | Phiếu sự cố, phân bổ chi phí chủ trọ/khách thuê |
| 9 | Báo cáo | Doanh thu, tỉ lệ lấp đầy, công nợ, đối soát điện nước |
| 10 | Cài đặt | Đơn giá dịch vụ, thông tin ngân hàng, sao lưu |

### 2.2. Yêu cầu dữ liệu

- Dữ liệu phải **nhất quán**: một phòng chỉ thuộc một hợp đồng đang hiệu lực; một hóa đơn chỉ thuộc một hợp đồng và một kỳ tháng.
- Dữ liệu phải **toàn vẹn**: không được xóa phòng khi còn hóa đơn liên quan; khách thuê không được trùng CCCD; chỉ số mới không nhỏ hơn chỉ số cũ.
- Dữ liệu phải **truy xuất nhanh** để lập báo cáo theo tháng, theo phòng.

---

## 3. Mô hình cơ sở dữ liệu

### 3.1. Sơ đồ quan hệ giữa các bảng

```
                         ┌──────────────────┐
                         │    phongtro      │
                         │  (phòng trọ)     │
                         └───────┬──────────┘
              ┌─────────────────┼──────────────────┬───────────────────┐
              │                 │                  │                   │
              ▼                 ▼                  ▼                   ▼
   ┌──────────────────┐ ┌──────────────┐ ┌────────────────┐ ┌────────────────┐
   │ tiennghiphong    │ │   hopdong    │ │  sucobaotri    │ │                │
   │ (tiện nghi)      │ │  (hợp đồng)  │ │  (sự cố)       │ │                │
   └──────────────────┘ └──────┬───────┘ └────────────────┘ └────────────────┘
                               │
              ┌────────────────┼─────────────────┐
              │                │                 │
              ▼                ▼                 ▼
   ┌──────────────────┐ ┌──────────────┐  ┌──────────────┐
   │    thamgia       │ │    hoadon    │  │  phieuthuchi │
   │ (khách-hợp đồng) │ │  (hóa đơn)   │  │  (thu/chi)   │
   └────────┬─────────┘ └──────┬───────┘  └──────┬───────┘
            │                  │                 │
            ▼                  ▼                 │
   ┌──────────────────┐ ┌──────────────┐          │
   │   khachthue      │ │    sudung    │          │
   │  (khách thuê)    │ │(dịch vụ đã   │          │
   └──────────────────┘ │  chốt giá)   │          │
                        └──────┬───────┘          │
                               ▼                  │
                        ┌──────────────┐          │
                        │   dichvu     │          │
                        │  (dịch vụ)   │          │
                        └──────┬───────┘          │
                               ▼                  │
                        ┌──────────────┐          │
                        │  lichsugia   │          │
                        │ (lịch sử giá)│          │
                        └──────────────┘          │
```

### 3.2. Danh sách bảng, khóa chính và khóa ngoại

| STT | Bảng | Khóa chính (PK) | Khóa ngoại (FK) & ràng buộc |
|---|---|---|---|
| 1 | `phongtro` | `ma_phong` | `ten_phong` UNIQUE; `gia_thue >= 0`; `tang >= 1`; `dien_tich > 0`; `trang_thai` CHECK |
| 2 | `tiennghiphong` | (`ma_phong`, `tien_nghi`) | `ma_phong` → `phongtro` (ON DELETE CASCADE) |
| 3 | `khachthue` | `ma_khach` | `cccd` UNIQUE; `bien_so_xe` ≤ 20 ký tự |
| 4 | `hopdong` | `so_hop_dong` | `ma_phong` → `phongtro` (RESTRICT); `tien_coc >= 0`; `ngay_ket_thuc > ngay_bat_dau` |
| 5 | `thamgia` | (`so_hop_dong`, `ma_khach`) | `so_hop_dong` → `hopdong` (CASCADE); `ma_khach` → `khachthue` (RESTRICT); `vai_tro` CHECK |
| 6 | `sucobaotri` | `ma_su_co` | `ma_phong` → `phongtro` (RESTRICT); `chi_phi >= 0`; `ben_chiu_chi_phi` CHECK; `trang_thai` CHECK |
| 7 | `hoadon` | `ma_hoa_don` | `so_hop_dong` → `hopdong` (RESTRICT); UNIQUE(`so_hop_dong`, `ky_thang`); chỉ số/tổng ≥ 0 |
| 8 | `dichvu` | `ma_dich_vu` | `ten_dich_vu` UNIQUE; `don_gia >= 0`; `cach_tinh` CHECK |
| 9 | `sudung` | (`ma_hoa_don`, `ma_dich_vu`) | `ma_hoa_don` → `hoadon` (CASCADE); `ma_dich_vu` → `dichvu` (RESTRICT); `don_gia_chot >= 0` |
| 10 | `lichsugia` | `ma_lich_su` | `ma_dich_vu` → `dichvu` (CASCADE); `gia_cu, gia_moi >= 0` |
| 11 | `phieuthuchi` | `ma_phieu` | `ma_hoa_don` → `hoadon` (NULLABLE, SET NULL); `loai_phieu` CHECK; `so_tien > 0` |

> **Lưu ý thiết kế:** bảng `phieuthuchi` **không** đặt ràng buộc UNIQUE cho `ma_hoa_don`, vì một hóa đơn có thể được thu nhiều lần (thu từng phần), mỗi đợt thu sinh một phiếu Thu riêng nhưng cùng `ma_hoa_don`. Các phiếu thu/chi tay (tiền cọc, chi bảo trì...) để `ma_hoa_don = NULL`.

### 3.3. Giải thích quan hệ

- **phongtro – tiennghiphong:** một phòng có nhiều tiện nghi (1 - nhiều).
- **phongtro – hopdong:** một phòng có thể có nhiều hợp đồng theo thời gian (1 - nhiều).
- **hopdong – thamgia – khachthue:** một hợp đồng có nhiều khách thuê, một khách có thể thuê nhiều phòng (nhiều - nhiều), bảng `thamgia` là bảng trung gian và lưu vai trò (khách chính / người ở cùng).
- **hopdong – hoadon:** một hợp đồng phát sinh nhiều hóa đơn theo kỳ tháng (1 - nhiều).
- **hoadon – sudung – dichvu:** một hóa đơn sử dụng nhiều dịch vụ (nhiều - nhiều); `sudung.don_gia_chot` lưu đơn giá tại thời điểm lập để hóa đơn cũ không bị ảnh hưởng khi giá thay đổi.
- **dichvu – lichsugia:** một dịch vụ có nhiều lần thay đổi giá (1 - nhiều).
- **hoadon – phieuthuchi:** một hóa đơn có thể có nhiều phiếu thu; phiếu thu/chi tay để trống `ma_hoa_don`.
- **phongtro – sucobaotri:** một phòng có nhiều sự cố bảo trì (1 - nhiều).

### 3.4. Quy tắc xóa dữ liệu (ON DELETE)

Khóa ngoại được cấu hình hai hành vi khác nhau, phù hợp với từng ngữ cảnh nghiệp vụ:

| Hành vi | Áp dụng cho | Ý nghĩa |
|---|---|---|
| `CASCADE` | `tiennghiphong`, `thamgia`, `sudung`, `lichsugia` | Xóa bản ghi cha thì bản ghi con cũng tự động xóa (dữ liệu phụ thuộc, không có ý nghĩa khi mất cha) |
| `RESTRICT` | `hopdong`, `sucobaotri`, `hoadon`, `sudung.ma_dich_vu`, `thamgia.ma_khach` | Không cho xóa bản ghi cha nếu còn bản ghi con — bảo vệ dữ liệu quan trọng (hóa đơn, hợp đồng, khách thuê) |
| `SET NULL` | `phieuthuchi.ma_hoa_don` | Khi hóa đơn bị xóa, phiếu thu/chi không bị xóa mà chuyển `ma_hoa_don` về NULL (giữ lại dấu vết tài chính) |

Do đó, khi xóa một phòng hoặc hợp đồng, ứng dụng phải xóa theo đúng thứ tự **con → cha**:

```
phieuthuchi → sudung → hoadon → thamgia → hopdong → sucobaotri → tiennghiphong → phongtro
```

---

## 4. Các câu lệnh SQL

Toàn bộ câu lệnh được ghi trong file **`truy_van.sql`**, chia thành 7 nhóm:

| Nhóm | Nội dung | Số câu |
|---|---|---|
| **A** | Truy vấn cơ bản: `SELECT`, `WHERE`, `ORDER BY`, `LIKE`, `BETWEEN`, `GROUP BY` | 5 |
| **B** | Truy vấn kết hợp: `JOIN`, `LEFT JOIN`, `string_agg` | 7 |
| **C** | Thống kê: `GROUP BY`, `HAVING`, `SUM`, `COUNT`, `AVG`, `FILTER` | 8 |
| **D** | Truy vấn lồng: subquery, `NOT IN`, `EXISTS`, `>= ALL`, `LIMIT` | 6 |
| **E** | Nâng cao: hàm cửa sổ `RANK`, `LAG`, CTE, `CASE` | 6 |
| **F** | Thay đổi dữ liệu: `INSERT`, `UPDATE`, `DELETE` | 9 |
| **G** | Bảo trì & kiểm tra toàn vẹn, tạo `VIEW` | 6 |

Ví dụ một số câu đại diện:

**a) Doanh thu thực thu theo kỳ tháng**

```sql
SELECT hd.ky_thang,
       COUNT(*)        AS so_hoa_don,
       SUM(hd.tong_tien) AS tong_tien_hoa_don,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang
ORDER BY hd.ky_thang;
```

**b) Phòng tiêu thụ điện nhiều nhất từng kỳ (hàm cửa sổ)**

```sql
SELECT hd.ky_thang, p.ten_phong,
       (hd.dien_moi - hd.dien_cu) AS dien_tieu_thu
FROM hoadon hd
JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
WHERE (hd.dien_moi - hd.dien_cu) = (
    SELECT MAX(h2.dien_moi - h2.dien_cu)
    FROM hoadon h2 WHERE h2.ky_thang = hd.ky_thang
)
ORDER BY hd.ky_thang;
```

**c) Xếp hạng phòng theo doanh thu (RANK)**

```sql
SELECT p.ten_phong,
       SUM(hd.tong_tien) AS doanh_thu,
       RANK() OVER (ORDER BY SUM(hd.tong_tien) DESC) AS xep_hang
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
GROUP BY p.ten_phong
ORDER BY xep_hang;
```

---

## 5. Report khả dĩ trên cơ sở dữ liệu

Dưới đây là các báo cáo có thể lập được từ dữ liệu hiện có. Mỗi báo cáo đều có câu SQL tương ứng trong `truy_van.sql`.

| STT | Tên báo cáo | Mục đích | Câu SQL |
|---|---|---|---|
| 1 | **Doanh thu theo kỳ tháng** | Theo dõi doanh thu, đã thu và còn nợ từng tháng | C1 |
| 2 | **Doanh thu theo phòng** | Đánh giá phòng nào đóng góp doanh thu lớn nhất | C2 |
| 3 | **Tổng thu – tổng chi theo loại phiếu** | Quản lý dòng tiền vận hành | C3 |
| 4 | **Tổng điện nước tiêu thụ theo tháng** | Đối soát với hóa đơn tổng của nhà nước | C4 |
| 5 | **Phòng tiêu thụ điện nhiều nhất** | Phát hiện bất thường, kiểm tra công tơ | C5 |
| 6 | **Doanh thu theo loại dịch vụ** | Đánh giá dịch vụ nào mang lại doanh thu | C6 |
| 7 | **Tỷ lệ lấp đầy phòng** | Đánh giá hiệu quả kinh doanh | C7 |
| 8 | **Danh sách phòng nợ lớn** | Đôn đốc thu tiền | C8 |
| 9 | **Khách thuê chưa có hợp đồng** | Dọn dẹp hồ sơ | D1 |
| 10 | **Phòng chưa phát sinh hóa đơn** | Phát hiện phòng bỏ trống hóa đơn | D2 |
| 11 | **Khách chính của phòng đang thuê** | Liên hệ khách thuê nhanh | D3 |
| 12 | **Hóa đơn vượt trung bình** | Phát hiện hóa đơn bất thường | D4 |
| 13 | **Kỳ doanh thu cao nhất** | Đánh giá mùa vụ | D5 |
| 14 | **Khách thuê thuê nhiều hợp đồng nhất** | Thống kê khách quen | D6 |
| 15 | **Xếp hạng phòng theo doanh thu** | So sánh hiệu suất phòng | E1 |
| 16 | **Tổng lũy kế doanh thu** | Xu hướng tăng trưởng | E2 |
| 17 | **So sánh tháng trước – tháng sau** | Đánh giá biến động | E3 |
| 18 | **Phân nhóm giá trị hóa đơn** | Phân tích cơ cấu hóa đơn | E4 |
| 19 | **Cơ cấu nguồn thu (điện, nước, dịch vụ)** | Phân tích cơ cấu doanh thu | E6 |
| 20 | **Danh sách sự cố bảo trì** | Theo dõi tiến độ xử lý | B7 |

### 5.1. Hai view báo cáo được định nghĩa sẵn

```sql
-- View doanh thu theo tháng
CREATE OR REPLACE VIEW v_doanh_thu_theo_thang AS
SELECT hd.ky_thang,
       COUNT(*)          AS so_hoa_don,
       SUM(hd.tong_tien) AS doanh_thu,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang;

-- View danh sách phòng kèm khách chính
CREATE OR REPLACE VIEW v_phong_khach_chinh AS
SELECT p.ma_phong, p.ten_phong, p.gia_thue, p.trang_thai,
       k.ho_ten AS khach_chinh, k.so_dien_thoai
FROM phongtro p
LEFT JOIN hopdong h ON h.ma_phong = p.ma_phong
LEFT JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
LEFT JOIN khachthue k ON k.ma_khach = tg.ma_khach;
```

---

## 6. Kết luận

Hệ thống cơ sở dữ liệu của Nhà Trọ Xanh đã mô hình hóa đầy đủ nghiệp vụ quản lý nhà trọ trên 11 bảng PostgreSQL, đảm bảo:

- **Tính toàn vẹn tham chiếu** nhờ khóa ngoại và cơ chế `ON DELETE CASCADE / SET NULL`.
- **Tính toàn vẹn miền giá trị** nhờ các ràng buộc `CHECK`, `UNIQUE`.
- **Tính nhất quán dữ liệu** nhờ việc lưu đơn giá chốt (`sudung.don_gia_chot`) và lịch sử giá (`lichsugia`).
- **Khả năng báo cáo linh hoạt** nhờ các truy vấn thống kê, hàm cửa sổ và view.

Hướng phát triển tiếp theo: bổ sung cột `user_id` và Row Level Security (RLS) để phân tách dữ liệu theo từng chủ nhà; tách các trường giao diện hiện lưu ở trình duyệt (localStorage) thành các bảng SQL riêng.

---

*Tài liệu được tạo cho mục đích nộp đồ án môn Hệ quản trị cơ sở dữ liệu.*

# BÁO CÁO ĐỀ TÀI

## Hệ thống quản lý nhà trọ Nhà Trọ Xanh

- **Môn học:** Hệ quản trị cơ sở dữ liệu
- **Tên đề tài:** Xây dựng hệ thống quản lý nhà trọ Nhà Trọ Xanh
- **Công nghệ:** React 19, TypeScript, Vite, Tailwind CSS 4, Express, Firebase Authentication, Supabase PostgreSQL

---

## MỤC LỤC

**Chương 1. Giới thiệu đề tài**

1.1. Bối cảnh và lý do chọn đề tài
1.2. Mục tiêu của hệ thống
1.3. Phạm vi đề tài
1.4. Công nghệ sử dụng

**Chương 2. Phân tích yêu cầu nghiệp vụ**

2.1. Quy trình nghiệp vụ quản lý nhà trọ
2.2. Yêu cầu chức năng theo phân hệ
2.3. Yêu cầu dữ liệu và ràng buộc

**Chương 3. Thiết kế cơ sở dữ liệu**

3.1. Sơ đồ quan hệ giữa các bảng
3.2. Mô tả chi tiết 11 bảng
3.3. Mối quan hệ giữa các bảng
3.4. Quy tắc toàn vẹn và xóa dữ liệu
3.5. Chỉ mục

**Chương 4. Các câu lệnh SQL**

4.1. Cách tổ chức bộ câu lệnh
4.2. Nhóm A — Truy vấn cơ bản
4.3. Nhóm B — Truy vấn kết hợp
4.4. Nhóm C — Truy vấn thống kê
4.5. Nhóm D — Truy vấn lồng
4.6. Nhóm E — Truy vấn nâng cao
4.7. Nhóm F — Thay đổi dữ liệu
4.8. Nhóm G — Kiểm tra toàn vẹn và view

**Chương 5. Report khả dĩ trên cơ sở dữ liệu**

5.1. Tổng quan
5.2. Chi tiết các báo cáo
5.3. Các view báo cáo

**Chương 6. Kết luận và hướng phát triển**

6.1. Kết luận
6.2. Hướng phát triển

**Tài liệu tham khảo**

---

# CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI

## 1.1. Bối cảnh và lý do chọn đề tài

Việc quản lý nhà trọ truyền thống thường được thực hiện thủ công trên sổ sách, giấy tờ. Cách làm này khi quy mô nhà trọ lớn dẫn đến nhiều hạn chế:

- Khó tra cứu nhanh thông tin khách thuê, phòng trọ, hóa đơn.
- Dễ xảy ra tình trạng trùng lặp, mất mát hồ sơ.
- Việc tính tiền điện nước, tiền phòng mỗi tháng tốn nhiều thời gian và dễ sai sót.
- Khó tổng hợp được doanh thu, công nợ, tỉ lệ lấp đầy phòng.

Trong bối cảnh chuyển đổi số, việc ứng dụng công nghệ thông tin vào quản lý nhà trọ là nhu cầu thiết thực. Hệ thống **Nhà Trọ Xanh** ra đời nhằm số hóa toàn bộ nghiệp vụ quản lý nhà trọ, giúp chủ trọ quản lý hiệu quả, chính xác và tiết kiệm thời gian.

## 1.2. Mục tiêu của hệ thống

Hệ thống hướng đến các mục tiêu sau:

- Số hóa toàn bộ thông tin phòng trọ, khách thuê, hợp đồng, hóa đơn, thu chi, sự cố bảo trì.
- Tự động hóa việc chốt chỉ số điện nước và tính hóa đơn hàng tháng.
- Hỗ trợ thu tiền nhanh, tạo mã VietQR, in phiếu thu.
- Cung cấp báo cáo tài chính, tỉ lệ lấp đầy phòng, công nợ.
- Lưu trữ dữ liệu tập trung trên nền tảng đám mây, đảm bảo an toàn và truy xuất mọi lúc mọi nơi.

## 1.3. Phạm vi đề tài

Hệ thống bao gồm 9 phân hệ chức năng:

| STT | Phân hệ | Nội dung |
|---|---|---|
| 1 | Phòng trọ | Quản lý phòng, tiện nghi, trạng thái phòng |
| 2 | Người thuê | Hồ sơ khách thuê, khách ở cùng phòng |
| 3 | Hợp đồng | Hợp đồng thuê, thời hạn, tiền cọc, thanh lý |
| 4 | Hóa đơn & Điện nước | Chốt chỉ số, tính tiền, thu tiền, VietQR |
| 5 | Thu chi | Sổ thu chi, quỹ tiền cọc |
| 6 | Bảo trì & Sự cố | Phiếu sự cố, phân bổ chi phí |
| 7 | Dịch vụ | Danh mục dịch vụ, đơn giá, lịch sử giá |
| 8 | Báo cáo | Doanh thu, cơ cấu thu, đối soát điện nước |
| 9 | Cài đặt | Cấu hình tòa nhà, ngân hàng, sao lưu |

Dữ liệu nghiệp vụ được lưu trữ trên **PostgreSQL** qua dịch vụ **Supabase**, gồm 11 bảng. Phần xác thực người dùng sử dụng **Firebase Authentication** với phương thức đăng nhập Google.

## 1.4. Công nghệ sử dụng

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Giao diện | React 19, TypeScript, Vite | Xây dựng giao diện và tương tác |
| Kiểu dáng | Tailwind CSS 4, Lucide React, Motion | Thiết kế giao diện, icon, hiệu ứng |
| Máy chủ | Express | Phục vụ ứng dụng |
| Xác thực | Firebase Authentication | Đăng nhập tài khoản Google |
| Cơ sở dữ liệu | Supabase (PostgreSQL) | Lưu trữ và quản lý dữ liệu |

---

# CHƯƠNG 2. PHÂN TÍCH YÊU CẦU NGHIỆP VỤ

## 2.1. Quy trình nghiệp vụ quản lý nhà trọ

Quy trình nghiệp vụ cơ bản của một khu nhà trọ được mô tả như sau:

```
Đăng ký khách thuê
        │
        ▼
Lập hợp đồng thuê phòng  ──►  Thu tiền cọc
        │
        ▼
Ghi nhận khách vào ở  ──►  Ghi chỉ số điện nước đầu kỳ
        │
        ▼
Mỗi tháng: chốt chỉ số  ──►  Lập hóa đơn  ──►  Thu tiền
        │                                          │
        ▼                                          ▼
Sự cố bảo trì (nếu có)                     Cập nhật sổ thu chi
        │
        ▼
Kết thúc: trả phòng  ──►  Quyết toán, hoàn cọc
```

Từ quy trình trên, hệ thống cần quản lý các đối tượng chính: **phòng trọ, khách thuê, hợp đồng, hóa đơn, dịch vụ, phiếu thu chi, sự cố bảo trì**.

## 2.2. Yêu cầu chức năng theo phân hệ

| STT | Chức năng | Mô tả |
|---|---|---|
| 1 | Quản lý phòng | Thêm, sửa, xóa phòng; lưu mã, tên, giá thuê, tầng, diện tích, trạng thái |
| 2 | Quản lý khách thuê | Lưu hồ sơ khách (họ tên, CCCD, SĐT, quê quán, biển số xe) |
| 3 | Quản lý hợp đồng | Lập hợp đồng, gán nhiều khách vào một phòng, theo dõi thời hạn và tiền cọc |
| 4 | Chốt điện nước | Nhập chỉ số cũ/mới, tính tiền theo đồng hồ, theo người hoặc khoán phòng |
| 5 | Lập hóa đơn | Tính tiền phòng (có thể tính lẻ ngày), dịch vụ, phụ thu, giảm trừ |
| 6 | Thu tiền | Thu đủ hoặc thu từng phần, tạo mã VietQR, in phiếu thu |
| 7 | Thu chi | Sổ thu chi tách riêng quỹ tiền cọc |
| 8 | Bảo trì | Phiếu sự cố, phân bổ chi phí chủ trọ / khách thuê |
| 9 | Báo cáo | Doanh thu, tỉ lệ lấp đầy, công nợ, đối soát điện nước |
| 10 | Cài đặt | Đơn giá dịch vụ, thông tin ngân hàng, sao lưu |

## 2.3. Yêu cầu dữ liệu và ràng buộc

- **Tính nhất quán:** một hóa đơn chỉ thuộc một hợp đồng và một kỳ tháng; một phiếu thu chi chỉ gắn với một hóa đơn hoặc không gắn hóa đơn nào.
- **Tính toàn vẹn tham chiếu:** không được phép tồn tại dữ liệu "mồ côi" (ví dụ hóa đơn không có hợp đồng).
- **Tính toàn vẹn miền giá trị:** khách thuê không trùng CCCD; chỉ số mới không nhỏ hơn chỉ số cũ; tiền phòng, tiền cọc, thành tiền không âm.
- **Tính truy xuất nhanh:** cần tra cứu nhanh theo tháng, theo phòng, theo khách thuê.

---

# CHƯƠNG 3. THIẾT KẾ CƠ SỞ DỮ LIỆU

## 3.1. Sơ đồ quan hệ giữa các bảng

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

## 3.2. Mô tả chi tiết 11 bảng

### 3.2.1. Bảng `phongtro` — Phòng trọ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phong` | VARCHAR(10) | khóa chính | Mã phòng (P101, P102...) |
| `ten_phong` | VARCHAR(50) | NOT NULL, duy nhất | Tên phòng |
| `gia_thue` | INT | NOT NULL, ≥ 0 | Giá thuê (VNĐ) |
| `tang` | INT | NOT NULL, ≥ 1 | Số tầng |
| `dien_tich` | FLOAT | NOT NULL, > 0 | Diện tích (m²) |
| `trang_thai` | VARCHAR(30) | NOT NULL, mặc định `Trống` | Trống / Đang thuê / Bảo trì |

### 3.2.2. Bảng `tiennghiphong` — Tiện nghi của phòng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phong` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã phòng |
| `tien_nghi` | VARCHAR(100) | khóa chính (1 phần) | Tên tiện nghi (Máy lạnh, Wifi...) |

Bảng này tách thuộc tính **đa trị** `tien_nghi` ra khỏi bảng phòng, đảm bảo dữ liệu chuẩn, một phòng có thể có nhiều tiện nghi.

### 3.2.3. Bảng `khachthue` — Khách thuê

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_khach` | VARCHAR(10) | khóa chính | Mã khách thuê |
| `ho_ten` | VARCHAR(50) | NOT NULL | Họ tên |
| `so_dien_thoai` | VARCHAR(15) | có thể trống | Số điện thoại |
| `cccd` | VARCHAR(12) | duy nhất | Số CCCD |
| `que_quan` | VARCHAR(100) | có thể trống | Quê quán |
| `bien_so_xe` | VARCHAR(20) | ≤ 20 ký tự | Biển số xe |

### 3.2.4. Bảng `hopdong` — Hợp đồng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `so_hop_dong` | VARCHAR(20) | khóa chính | Số hợp đồng |
| `ma_phong` | VARCHAR(10) | NOT NULL, khóa ngoại | Phòng thuê |
| `ngay_bat_dau` | DATE | NOT NULL | Ngày bắt đầu |
| `ngay_ket_thuc` | DATE | NOT NULL, lớn hơn ngày bắt đầu | Ngày kết thúc |
| `tien_coc` | INT | NOT NULL, ≥ 0 | Tiền cọc |

### 3.2.5. Bảng `thamgia` — Khách tham gia hợp đồng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `so_hop_dong` | VARCHAR(20) | khóa chính (1 phần), khóa ngoại | Số hợp đồng |
| `ma_khach` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã khách thuê |
| `vai_tro` | VARCHAR(20) | NOT NULL | Khách chính / Người ở cùng |

Bảng trung gian xử lý quan hệ **nhiều – nhiều** giữa hợp đồng và khách thuê.

### 3.2.6. Bảng `sucobaotri` — Sự cố bảo trì

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_su_co` | VARCHAR(10) | khóa chính | Mã sự cố |
| `ma_phong` | VARCHAR(10) | NOT NULL, khóa ngoại | Phòng xảy ra sự cố |
| `tieu_de` | VARCHAR(100) | NOT NULL | Tiêu đề sự cố |
| `chi_phi` | INT | NOT NULL, ≥ 0 | Chi phí sửa chữa |
| `ben_chiu_chi_phi` | VARCHAR(20) | NOT NULL | Chủ trọ / Khách thuê |
| `trang_thai` | VARCHAR(30) | NOT NULL, mặc định `Mới báo` | Mới báo / Đang xử lý / Hoàn tất |

### 3.2.7. Bảng `hoadon` — Hóa đơn

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_hoa_don` | VARCHAR(20) | khóa chính | Mã hóa đơn |
| `so_hop_dong` | VARCHAR(20) | NOT NULL, khóa ngoại | Hợp đồng tương ứng |
| `ky_thang` | VARCHAR(7) | NOT NULL, định dạng YYYY-MM | Kỳ tháng |
| `dien_cu` | INT | NOT NULL, ≥ 0 | Chỉ số điện cũ |
| `dien_moi` | INT | NOT NULL, ≥ 0 | Chỉ số điện mới |
| `nuoc_cu` | INT | NOT NULL, ≥ 0 | Chỉ số nước cũ |
| `nuoc_moi` | INT | NOT NULL, ≥ 0 | Chỉ số nước mới |
| `tong_tien` | INT | NOT NULL, ≥ 0 | Thành tiền |
| `trang_thai_thu` | VARCHAR(20) | NOT NULL, mặc định `Chưa thu` | Chưa thu / Thu 1 phần / Quá hạn / Đã thu |

Ràng buộc `UNIQUE (so_hop_dong, ky_thang)` đảm bảo **một hợp đồng chỉ có một hóa đơn mỗi tháng**.

### 3.2.8. Bảng `dichvu` — Dịch vụ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_dich_vu` | VARCHAR(10) | khóa chính | Mã dịch vụ |
| `ten_dich_vu` | VARCHAR(50) | NOT NULL, duy nhất | Tên dịch vụ |
| `don_gia` | INT | NOT NULL, ≥ 0 | Đơn giá |
| `cach_tinh` | VARCHAR(30) | NOT NULL | Công tơ / Đầu người / Theo phòng |

### 3.2.9. Bảng `sudung` — Dịch vụ đã sử dụng trong hóa đơn

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_hoa_don` | VARCHAR(20) | khóa chính (1 phần), khóa ngoại | Mã hóa đơn |
| `ma_dich_vu` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã dịch vụ |
| `don_gia_chot` | INT | NOT NULL, ≥ 0 | Đơn giá tại thời điểm lập hóa đơn |

Bảng trung gian xử lý quan hệ **nhiều – nhiều** giữa hóa đơn và dịch vụ. Việc lưu `don_gia_chot` giúp hóa đơn cũ giữ nguyên giá ngay cả khi giá dịch vụ thay đổi.

### 3.2.10. Bảng `lichsugia` — Lịch sử giá dịch vụ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_lich_su` | VARCHAR(10) | khóa chính | Mã bản ghi |
| `ma_dich_vu` | VARCHAR(10) | NOT NULL, khóa ngoại | Mã dịch vụ |
| `gia_cu` | INT | NOT NULL, ≥ 0 | Giá trước thay đổi |
| `gia_moi` | INT | NOT NULL, ≥ 0 | Giá sau thay đổi |
| `ngay_ap_dung` | DATE | NOT NULL | Ngày áp dụng giá mới |

### 3.2.11. Bảng `phieuthuchi` — Phiếu thu chi

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phieu` | VARCHAR(15) | khóa chính | Mã phiếu |
| `ma_hoa_don` | VARCHAR(20) | khóa ngoại, có thể trống | Hóa đơn được thanh toán |
| `loai_phieu` | VARCHAR(20) | NOT NULL | Thu / Chi / Thu cọc / Hoàn cọc |
| `so_tien` | INT | NOT NULL, > 0 | Số tiền |
| `ngay_giao_dich` | DATE | NOT NULL | Ngày giao dịch |

`ma_hoa_don` để trống với các phiếu thu/chi tay (tiền cọc, chi bảo trì). Một hóa đơn có thể được thu nhiều lần (thu từng phần), mỗi đợt thu là một phiếu riêng biệt.

## 3.3. Mối quan hệ giữa các bảng

- **phongtro – tiennghiphong:** một phòng có nhiều tiện nghi (1 – nhiều).
- **phongtro – hopdong:** một phòng có thể có nhiều hợp đồng theo thời gian (1 – nhiều).
- **phongtro – sucobaotri:** một phòng có nhiều sự cố bảo trì (1 – nhiều).
- **hopdong – thamgia – khachthue:** một hợp đồng có nhiều khách thuê, một khách thuê có thể tham gia nhiều hợp đồng (nhiều – nhiều).
- **hopdong – hoadon:** một hợp đồng phát sinh nhiều hóa đơn theo kỳ tháng (1 – nhiều).
- **hoadon – sudung – dichvu:** một hóa đơn sử dụng nhiều dịch vụ, một dịch vụ xuất hiện trong nhiều hóa đơn (nhiều – nhiều).
- **dichvu – lichsugia:** một dịch vụ có nhiều lần thay đổi giá (1 – nhiều).
- **hoadon – phieuthuchi:** một hóa đơn có thể có nhiều phiếu thu; phiếu thu/chi tay không gắn hóa đơn.

## 3.4. Quy tắc toàn vẹn và xóa dữ liệu

Khóa ngoại được cấu hình ba hành vi khác nhau:

| Hành vi | Áp dụng cho | Ý nghĩa |
|---|---|---|
| `CASCADE` | `tiennghiphong`, `thamgia`, `sudung`, `lichsugia` | Xóa bản ghi cha thì bản ghi con tự động xóa |
| `RESTRICT` | `hopdong`, `sucobaotri`, `hoadon`, `sudung.ma_dich_vu`, `thamgia.ma_khach` | Không cho xóa bản ghi cha nếu còn bản ghi con |
| `SET NULL` | `phieuthuchi.ma_hoa_don` | Xóa hóa đơn, phiếu thu chi chuyển `ma_hoa_don` về NULL |

Khi xóa một phòng hoặc hợp đồng, dữ liệu phải được xóa theo đúng thứ tự **con → cha**:

```
phieuthuchi → sudung → hoadon → thamgia → hopdong → sucobaotri → tiennghiphong → phongtro
```

## 3.5. Chỉ mục

Để tăng tốc tra cứu, hệ thống tạo chỉ mục trên các cột được tra cứu nhiều:

```
idx_hopdong_ma_phong      idx_hoadon_so_hop_dong    idx_hoadon_ky_thang
idx_thamgia_ma_khach      idx_sucobaotri_ma_phong   idx_sucobaotri_trang_thai
idx_sudung_ma_dich_vu     idx_lichsugia_ma_dich_vu  idx_phieuthuchi_hoa_don
idx_phieuthuchi_loai      idx_phieuthuchi_ngay
```

---

# CHƯƠNG 4. CÁC CÂU LỆNH SQL

## 4.1. Cách tổ chức bộ câu lệnh

Toàn bộ câu lệnh được ghi trong file `truy_van.sql`, chia thành 7 nhóm theo mức độ phức tạp và mục đích sử dụng:

| Nhóm | Nội dung | Số câu |
|---|---|---|
| A | Truy vấn cơ bản: `SELECT`, `WHERE`, `ORDER BY`, `LIKE`, `BETWEEN`, `GROUP BY` | 5 |
| B | Truy vấn kết hợp: `JOIN`, `LEFT JOIN`, `string_agg` | 7 |
| C | Truy vấn thống kê: `GROUP BY`, `HAVING`, `SUM`, `COUNT`, `AVG`, `FILTER` | 8 |
| D | Truy vấn lồng: subquery, `NOT IN`, `EXISTS`, `>= ALL`, `LIMIT` | 6 |
| E | Truy vấn nâng cao: hàm cửa sổ `RANK`, `LAG`, CTE, `CASE` | 6 |
| F | Thay đổi dữ liệu: `INSERT`, `UPDATE`, `DELETE` | 9 |
| G | Kiểm tra toàn vẹn, tạo `VIEW` | 6 |

Tổng cộng **47 câu lệnh**.

## 4.2. Nhóm A — Truy vấn cơ bản

Nhóm này trả lời các câu hỏi đơn giản nhất: lấy dữ liệu, lọc theo điều kiện, sắp xếp.

| Câu | Câu hỏi |
|---|---|
| A1 | Liệt kê tất cả phòng, xếp theo giá thuê tăng dần |
| A2 | Tìm phòng trống có giá dưới 3.000.000 |
| A3 | Tìm khách thuê theo tên (khớp một phần) |
| A4 | Các hợp đồng có thời hạn trong khoảng 2026 |
| A5 | Đếm số phòng theo từng trạng thái |

Ví dụ câu A2:

```sql
SELECT ma_phong, ten_phong, gia_thue
FROM phongtro
WHERE trang_thai = 'Trống' AND gia_thue < 3000000
ORDER BY gia_thue;
```

## 4.3. Nhóm B — Truy vấn kết hợp

Nhóm này **ghép nhiều bảng** lại để lấy thông tin liên quan.

| Câu | Câu hỏi |
|---|---|
| B1 | Liệt kê phòng kèm tiện nghi (gộp thành một chuỗi) |
| B2 | Hợp đồng kèm thông tin phòng |
| B3 | Khách thuê và hợp đồng họ đang tham gia |
| B4 | Hóa đơn kèm thông tin phòng và khách chính |
| B5 | Chi tiết hóa đơn: dịch vụ và đơn giá đã chốt |
| B6 | Phiếu thu chi kèm nội dung hóa đơn |
| B7 | Sự cố bảo trì kèm phòng |

Ví dụ câu B3:

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

## 4.4. Nhóm C — Truy vấn thống kê

Nhóm này dùng `GROUP BY` để tổng hợp số liệu theo nhóm.

| Câu | Câu hỏi |
|---|---|
| C1 | Tổng doanh thu thực thu theo từng kỳ tháng |
| C2 | Doanh thu theo từng phòng trong năm 2026 |
| C3 | Tổng thu – tổng chi theo loại phiếu |
| C4 | Tổng điện nước tiêu thụ trong tháng |
| C5 | Phòng tiêu thụ điện nhiều nhất từng kỳ |
| C6 | Doanh thu theo loại dịch vụ |
| C7 | Tỷ lệ lấp đầy phòng |
| C8 | Phòng có tổng nợ vượt quá 5.000.000 |

Ví dụ câu C1:

```sql
SELECT hd.ky_thang,
       COUNT(*)          AS so_hoa_don,
       SUM(hd.tong_tien) AS tong_tien_hoa_don,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang
ORDER BY hd.ky_thang;
```

## 4.5. Nhóm D — Truy vấn lồng

Nhóm này lồng một truy vấn trong truy vấn khác để xử lý các điều kiện phức tạp.

| Câu | Câu hỏi |
|---|---|
| D1 | Khách thuê chưa từng tham gia hợp đồng nào |
| D2 | Phòng chưa từng phát sinh hóa đơn |
| D3 | Khách chính của phòng đang thuê |
| D4 | Hóa đơn có tổng tiền cao hơn trung bình |
| D5 | Kỳ tháng có doanh thu cao nhất |
| D6 | Khách thuê tham gia nhiều hợp đồng nhất |

Ví dụ câu D1:

```sql
SELECT ma_khach, ho_ten, so_dien_thoai
FROM khachthue
WHERE ma_khach NOT IN (SELECT ma_khach FROM thamgia);
```

## 4.6. Nhóm E — Truy vấn nâng cao

Nhóm này sử dụng hàm cửa sổ và biểu thức chung (CTE).

| Câu | Câu hỏi |
|---|---|
| E1 | Xếp hạng phòng theo doanh thu (`RANK`) |
| E2 | Tổng lũy kế doanh thu theo tháng |
| E3 | So sánh doanh thu tháng này với tháng trướ (`LAG`) |
| E4 | Phân loại hóa đơn theo mức giá trị (`CASE`) |
| E5 | Khách thuê và số hợp đồng từng người tham gia (CTE) |
| E6 | Cơ cấu nguồn thu: điện, nước, dịch vụ |

Ví dụ câu E1:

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

## 4.7. Nhóm F — Thay đổi dữ liệu

Nhóm này thực hiện các thao tác thêm, sửa, xóa dữ liệu.

| Câu | Câu hỏi |
|---|---|
| F1 | Thêm phòng mới |
| F2 | Thêm tiện nghi cho phòng |
| F3 | Cập nhật giá thuê phòng |
| F4 | Chuyển trạng thái phòng sang "Đang thuê" |
| F5 | Ghi nhận phiếu thu cho hóa đơn đã thanh toán |
| F6 | Cập nhật trạng thái hóa đơn sau khi thu |
| F7 | Xóa một phiếu thu chi |
| F8 | Xóa hợp đồng (kèm dữ liệu con) |
| F9 | Xóa phòng đang trống cùng tiện nghi |

Ví dụ câu F8 — xóa hợp đồng phải xóa dữ liệu con trước theo đúng thứ tự:

```sql
DELETE FROM phieuthuchi WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD03');
DELETE FROM sudung        WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD03');
DELETE FROM hoadon        WHERE so_hop_dong = 'HD03';
DELETE FROM thamgia       WHERE so_hop_dong = 'HD03';
DELETE FROM hopdong       WHERE so_hop_dong = 'HD03';
```

## 4.8. Nhóm G — Kiểm tra toàn vẹn và view

Nhóm này kiểm tra dữ liệu có bị lỗi không và tạo các view để dùng lại.

| Câu | Câu hỏi |
|---|---|
| G1 | Hóa đơn bị thiếu khóa ngoại (không khớp hợp đồng) |
| G2 | Khách tham gia hợp đồng không tồn tại |
| G3 | Đếm số bản ghi toàn bộ 11 bảng |
| G4 | Tạo view doanh thu theo tháng |
| G5 | Tạo view danh sách phòng kèm khách chính |
| G6 | Truy vấn thử các view vừa tạo |

---

# CHƯƠNG 5. REPORT KHẢ DĨ TRÊN CƠ SỞ DỮ LIỆU

## 5.1. Tổng quan

Từ cơ sở dữ liệu trên, chủ nhà trọ có thể lập được **20 báo cáo** phục vụ công tác quản lý. Mỗi báo cáo đều có câu truy vấn tương ứng trong `truy_van.sql`.

## 5.2. Chi tiết các báo cáo

### Báo cáo 1 — Doanh thu thực thu theo kỳ tháng

**Mục đích:** theo dõi doanh thu, đã thu và còn nợ từng tháng.

```sql
SELECT hd.ky_thang,
       COUNT(*)          AS so_hoa_don,
       SUM(hd.tong_tien) AS tong_tien_hoa_don,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang
ORDER BY hd.ky_thang;
```

### Báo cáo 2 — Doanh thu theo phòng

**Mục đích:** đánh giá phòng nào đóng góp doanh thu lớn nhất.

```sql
SELECT p.ma_phong, p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_ky,
       SUM(hd.tong_tien)    AS doanh_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
WHERE hd.ky_thang LIKE '2026-%'
GROUP BY p.ma_phong, p.ten_phong
ORDER BY doanh_thu DESC;
```

### Báo cáo 3 — Tổng thu, tổng chi theo loại phiếu

**Mục đích:** quản lý dòng tiền vận hành.

```sql
SELECT pc.loai_phieu,
       COUNT(*)        AS so_phieu,
       SUM(pc.so_tien) AS tong_tien,
       AVG(pc.so_tien) AS trung_binh
FROM phieuthuchi pc
WHERE pc.ngay_giao_dich >= '2026-01-01' AND pc.ngay_giao_dich < '2027-01-01'
GROUP BY pc.loai_phieu
ORDER BY pc.loai_phieu;
```

### Báo cáo 4 — Tổng điện nước tiêu thụ theo tháng

**Mục đích:** đối soát với hóa đơn tổng của nhà nước.

```sql
SELECT SUM(hd.dien_moi - hd.dien_cu) AS tong_dien_kwh,
       SUM(hd.nuoc_moi - hd.nuoc_cu)  AS tong_nuoc_m3
FROM hoadon hd
WHERE hd.ky_thang = '2026-12';
```

### Báo cáo 5 — Phòng tiêu thụ điện nhiều nhất từng kỳ

**Mục đích:** phát hiện bất thường, kiểm tra công tơ.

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

### Báo cáo 6 — Doanh thu theo loại dịch vụ

**Mục đích:** đánh giá dịch vụ nào mang lại doanh thu.

```sql
SELECT dv.ten_dich_vu,
       COUNT(*)             AS so_lan_dung,
       SUM(sd.don_gia_chot) AS tong_gia_tri
FROM sudung sd
JOIN dichvu dv ON dv.ma_dich_vu = sd.ma_dich_vu
GROUP BY dv.ten_dich_vu
ORDER BY tong_gia_tri DESC;
```

### Báo cáo 7 — Tỷ lệ lấp đầy phòng

**Mục đích:** đánh giá hiệu quả kinh doanh.

```sql
SELECT COUNT(*)                                                          AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')                   AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống')                       AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì')                     AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') / COUNT(*), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

### Báo cáo 8 — Danh sách phòng nợ lớn

**Mục đích:** đôn đốc thu tiền.

```sql
SELECT p.ten_phong, SUM(hd.tong_tien) AS tong_no
FROM hoadon hd
JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
WHERE hd.trang_thai_thu IN ('Chưa thu', 'Thu 1 phần', 'Quá hạn')
GROUP BY p.ten_phong
HAVING SUM(hd.tong_tien) > 5000000
ORDER BY tong_no DESC;
```

### Báo cáo 9 — Khách thuê chưa có hợp đồng

**Mục đích:** dọn dẹp hồ sơ.

```sql
SELECT ma_khach, ho_ten, so_dien_thoai
FROM khachthue
WHERE ma_khach NOT IN (SELECT ma_khach FROM thamgia);
```

### Báo cáo 10 — Phòng chưa phát sinh hóa đơn

**Mục đích:** phát hiện phòng bị bỏ trống hóa đơn.

```sql
SELECT p.ma_phong, p.ten_phong, p.trang_thai
FROM phongtro p
WHERE p.ma_phong NOT IN (
    SELECT DISTINCT h.ma_phong FROM hopdong h
    JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
);
```

### Báo cáo 11 — Khách chính của phòng đang thuê

**Mục đích:** liên hệ khách thuê nhanh.

```sql
SELECT p.ten_phong, k.ho_ten, k.so_dien_thoai
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
JOIN khachthue k ON k.ma_khach = tg.ma_khach
WHERE p.trang_thai = 'Đang thuê';
```

### Báo cáo 12 — Hóa đơn vượt trung bình

**Mục đích:** phát hiện hóa đơn bất thường.

```sql
SELECT ma_hoa_don, ky_thang, tong_tien
FROM hoadon
WHERE tong_tien > (SELECT AVG(tong_tien) FROM hoadon)
ORDER BY tong_tien DESC;
```

### Báo cáo 13 — Kỳ tháng doanh thu cao nhất

**Mục đích:** đánh giá mùa vụ.

```sql
SELECT ky_thang, SUM(tong_tien) AS doanh_thu
FROM hoadon
GROUP BY ky_thang
HAVING SUM(tong_tien) >= ALL (SELECT SUM(tong_tien) FROM hoadon GROUP BY ky_thang);
```

### Báo cáo 14 — Khách thuê tham gia nhiều hợp đồng nhất

**Mục đích:** thống kê khách quen.

```sql
SELECT k.ho_ten, COUNT(*) AS so_hop_dong
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
GROUP BY k.ho_ten
ORDER BY so_hop_dong DESC
LIMIT 3;
```

### Báo cáo 15 — Xếp hạng phòng theo doanh thu

**Mục đích:** so sánh hiệu suất phòng.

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

### Báo cáo 16 — Tổng lũy kế doanh thu

**Mục đích:** đánh giá xu hướng tăng trưởng.

```sql
SELECT ky_thang,
       SUM(tong_tien)                               AS doanh_thu_thang,
       SUM(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS luy_ke
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;
```

### Báo cáo 17 — So sánh tháng trước và tháng sau

**Mục đích:** đánh giá biến động doanh thu.

```sql
SELECT ky_thang,
       SUM(tong_tien) AS doanh_thu,
       LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS thang_truoc,
       SUM(tong_tien) - LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS chenh_lech
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;
```

### Báo cáo 18 — Phân nhóm giá trị hóa đơn

**Mục đích:** phân tích cơ cấu hóa đơn.

```sql
SELECT ma_hoa_don, tong_tien,
       CASE
           WHEN tong_tien >= 5000000 THEN 'Cao'
           WHEN tong_tien >= 3000000 THEN 'Trung bình'
           ELSE 'Thấp'
       END AS nhom_gia_tri
FROM hoadon
ORDER BY tong_tien DESC;
```

### Báo cáo 19 — Cơ cấu nguồn thu

**Mục đích:** phân tích doanh thu theo nhóm điện, nước.

```sql
SELECT 'Tiền điện' AS nguon,
       SUM((hd.dien_moi - hd.dien_cu) * COALESCE(sd.don_gia_chot, 0)) AS so_tien
FROM hoadon hd
LEFT JOIN sudung sd ON sd.ma_hoa_don = hd.ma_hoa_don
     AND sd.ma_dich_vu = (SELECT ma_dich_vu FROM dichvu WHERE ten_dich_vu = 'Tiền điện' LIMIT 1)
UNION ALL
SELECT 'Tiền nước',
       SUM((hd.nuoc_moi - hd.nuoc_cu) * COALESCE(sd.don_gia_chot, 0))
FROM hoadon hd
LEFT JOIN sudung sd ON sd.ma_hoa_don = hd.ma_hoa_don
     AND sd.ma_dich_vu = (SELECT ma_dich_vu FROM dichvu WHERE ten_dich_vu = 'Tiền nước' LIMIT 1)
ORDER BY so_tien DESC;
```

### Báo cáo 20 — Danh sách sự cố bảo trì

**Mục đích:** theo dõi tiến độ xử lý.

```sql
SELECT sc.ma_su_co, p.ten_phong, sc.tieu_de, sc.chi_phi,
       sc.ben_chiu_chi_phi, sc.trang_thai
FROM sucobaotri sc
JOIN phongtro p ON p.ma_phong = sc.ma_phong
ORDER BY sc.trang_thai, sc.chi_phi DESC;
```

## 5.3. Các view báo cáo

Hai view được định nghĩa sẵn để sử dụng lặp lại:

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

# CHƯƠNG 6. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 6.1. Kết luận

Hệ thống cơ sở dữ liệu của Nhà Trọ Xanh đã mô hình hóa đầy đủ nghiệp vụ quản lý nhà trọ trên 11 bảng PostgreSQL, đảm bảo:

- **Tính toàn vẹn tham chiếu** nhờ khóa ngoại và cơ chế `ON DELETE CASCADE / RESTRICT / SET NULL`.
- **Tính toàn vẹn miền giá trị** nhờ các ràng buộc `CHECK`, `UNIQUE`.
- **Tính nhất quán dữ liệu** nhờ việc lưu đơn giá chốt (`sudung.don_gia_chot`) và lịch sử giá (`lichsugia`).
- **Khả năng báo cáo linh hoạt** nhờ 47 câu truy vấn, hàm cửa sổ và các view.

Cơ sở dữ liệu tổ chức theo quan hệ đúng chuẩn: tách thuộc tính đa trị (`tiennghiphong`), sử dụng bảng trung gian cho quan hệ nhiều – nhiều (`thamgia`, `sudung`), và lưu lịch sử thay đổi giá để không làm sai lệch dữ liệu lịch sử.

## 6.2. Hướng phát triển

- Bổ sung cột `user_id` và Row Level Security (RLS) để phân tách dữ liệu theo từng chủ nhà.
- Tách các trường giao diện hiện lưu ở trình duyệt (localStorage) thành các bảng SQL riêng.
- Mở rộng thêm báo cáo so sánh giữa các khu nhà trọ.

---

## TÀI LIỆU THAM KHẢO

1. Tài liệu hướng dẫn PostgreSQL chính thức — postgresql.org/docs
2. Tài liệu Supabase — supabase.com/docs
3. Ngô Ngọc Đường, Trần Nhương Lan, *Nhập môn Cơ sở dữ liệu*.
4. Thái Hữu Kỳ, *Hệ quản trị cơ sở dữ liệu*.

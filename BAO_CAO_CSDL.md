<!--COVER-->
KICKER: BÁO CÁO MÔN HỌC
SUBJECT: HỆ QUẢN TRỊ CƠ SỞ DỮ LIỆU
TITLE: Hệ thống quản lý nhà trọ Nhà Trọ Xanh
SUBTITLE: Xây dựng hệ thống quản lý nhà trọ Nhà Trọ Xanh
AUTHORS:
- Nguyễn Quang Thái — 22001351
- Nguyễn Thị Mỹ Linh — 22001327
DATE: Hà Nội, tháng 12 năm 2026
<!--ENDCOVER-->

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

3.1. Nhóm các bảng và quan hệ giữa chúng
3.2. Mô tả chi tiết 11 bảng
3.3. Quy tắc toàn vẹn và xóa dữ liệu
3.4. Chỉ mục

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

Quy trình nghiệp vụ cơ bản của một khu nhà trọ gồm các bước sau:

| Bước | Công việc | Kết quả ghi nhận |
|---|---|---|
| 1 | Đăng ký khách thuê | Có hồ sơ khách (CCCD, số điện thoại) |
| 2 | Lập hợp đồng thuê phòng, thu tiền cọc | Có hợp đồng và khoản thu cọc trong sổ thu chi |
| 3 | Ghi nhận khách vào ở | Khách được gán vào phòng; ghi chỉ số điện nước đầu kỳ |
| 4 | Hằng tháng: chốt chỉ số điện nước | Có chỉ số cũ và chỉ số mới của từng phòng |
| 5 | Lập hóa đơn và thu tiền | Có hóa đơn; phiếu thu vào sổ thu chi |
| 6 | Xử lý sự cố phát sinh (nếu có) | Có phiếu sự cố và chi phí bảo trì |
| 7 | Kết thúc: trả phòng | Chấm dứt hợp đồng, quyết toán và hoàn cọc |

Từ quy trình trên, hệ thống cần quản lý các đối tượng chính: **phòng trọ, khách thuê, hợp đồng, hóa đơn, dịch vụ, phiếu thu chi, sự cố bảo trì**.

## 2.2. Yêu cầu chức năng theo phân hệ

| STT | Chức năng | Mô tả ngắn |
|---|---|---|
| 1 | Phòng trọ | Thêm, sửa, xóa phòng; giá thuê, tầng, diện tích, tiện nghi |
| 2 | Khách thuê | Hồ sơ khách: CCCD, SĐT, quê quán, biển số xe |
| 3 | Hợp đồng | Lập hợp đồng, gán khách ở chung, tiền cọc, thời hạn |
| 4 | Điện nước | Chốt chỉ số, tính theo công tơ / đầu người / khoán |
| 5 | Hóa đơn | Tiền phòng, dịch vụ, phụ thu, giảm trừ, tính lẻ ngày |
| 6 | Thu tiền | Thu đủ hoặc từng phần, mã VietQR, in phiếu |
| 7 | Thu chi | Sổ thu chi, tách quỹ tiền cọc |
| 8 | Bảo trì | Phiếu sự cố, phân bổ chi phí chủ trọ / khách |
| 9 | Báo cáo | Doanh thu, cơ cấu thu, tỉ lệ lấp đầy, công nợ |
| 10 | Cài đặt | Đơn giá, ngân hàng, sao lưu, xuất CSV |

## 2.3. Yêu cầu dữ liệu và ràng buộc

- **Tính nhất quán:** một hóa đơn chỉ thuộc một hợp đồng và một kỳ tháng; một phiếu thu chi chỉ gắn với một hóa đơn hoặc không gắn hóa đơn nào.
- **Tính toàn vẹn tham chiếu:** không được phép tồn tại dữ liệu "mồ côi" (ví dụ hóa đơn không có hợp đồng).
- **Tính toàn vẹn miền giá trị:** khách thuê không trùng CCCD; chỉ số mới không nhỏ hơn chỉ số cũ; tiền phòng, tiền cọc, thành tiền không âm.
- **Tính truy xuất nhanh:** cần tra cứu nhanh theo tháng, theo phòng, theo khách thuê.

---

# CHƯƠNG 3. THIẾT KẾ CƠ SỞ DỮ LIỆU

## 3.1. Nhóm các bảng và quan hệ giữa chúng

Hệ thống dùng **11 bảng**, được chia thành **5 nhóm nghiệp vụ** như sau:

| Nhóm | Các bảng | Ý nghĩa |
|---|---|---|
| Phòng trọ | `phongtro`, `tiennghiphong` | Thông tin từng phòng và các tiện nghi đi kèm |
| Khách thuê | `khachthue` | Hồ sơ người thuê |
| Thuê phòng | `hopdong`, `thamgia` | Hợp đồng thuê phòng và danh sách khách trong hợp đồng |
| Dịch vụ | `dichvu`, `sudung`, `lichsugia` | Bảng giá dịch vụ, dịch vụ đã dùng trong từng hóa đơn, lịch sử đổi giá |
| Tài chính – vận hành | `hoadon`, `phieuthuchi`, `sucobaotri` | Hóa đơn hằng tháng, phiếu thu chi, sự cố bảo trì |

### Cách các bảng nối với nhau

Các bảng nối với nhau bằng **khóa ngoại**, và có thể đọc theo một chuỗi nghiệp vụ: muốn biết một hóa đơn của phòng nào và của ai thì đi lần lượt `phongtro` → `hopdong` → `hoadon` → `phieuthuchi`; muốn biết ai đang ở trong phòng đó thì đi `hopdong` → `thamgia` → `khachthue`.

Mười mối nối khóa ngoại được liệt kê đầy đủ trong bảng dưới đây:

| STT | Bảng cha | Bảng con | Cột nối | Quan hệ |
|---|---|---|---|---|
| 1 | `phongtro` | `tiennghiphong` | `tiennghiphong.ma_phong` | 1 – nhiều |
| 2 | `phongtro` | `hopdong` | `hopdong.ma_phong` | 1 – nhiều |
| 3 | `phongtro` | `sucobaotri` | `sucobaotri.ma_phong` | 1 – nhiều |
| 4 | `hopdong` | `thamgia` | `thamgia.so_hop_dong` | 1 – nhiều |
| 5 | `hopdong` | `hoadon` | `hoadon.so_hop_dong` | 1 – nhiều |
| 6 | `khachthue` | `thamgia` | `thamgia.ma_khach` | 1 – nhiều |
| 7 | `hoadon` | `sudung` | `sudung.ma_hoa_don` | 1 – nhiều |
| 8 | `dichvu` | `sudung` | `sudung.ma_dich_vu` | 1 – nhiều |
| 9 | `hoadon` | `phieuthuchi` | `phieuthuchi.ma_hoa_don` | 1 – nhiều (tùy chọn) |
| 10 | `dichvu` | `lichsugia` | `lichsugia.ma_dich_vu` | 1 – nhiều |

Trong đó có hai quan hệ **nhiều – nhiều** được tách bằng bảng trung gian:

- **hopdong – khachthue:** một hợp đồng có nhiều khách ở chung, một khách có thể tham gia nhiều hợp đồng. Bảng trung gian là `thamgia`.
- **hoadon – dichvu:** một hóa đơn dùng nhiều dịch vụ, một dịch vụ xuất hiện trong nhiều hóa đơn. Bảng trung gian là `sudung`.

Riêng quan hệ **hoadon – phieuthuchi** là tùy chọn: một hóa đơn có thể có nhiều phiếu thu (thu từng phần), còn phiếu thu chi nhập tay thì không gắn hóa đơn.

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

## 3.3. Quy tắc toàn vẹn và xóa dữ liệu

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

## 3.4. Chỉ mục

Để tăng tốc tra cứu, hệ thống tạo chỉ mục trên các cột được tra cứu nhiều:

| STT | Chỉ mục | Bảng và cột được đánh chỉ mục |
|---|---|---|
| 1 | `idx_hopdong_ma_phong` | `hopdong` (ma_phong) |
| 2 | `idx_hoadon_so_hop_dong` | `hoadon` (so_hop_dong) |
| 3 | `idx_hoadon_ky_thang` | `hoadon` (ky_thang) |
| 4 | `idx_thamgia_ma_khach` | `thamgia` (ma_khach) |
| 5 | `idx_sucobaotri_ma_phong` | `sucobaotri` (ma_phong) |
| 6 | `idx_sucobaotri_trang_thai` | `sucobaotri` (trang_thai) |
| 7 | `idx_sudung_ma_dich_vu` | `sudung` (ma_dich_vu) |
| 8 | `idx_lichsugia_ma_dich_vu` | `lichsugia` (ma_dich_vu) |
| 9 | `idx_phieuthuchi_hoa_don` | `phieuthuchi` (ma_hoa_don) |
| 10 | `idx_phieuthuchi_loai` | `phieuthuchi` (loai_phieu) |
| 11 | `idx_phieuthuchi_ngay` | `phieuthuchi` (ngay_giao_dich) |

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

**Bộ câu lệnh chạy được trên mọi cơ sở dữ liệu.** Các câu không gắn cứng dữ liệu mẫu: không cố định năm, không cố định mã phòng, không cố định kỳ tháng, mà tự lấy theo dữ liệu đang có trong bảng. Ví dụ câu C4 tự lấy kỳ tháng gần nhất trong bảng `hoadon` thay vì ghi cứng `2026-12`. Nhờ vậy có thể mở file ra chạy trực tiếp trên cơ sở dữ liệu đang vận hành mà vẫn ra kết quả.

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

Lưu ý: đây là nhóm **duy nhất làm thay đổi dữ liệu**, nên trong file `truy_van.sql` toàn bộ nhóm F đã được vô hiệu hóa bằng dấu `--` ở đầu dòng. Chỉ dùng nhóm này khi thử trên bộ dữ liệu mẫu; không bỏ dấu `--` nếu đang chạy trên cơ sở dữ liệu đang vận hành.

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

Ví dụ câu F8 — xóa hợp đồng phải xóa dữ liệu con trước theo đúng thứ tự (để minh họa, câu này đang được vô hiệu hóa trong file):

```sql
DELETE FROM phieuthuchi WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD-TEST');
DELETE FROM sudung      WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD-TEST');
DELETE FROM hoadon      WHERE so_hop_dong = 'HD-TEST';
DELETE FROM thamgia     WHERE so_hop_dong = 'HD-TEST';
DELETE FROM hopdong     WHERE so_hop_dong = 'HD-TEST';
```

Sáu nhóm còn lại (A, B, C, D, E, G) chỉ đọc dữ liệu và tạo view, nên chạy bao nhiêu lần cũng không làm hỏng dữ liệu.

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

Các báo cáo dưới đây là những số liệu **hiển thị thật trên trang web**. Mỗi báo cáo ghi rõ trang tương ứng, và câu truy vấn minh họa được ghi ngay dưới báo cáo đó.

| Trang trên website | Các báo cáo / số liệu hiển thị |
|---|---|
| Tổng quan | Tổng số phòng, phòng trống, tỉ lệ lấp đầy; hóa đơn chưa thu; doanh thu vận hành tháng này; phát sinh thu mới |
| Hóa đơn & Điện nước | Tổng hóa đơn, đã thu, còn nợ; thực thu trong kỳ; chỉ số điện nước tiêu thụ |
| Thu chi | Tổng thu, tổng chi, lợi nhuận; quỹ tiền cọc đang giữ |
| Báo cáo | Doanh thu & chi phí theo tháng; cơ cấu doanh thu; tỷ lệ lấp đầy & giá trung bình; đối soát điện nước; tổng thực thu vận hành |
| Bảo trì & Sự cố | Tổng chi phí bảo trì; sự cố theo trạng thái |
| Dịch vụ | Lịch sử thay đổi đơn giá |

Ngoài ra trang web có 3 chức năng **xuất bảng tính CSV**: xuất hóa đơn, xuất sổ thu chi, xuất danh sách khách thuê.

## 5.2. Chi tiết các báo cáo

### Báo cáo 1 — Tổng quan phòng và tỉ lệ lấp đầy

**Trang:** Tổng quan. **Mục đích:** nắm được có bao nhiêu phòng, bao nhiêu phòng đang cho thuê.

```sql
SELECT COUNT(*)                                                        AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')                 AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống')                     AS phong_trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì')                   AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / COUNT(*), 2)                                            AS ty_le_lap_day_pct
FROM phongtro;
```

### Báo cáo 2 — Hóa đơn chưa thu

**Trang:** Tổng quan. **Mục đích:** nhắc việc thu tiền.

```sql
SELECT p.ma_phong,
       p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_hoa_don_chua_thu,
       SUM(hd.tong_tien)    AS so_tien_can_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
WHERE hd.trang_thai_thu <> 'Đã thu'
GROUP BY p.ma_phong, p.ten_phong
ORDER BY so_tien_can_thu DESC;
```

### Báo cáo 3 — Doanh thu vận hành tháng này

**Trang:** Tổng quan. **Mục đích:** theo dõi doanh thu, đã thu và còn nợ của tháng.

```sql
SELECT ky_thang,
       COUNT(*)                                                       AS so_hoa_don,
       SUM(tong_tien)                                                 AS doanh_thu,
       SUM(CASE WHEN trang_thai_thu = 'Đã thu' THEN tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN trang_thai_thu <> 'Đã thu' THEN tong_tien ELSE 0 END) AS con_no
FROM hoadon
WHERE ky_thang = '2026-12'
GROUP BY ky_thang;
```

### Báo cáo 4 — Phát sinh thu mới trong tháng

**Trang:** Tổng quan. **Mục đích:** xem tháng này có thêm khoản thu nào ngoài hóa đơn.

```sql
SELECT ma_phieu, loai_phieu, so_tien, ngay_giao_dich
FROM phieuthuchi
WHERE loai_phieu IN ('Thu', 'Thu cọc')
  AND to_char(ngay_giao_dich, 'YYYY-MM') = '2026-12'
ORDER BY ngay_giao_dich;
```

### Báo cáo 5 — Công nợ từng phòng

**Trang:** Hóa đơn & Điện nước. **Mục đích:** đối chiếu tổng hóa đơn, đã thu và còn nợ của từng phòng.

```sql
SELECT p.ten_phong,
       SUM(hd.tong_tien)                                                  AS tong_hoa_don,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
GROUP BY p.ten_phong
ORDER BY con_no DESC;
```

### Báo cáo 6 — Thực thu trong kỳ

**Trang:** Hóa đơn & Điện nước. **Mục đích:** số tiền thực nhận được trong kỳ (đã trừ phần còn nợ).

```sql
SELECT ky_thang,
       SUM(tong_tien)                                                   AS tong_hoa_don,
       SUM(tong_tien) - SUM(CASE WHEN trang_thai_thu <> 'Đã thu'
                                 THEN tong_tien ELSE 0 END)             AS thuc_thu
FROM hoadon
WHERE ky_thang = '2026-12'
GROUP BY ky_thang;
```

### Báo cáo 7 — Chỉ số điện nước tiêu thụ theo kỳ

**Trang:** Hóa đơn & Điện nước. **Mục đích:** cộng chỉ số đã tiêu thụ của tất cả phòng.

```sql
SELECT ky_thang,
       SUM(dien_moi - dien_cu) AS dien_tieu_thu_kwh,
       SUM(nuoc_moi - nuoc_cu) AS nuoc_tieu_thu_m3
FROM hoadon
WHERE ky_thang = '2026-12'
GROUP BY ky_thang;
```

### Báo cáo 8 — Tổng thu, tổng chi, lợi nhuận

**Trang:** Thu chi. **Mục đích:** quản lý dòng tiền vận hành.

```sql
SELECT to_char(ngay_giao_dich, 'YYYY-MM')                                       AS thang,
       SUM(CASE WHEN loai_phieu IN ('Thu', 'Thu cọc') THEN so_tien ELSE 0 END)  AS tong_thu,
       SUM(CASE WHEN loai_phieu IN ('Chi', 'Hoàn cọc') THEN so_tien ELSE 0 END) AS tong_chi,
       SUM(CASE WHEN loai_phieu IN ('Thu', 'Thu cọc') THEN so_tien ELSE -so_tien END) AS lai_lo
FROM phieuthuchi
GROUP BY to_char(ngay_giao_dich, 'YYYY-MM')
ORDER BY thang DESC;
```

### Báo cáo 9 — Quỹ tiền cọc đang giữ

**Trang:** Thu chi. **Mục đích:** biết đang giữ bao nhiêu tiền cọc, đã hoàn lại bao nhiêu.

```sql
SELECT SUM(CASE WHEN loai_phieu = 'Thu cọc' THEN so_tien ELSE 0 END)  AS da_thu_coc,
       SUM(CASE WHEN loai_phieu = 'Hoàn cọc' THEN so_tien ELSE 0 END) AS da_hoan_coc,
       SUM(CASE WHEN loai_phieu = 'Thu cọc' THEN so_tien ELSE -so_tien END) AS quy_coc_dang_giu
FROM phieuthuchi;
```

### Báo cáo 10 — Doanh thu và chi phí theo tháng

**Trang:** Báo cáo. **Mục đích:** xu hướng doanh thu, chi phí của 6 tháng gần nhất.

```sql
SELECT to_char(ngay_giao_dich, 'YYYY-MM')                                       AS thang,
       SUM(CASE WHEN loai_phieu IN ('Thu', 'Thu cọc') THEN so_tien ELSE 0 END)  AS doanh_thu,
       SUM(CASE WHEN loai_phieu IN ('Chi', 'Hoàn cọc') THEN so_tien ELSE 0 END) AS chi_phi
FROM phieuthuchi
GROUP BY to_char(ngay_giao_dich, 'YYYY-MM')
ORDER BY thang DESC
LIMIT 6;
```

### Báo cáo 11 — Cơ cấu doanh thu theo hạng mục

**Trang:** Báo cáo. **Mục đích:** xem doanh thu đến từ tiền phòng hay từng loại dịch vụ.

```sql
SELECT 'Tiền phòng' AS hang_muc,
       COUNT(*)     AS so_lan,
       SUM(p.gia_thue) AS thanh_tien
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
UNION ALL
SELECT dv.ten_dich_vu,
       COUNT(*),
       SUM(sd.don_gia_chot)
FROM sudung sd
JOIN dichvu dv ON dv.ma_dich_vu = sd.ma_dich_vu
GROUP BY dv.ten_dich_vu
ORDER BY thanh_tien DESC;
```

### Báo cáo 12 — Tỷ lệ lấp đầy và giá thuê trung bình

**Trang:** Báo cáo. **Mục đích:** đánh giá hiệu quả kinh doanh và mức giá đang cho thuê.

```sql
SELECT COUNT(*)                                                          AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')                   AS dang_thue,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / COUNT(*), 2)                                              AS ty_le_lap_day_pct,
       ROUND(AVG(gia_thue), 0)                                           AS gia_thue_trung_binh
FROM phongtro;
```

### Báo cáo 13 — Đối soát điện nước

**Trang:** Báo cáo. **Mục đích:** so chỉ số các phòng với hóa đơn tổng để phát hiện hao hụt.

```sql
SELECT SUM(dien_moi - dien_cu) AS dien_cac_phong_kwh,
       SUM(nuoc_moi - nuoc_cu) AS nuoc_cac_phong_m3
FROM hoadon
WHERE ky_thang = '2026-12';
```

> Trang web so sánh hai con số này với chỉ số hóa đơn tổng nhà nước nhập tay. Hóa đơn tổng hiện lưu ở trình duyệt nên chưa có trong cơ sở dữ liệu.

### Báo cáo 14 — Tổng thực thu vận hành

**Trang:** Báo cáo. **Mục đích:** tổng tiền thực nhận, không tính tiền cọc.

```sql
SELECT SUM(CASE WHEN loai_phieu = 'Thu' THEN so_tien ELSE 0 END) AS tong_thuc_thu,
       SUM(CASE WHEN loai_phieu = 'Chi' THEN so_tien ELSE 0 END) AS tong_chi_phi
FROM phieuthuchi
WHERE to_char(ngay_giao_dich, 'YYYY-MM') = '2026-12';
```

### Báo cáo 15 — Chi phí bảo trì và sự cố theo trạng thái

**Trang:** Bảo trì & Sự cố. **Mục đích:** theo dõi tiến độ xử lý và chi phí.

```sql
SELECT trang_thai,
       COUNT(*)      AS so_phieu,
       SUM(chi_phi)  AS tong_chi_phi
FROM sucobaotri
GROUP BY trang_thai
ORDER BY tong_chi_phi DESC;
```

### Báo cáo 16 — Lịch sử thay đổi đơn giá

**Trang:** Dịch vụ. **Mục đích:** xem dịch vụ nào đã tăng hay giảm giá, từ ngày nào.

```sql
SELECT dv.ten_dich_vu,
       ls.gia_cu,
       ls.gia_moi,
       ls.ngay_ap_dung
FROM lichsugia ls
JOIN dichvu dv ON dv.ma_dich_vu = ls.ma_dich_vu
ORDER BY ls.ngay_ap_dung DESC;
```

## 5.3. Các view báo cáo

Ứng dụng web lấy dữ liệu qua API của Supabase chứ không chạy trực tiếp các câu lệnh SQL. Vì vậy hai view dưới đây là **định nghĩa báo cáo viết sẵn bằng SQL**, dùng khi truy vấn trực tiếp trên cơ sở dữ liệu:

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
- **Khả năng báo cáo linh hoạt** nhờ 47 câu truy vấn chia 7 nhóm và 16 báo cáo tổng hợp từ chính dữ liệu này.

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

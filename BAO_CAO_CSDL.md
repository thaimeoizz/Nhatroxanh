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

**Chương 3. Mô hình thực thể – liên kết (ER)**

3.1. Tổng quan mô hình
3.2. Sơ đồ ER
3.3. Mô tả các thực thể
3.4. Mô tả các mối liên kết
3.5. Các ràng buộc
3.6. Chuyển từ mô hình ER sang mô hình quan hệ

**Chương 4. Thiết kế cơ sở dữ liệu**

4.1. Danh sách 11 bảng trong cơ sở dữ liệu
4.2. Mô tả chi tiết 11 bảng
4.3. Quy tắc toàn vẹn và xóa dữ liệu
4.4. Chỉ mục

**Chương 5. Các câu lệnh SQL**

5.1. Cách tổ chức bộ câu lệnh
5.2. Nhóm A — Truy vấn cơ bản
5.3. Nhóm B — Truy vấn kết hợp
5.4. Nhóm C — Truy vấn thống kê
5.5. Nhóm D — Truy vấn lồng
5.6. Nhóm E — Truy vấn nâng cao
5.7. Nhóm F — Thay đổi dữ liệu
5.8. Nhóm G — Kiểm tra toàn vẹn và view

**Chương 6. Report khả dĩ trên cơ sở dữ liệu**

6.1. Tổng quan
6.2. Chi tiết các báo cáo
6.3. Các view báo cáo

**Chương 7. Kết luận và hướng phát triển**

7.1. Kết luận
7.2. Hướng phát triển

**Phân công và đóng góp của các thành viên**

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

# CHƯƠNG 3. MÔ HÌNH THỰC THỂ – LIÊN KẾT (ER)

## 3.1. Tổng quan mô hình

Trước khi tạo bảng, hệ thống được mô hình hóa bằng **mô hình thực thể – liên kết** (Entity – Relationship, viết tắt là ER). Mô hình ER mô tả bài toán ở mức khái niệm: có những **đối tượng** nào cần lưu trữ, mỗi đối tượng có những **thông tin** gì, và chúng **liên hệ** với nhau ra sao. Mô hình này chưa phụ thuộc vào phần mềm quản trị cơ sở dữ liệu nào.

Mô hình ER của hệ thống Nhà Trọ Xanh gồm:

- **8 thực thể:** PhongTro, KhachThue, HopDong, HoaDon, DichVu, PhieuThuChi, SuCoBaoTri, LichSuGia.
- **7 mối liên kết:** Thuê, Tham gia, Gặp sự cố, Lập, Sử dụng, Ghi sổ, Điều chỉnh.
- **2 thuộc tính đặc biệt:** một thuộc tính đa trị (`tien_nghi`) và một thuộc tính dẫn xuất (`thoi_han_con_lai`).

## 3.2. Sơ đồ ER

![](hinh/so_do_ER.jpg)

**Hình 3.1.** Sơ đồ thực thể – liên kết của hệ thống quản lý nhà trọ Nhà Trọ Xanh.

Quy ước ký hiệu dùng trong hình:

| Ký hiệu | Ý nghĩa |
|---|---|
| Hình chữ nhật | Thực thể |
| Hình oval nối với thực thể | Thuộc tính của thực thể |
| Thuộc tính được gạch chân | Thuộc tính khóa, dùng để phân biệt các bản ghi |
| Oval nét kép | Thuộc tính đa trị (một đối tượng có nhiều giá trị) |
| Hình thoi | Mối liên kết giữa các thực thể |
| Chữ 1, N, M trên đường nối | Bản số của mối liên kết |

## 3.3. Mô tả các thực thể

Mỗi thực thể được mô tả bằng một bảng thuộc tính. Cột **Loại** cho biết thuộc tính đó là khóa, thuộc tính thường, thuộc tính đa trị hay thuộc tính dẫn xuất.

### 3.3.1. Thực thể PhongTro — Phòng trọ

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_phong` | varchar(10) | Khóa chính | Mã phòng, ví dụ P101 |
| `ten_phong` | varchar(50) | Duy nhất | Tên phòng |
| `gia_thue` | integer | | Giá thuê hằng tháng |
| `tang` | integer | | Tầng của phòng |
| `dien_tich` | float | | Diện tích phòng (m²) |
| `trang_thai` | varchar(30) | | Trống / Đang thuê / Bảo trì |
| `tien_nghi` | varchar | **Đa trị** | Tiện nghi của phòng: máy lạnh, wifi… |

### 3.3.2. Thực thể KhachThue — Khách thuê

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_khach` | varchar(10) | Khóa chính | Mã khách thuê |
| `ho_ten` | varchar(50) | | Họ và tên |
| `so_dien_thoai` | varchar(15) | | Số điện thoại liên hệ |
| `cccd` | varchar(12) | Duy nhất | Số căn cước công dân |
| `que_quan` | varchar(100) | | Quê quán |
| `bien_so_xe` | varchar(20) | | Biển số xe |

### 3.3.3. Thực thể HopDong — Hợp đồng thuê phòng

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `so_hop_dong` | varchar(20) | Khóa chính | Số hợp đồng |
| `ngay_bat_dau` | Date | | Ngày bắt đầu thuê |
| `ngay_ket_thuc` | Date | | Ngày kết thúc hợp đồng |
| `tien_coc` | integer | | Tiền đặt cọc |
| `thoi_han_con_lai` | int | **Dẫn xuất** | Số ngày còn lại, tính từ ngày kết thúc |

### 3.3.4. Thực thể SuCoBaoTri — Sự cố bảo trì

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_su_co` | varchar(10) | Khóa chính | Mã sự cố |
| `tieu_de` | varchar(100) | | Nội dung sự cố |
| `chi_phi` | integer | | Chi phí sửa chữa |
| `ben_chiu_chi_phi` | varchar(20) | | Chủ trọ / Khách thuê |
| `trang_thai` | varchar(30) | | Mới báo / Đang xử lý / Hoàn tất |

### 3.3.5. Thực thể HoaDon — Hóa đơn

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_hoa_don` | varchar(20) | Khóa chính | Mã hóa đơn |
| `ky_thang` | varchar(7) | | Kỳ tháng, định dạng YYYY-MM |
| `dien_cu` | integer | | Chỉ số điện cũ |
| `dien_moi` | integer | | Chỉ số điện mới |
| `nuoc_cu` | integer | | Chỉ số nước cũ |
| `nuoc_moi` | integer | | Chỉ số nước mới |
| `tong_tien` | integer | | Thành tiền |
| `trang_thai_thu` | varchar(20) | | Chưa thu / Thu 1 phần / Quá hạn / Đã thu |

### 3.3.6. Thực thể DichVu — Dịch vụ

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_dich_vu` | varchar(10) | Khóa chính | Mã dịch vụ |
| `ten_dich_vu` | varchar(50) | | Tên dịch vụ |
| `don_gia` | integer | | Đơn giá hiện hành |
| `cach_tinh` | varchar(30) | | Công tơ / Đầu người / Theo phòng |

### 3.3.7. Thực thể PhieuThuChi — Phiếu thu chi

| Thu thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_phieu` | varchar(15) | Khóa chính | Mã phiếu |
| `loai_phieu` | varchar(20) | | Thu / Chi / Thu cọc / Hoàn cọc |
| `so_tien` | integer | | Số tiền giao dịch |
| `ngay_giao_dich` | Date | | Ngày giao dịch |

Thực thể này **không có thuộc tính mã hóa đơn**. Việc gắn phiếu với hóa đơn nào được thể hiện thông qua mối liên kết **Ghi sổ**, nên khi chuyển sang bảng quan hệ mới xuất hiện cột khóa ngoại `ma_hoa_don`.

### 3.3.8. Thực thể LichSuGia — Lịch sử giá dịch vụ

| Thuộc tính | Kiểu | Loại | Ý nghĩa |
|---|---|---|---|
| `ma_lich_su` | varchar(10) | Khóa chính | Mã bản ghi lịch sử |
| `gia_cu` | integer | | Giá trước khi thay đổi |
| `gia_moi` | integer | | Giá sau khi thay đổi |
| `ngay_ap_dung` | Date | | Ngày áp dụng giá mới |

Tương tự PhieuThuChi, thực thể này **không có thuộc tính mã dịch vụ**; quan hệ với DichVu thể hiện qua mối liên kết **Điều chỉnh**.

**Về hai thuộc tính đặc biệt:**

- `tien_nghi` là **thuộc tính đa trị**: một phòng có thể có nhiều tiện nghi cùng lúc. Thuộc tính kiểu này không lưu chung một ô được, nên khi chuyển sang mô hình quan hệ phải tách thành bảng riêng.
- `thoi_han_con_lai` là **thuộc tính dẫn xuất**: giá trị của nó tính ra được từ `ngay_ket_thuc` và ngày hiện tại, nên không cần lưu thành cột trong cơ sở dữ liệu. Khi cần thì tính bằng câu lệnh SQL. Câu E7 trong file `truy_van.sql` minh họa cách tính thuộc tính này.

## 3.4. Mô tả các mối liên kết

Mỗi mối liên kết được mô tả bằng hai thực thể tham gia, bản số và ý nghĩa nghiệp vụ.

| STT | Mối liên kết | Thực thể tham gia | Bản số | Ý nghĩa |
|---|---|---|---|---|
| 1 | Thuê | PhongTro và HopDong | 1 – N | Một phòng có nhiều hợp đồng theo thời gian; mỗi hợp đồng thuộc đúng một phòng |
| 2 | Tham gia | HopDong và KhachThue | N – M | Một hợp đồng có nhiều khách ở chung; một khách có thể tham gia nhiều hợp đồng |
| 3 | Gặp sự cố | PhongTro và SuCoBaoTri | 1 – N | Một phòng phát sinh nhiều sự cố; mỗi sự cố thuộc một phòng |
| 4 | Lập | HopDong và HoaDon | 1 – N | Một hợp đồng có nhiều hóa đơn theo từng kỳ tháng; mỗi hóa đơn thuộc một hợp đồng |
| 5 | Sử dụng | HoaDon và DichVu | N – M | Một hóa đơn dùng nhiều dịch vụ; một dịch vụ có mặt trong nhiều hóa đơn |
| 6 | Ghi sổ | HoaDon và PhieuThuChi | 1 – N (tùy chọn) | Một hóa đơn có thể được thu làm nhiều lần; phiếu thu chi nhập tay thì không gắn hóa đơn nào |
| 7 | Điều chỉnh | DichVu và LichSuGia | 1 – N | Một dịch vụ có nhiều lần thay đổi giá; mỗi bản ghi lịch sử thuộc một dịch vụ |

**Hai mối liên kết có thuộc tính riêng:**

- **Tham gia** có thuộc tính `vai_tro` (Khách chính hoặc Người ở cùng). Thuộc tính này không thuộc về hợp đồng cũng không thuộc về khách thuê, mà thuộc về chính việc khách đó tham gia hợp đồng đó.
- **Sử dụng** có thuộc tính `don_gia_chot` (đơn giá tại thời điểm lập hóa đơn). Cùng một dịch vụ nhưng mỗi hóa đơn có thể chốt một giá khác nhau.

**Về bản số của mối liên kết Ghi sổ:** quan hệ này là **1 – N** chứ không phải 1 – 1, và cả hai phía đều tham gia **không bắt buộc**. Lý do: hệ thống cho phép thu tiền một hóa đơn làm nhiều lần (thu từng phần), đồng thời có những phiếu không gắn hóa đơn nào như thu tiền cọc, hoàn cọc hay phiếu chi. Điều này đã được thể hiện đúng trong file `schema.sql`, nơi cột `phieuthuchi.ma_hoa_don` cho phép để trống và không đặt ràng buộc duy nhất.

## 3.5. Các ràng buộc

Ràng buộc là những quy tắc bắt buộc dữ liệu phải tuân theo, được chia làm bốn loại.

**a) Ràng buộc khóa chính** — mỗi thực thể đều có một thuộc tính định danh, không được để trống và không được trùng:

| Thực thể | Khóa chính |
|---|---|
| PhongTro | `ma_phong` |
| KhachThue | `ma_khach` |
| HopDong | `so_hop_dong` |
| SuCoBaoTri | `ma_su_co` |
| HoaDon | `ma_hoa_don` |
| DichVu | `ma_dich_vu` |
| PhieuThuChi | `ma_phieu` |
| LichSuGia | `ma_lich_su` |

**b) Ràng buộc duy nhất** — giá trị không được trùng nhau:

| Thực thể | Thuộc tính | Ý nghĩa |
|---|---|---|
| PhongTro | `ten_phong` | Không đặt trùng tên phòng |
| KhachThue | `cccd` | Mỗi số căn cước chỉ thuộc một người |
| DichVu | `ten_dich_vu` | Không có hai dịch vụ trùng tên |
| HoaDon | `ky_thang` trong phạm vi một `so_hop_dong` | Mỗi hợp đồng chỉ có một hóa đơn mỗi tháng |

**c) Ràng buộc miền giá trị** — giới hạn giá trị được phép nhập:

| Thực thể | Ràng buộc |
|---|---|
| PhongTro | `gia_thue` ≥ 0; `tang` ≥ 1; `dien_tich` > 0; `trang_thai` nhận một trong ba giá trị Trống, Đang thuê, Bảo trì |
| KhachThue | `cccd` đúng 12 ký tự |
| HopDong | `tien_coc` ≥ 0; `ngay_ket_thuc` phải sau `ngay_bat_dau` |
| SuCoBaoTri | `chi_phi` ≥ 0; `ben_chiu_chi_phi` là Chủ trọ hoặc Khách thuê; `trang_thai` là Mới báo, Đang xử lý hoặc Hoàn tất |
| HoaDon | Các chỉ số điện nước và `tong_tien` đều ≥ 0; `trang_thai_thu` là Chưa thu, Thu 1 phần, Quá hạn hoặc Đã thu |
| DichVu | `don_gia` ≥ 0; `cach_tinh` là Công tơ, Đầu người hoặc Theo phòng |
| PhieuThuChi | `so_tien` > 0; `loai_phieu` là Thu, Chi, Thu cọc hoặc Hoàn cọc |

**d) Ràng buộc toàn vẹn tham chiếu** — dữ liệu ở bảng con phải trỏ tới bản ghi có thật ở bảng cha. Mười ràng buộc này được liệt kê đầy đủ ở mục 3.6, và quy tắc xóa tương ứng trình bày ở mục 4.3.

## 3.6. Chuyển từ mô hình ER sang mô hình quan hệ

Từ sơ đồ 8 thực thể ở trên, sau khi chuyển đổi thu được **11 bảng**. Ba bảng phát sinh thêm đến từ hai quy tắc sau.

**Quy tắc 1 — Thuộc tính đa trị tách thành bảng riêng.** `tien_nghi` là thuộc tính đa trị của PhongTro nên không thể nằm chung một ô. Tách thành bảng `tiennghiphong` gồm mã phòng và tên tiện nghi, khóa chính là cặp ghép của hai cột này. Một phòng có bao nhiêu tiện nghi thì có bấy nhiêu dòng.

**Quy tắc 2 — Quan hệ nhiều – nhiều tách thành bảng trung gian.**

| Quan hệ | Bảng trung gian | Khóa chính ghép |
|---|---|---|
| Tham gia (HopDong – KhachThue) | `thamgia` | `so_hop_dong` + `ma_khach`, kèm cột `vai_tro` |
| Sử dụng (HoaDon – DichVu) | `sudung` | `ma_hoa_don` + `ma_dich_vu`, kèm cột `don_gia_chot` |

**Quy tắc 3 — Quan hệ một – nhiều chuyển thành khóa ngoại.** Đặt khóa chính của phía "một" làm cột khóa ngoại ở phía "nhiều":

| Mối liên kết | Khóa ngoại được sinh ra |
|---|---|
| Thuê | `hopdong.ma_phong` |
| Gặp sự cố | `sucobaotri.ma_phong` |
| Lập | `hoadon.so_hop_dong` |
| Ghi sổ | `phieuthuchi.ma_hoa_don` (cho phép để trống) |
| Điều chỉnh | `lichsugia.ma_dich_vu` |

**Quy tắc 4 — Thuộc tính dẫn xuất không tạo thành cột.** `thoi_han_con_lai` tính ra được từ `ngay_ket_thuc` nên không lưu trong bảng `hopdong`; khi cần thì tính bằng câu lệnh.

Bảng tổng hợp kết quả chuyển đổi:

| Thành phần trong mô hình ER | Chuyển thành |
|---|---|
| 8 thực thể | 8 bảng: `phongtro`, `khachthue`, `hopdong`, `sucobaotri`, `hoadon`, `dichvu`, `phieuthuchi`, `lichsugia` |
| Thuộc tính đa trị `tien_nghi` | 1 bảng: `tiennghiphong` |
| Quan hệ Tham gia (N – M) | 1 bảng: `thamgia` |
| Quan hệ Sử dụng (N – M) | 1 bảng: `sudung` |
| **Tổng cộng** | **11 bảng** |

---

# CHƯƠNG 4. THIẾT KẾ CƠ SỞ DỮ LIỆU

## 4.1. Danh sách 11 bảng trong cơ sở dữ liệu

Mười một bảng của hệ thống được chia thành **5 nhóm nghiệp vụ**:

| Nhóm | Các bảng | Ý nghĩa |
|---|---|---|
| Phòng trọ | `phongtro`, `tiennghiphong` | Thông tin từng phòng và các tiện nghi đi kèm |
| Khách thuê | `khachthue` | Hồ sơ người thuê |
| Thuê phòng | `hopdong`, `thamgia` | Hợp đồng thuê phòng và danh sách khách trong hợp đồng |
| Dịch vụ | `dichvu`, `sudung`, `lichsugia` | Bảng giá dịch vụ, dịch vụ đã dùng trong từng hóa đơn, lịch sử đổi giá |
| Tài chính – vận hành | `hoadon`, `phieuthuchi`, `sucobaotri` | Hóa đơn hằng tháng, phiếu thu chi, sự cố bảo trì |

Bảng dưới đây liệt kê đầy đủ 11 bảng kèm khóa chính và số cột:

| STT | Bảng | Khóa chính | Số cột | Vai trò |
|---|---|---|---|---|
| 1 | `phongtro` | `ma_phong` | 6 | Danh sách phòng trọ |
| 2 | `tiennghiphong` | `ma_phong` + `tien_nghi` | 2 | Tiện nghi của từng phòng |
| 3 | `khachthue` | `ma_khach` | 6 | Hồ sơ khách thuê |
| 4 | `hopdong` | `so_hop_dong` | 5 | Hợp đồng thuê phòng |
| 5 | `thamgia` | `so_hop_dong` + `ma_khach` | 3 | Khách nào ở trong hợp đồng nào |
| 6 | `sucobaotri` | `ma_su_co` | 6 | Sự cố và chi phí bảo trì |
| 7 | `hoadon` | `ma_hoa_don` | 9 | Hóa đơn tiền phòng, điện nước |
| 8 | `dichvu` | `ma_dich_vu` | 4 | Bảng giá dịch vụ |
| 9 | `sudung` | `ma_hoa_don` + `ma_dich_vu` | 3 | Dịch vụ đã dùng trong hóa đơn |
| 10 | `lichsugia` | `ma_lich_su` | 5 | Lịch sử thay đổi đơn giá |
| 11 | `phieuthuchi` | `ma_phieu` | 5 | Sổ thu chi |

Tổng cộng **54 cột**. Cách các bảng nối với nhau bằng khóa ngoại đã trình bày ở mục 3.4 và mục 3.6.

## 4.2. Mô tả chi tiết 11 bảng

### 4.2.1. Bảng `phongtro` — Phòng trọ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phong` | VARCHAR(10) | khóa chính | Mã phòng (P101, P102...) |
| `ten_phong` | VARCHAR(50) | NOT NULL, duy nhất | Tên phòng |
| `gia_thue` | INT | NOT NULL, ≥ 0 | Giá thuê (VNĐ) |
| `tang` | INT | NOT NULL, ≥ 1 | Số tầng |
| `dien_tich` | FLOAT | NOT NULL, > 0 | Diện tích (m²) |
| `trang_thai` | VARCHAR(30) | NOT NULL, mặc định `Trống` | Trống / Đang thuê / Bảo trì |

### 4.2.2. Bảng `tiennghiphong` — Tiện nghi của phòng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phong` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã phòng |
| `tien_nghi` | VARCHAR(100) | khóa chính (1 phần) | Tên tiện nghi (Máy lạnh, Wifi...) |

Bảng này tách thuộc tính **đa trị** `tien_nghi` ra khỏi bảng phòng, đảm bảo dữ liệu chuẩn, một phòng có thể có nhiều tiện nghi.

### 4.2.3. Bảng `khachthue` — Khách thuê

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_khach` | VARCHAR(10) | khóa chính | Mã khách thuê |
| `ho_ten` | VARCHAR(50) | NOT NULL | Họ tên |
| `so_dien_thoai` | VARCHAR(15) | có thể trống | Số điện thoại |
| `cccd` | VARCHAR(12) | duy nhất | Số CCCD |
| `que_quan` | VARCHAR(100) | có thể trống | Quê quán |
| `bien_so_xe` | VARCHAR(20) | ≤ 20 ký tự | Biển số xe |

### 4.2.4. Bảng `hopdong` — Hợp đồng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `so_hop_dong` | VARCHAR(20) | khóa chính | Số hợp đồng |
| `ma_phong` | VARCHAR(10) | NOT NULL, khóa ngoại | Phòng thuê |
| `ngay_bat_dau` | DATE | NOT NULL | Ngày bắt đầu |
| `ngay_ket_thuc` | DATE | NOT NULL, lớn hơn ngày bắt đầu | Ngày kết thúc |
| `tien_coc` | INT | NOT NULL, ≥ 0 | Tiền cọc |

### 4.2.5. Bảng `thamgia` — Khách tham gia hợp đồng

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `so_hop_dong` | VARCHAR(20) | khóa chính (1 phần), khóa ngoại | Số hợp đồng |
| `ma_khach` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã khách thuê |
| `vai_tro` | VARCHAR(20) | NOT NULL | Khách chính / Người ở cùng |

Bảng trung gian xử lý quan hệ **nhiều – nhiều** giữa hợp đồng và khách thuê.

### 4.2.6. Bảng `sucobaotri` — Sự cố bảo trì

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_su_co` | VARCHAR(10) | khóa chính | Mã sự cố |
| `ma_phong` | VARCHAR(10) | NOT NULL, khóa ngoại | Phòng xảy ra sự cố |
| `tieu_de` | VARCHAR(100) | NOT NULL | Tiêu đề sự cố |
| `chi_phi` | INT | NOT NULL, ≥ 0 | Chi phí sửa chữa |
| `ben_chiu_chi_phi` | VARCHAR(20) | NOT NULL | Chủ trọ / Khách thuê |
| `trang_thai` | VARCHAR(30) | NOT NULL, mặc định `Mới báo` | Mới báo / Đang xử lý / Hoàn tất |

### 4.2.7. Bảng `hoadon` — Hóa đơn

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

### 4.2.8. Bảng `dichvu` — Dịch vụ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_dich_vu` | VARCHAR(10) | khóa chính | Mã dịch vụ |
| `ten_dich_vu` | VARCHAR(50) | NOT NULL, duy nhất | Tên dịch vụ |
| `don_gia` | INT | NOT NULL, ≥ 0 | Đơn giá |
| `cach_tinh` | VARCHAR(30) | NOT NULL | Công tơ / Đầu người / Theo phòng |

### 4.2.9. Bảng `sudung` — Dịch vụ đã sử dụng trong hóa đơn

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_hoa_don` | VARCHAR(20) | khóa chính (1 phần), khóa ngoại | Mã hóa đơn |
| `ma_dich_vu` | VARCHAR(10) | khóa chính (1 phần), khóa ngoại | Mã dịch vụ |
| `don_gia_chot` | INT | NOT NULL, ≥ 0 | Đơn giá tại thời điểm lập hóa đơn |

Bảng trung gian xử lý quan hệ **nhiều – nhiều** giữa hóa đơn và dịch vụ. Việc lưu `don_gia_chot` giúp hóa đơn cũ giữ nguyên giá ngay cả khi giá dịch vụ thay đổi.

### 4.2.10. Bảng `lichsugia` — Lịch sử giá dịch vụ

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_lich_su` | VARCHAR(10) | khóa chính | Mã bản ghi |
| `ma_dich_vu` | VARCHAR(10) | NOT NULL, khóa ngoại | Mã dịch vụ |
| `gia_cu` | INT | NOT NULL, ≥ 0 | Giá trước thay đổi |
| `gia_moi` | INT | NOT NULL, ≥ 0 | Giá sau thay đổi |
| `ngay_ap_dung` | DATE | NOT NULL | Ngày áp dụng giá mới |

### 4.2.11. Bảng `phieuthuchi` — Phiếu thu chi

| Cột | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `ma_phieu` | VARCHAR(15) | khóa chính | Mã phiếu |
| `ma_hoa_don` | VARCHAR(20) | khóa ngoại, có thể trống | Hóa đơn được thanh toán |
| `loai_phieu` | VARCHAR(20) | NOT NULL | Thu / Chi / Thu cọc / Hoàn cọc |
| `so_tien` | INT | NOT NULL, > 0 | Số tiền |
| `ngay_giao_dich` | DATE | NOT NULL | Ngày giao dịch |

`ma_hoa_don` để trống với các phiếu thu/chi tay (tiền cọc, chi bảo trì). Một hóa đơn có thể được thu nhiều lần (thu từng phần), mỗi đợt thu là một phiếu riêng biệt.

## 4.3. Quy tắc toàn vẹn và xóa dữ liệu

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

## 4.4. Chỉ mục

Cơ sở dữ liệu của hệ thống **không khai báo thêm chỉ mục riêng**. Với quy mô một khu nhà trọ, số bản ghi trong mỗi bảng không lớn nên các câu lệnh tra cứu đã chạy đủ nhanh.

Tuy nhiên PostgreSQL vẫn **tự động tạo chỉ mục** cho những cột có ràng buộc khóa chính hoặc ràng buộc duy nhất, cụ thể:

| Bảng | Cột được PostgreSQL tự đánh chỉ mục |
|---|---|
| `phongtro` | `ma_phong` (khóa chính), `ten_phong` (duy nhất) |
| `tiennghiphong` | cặp `ma_phong` và `tien_nghi` (khóa chính ghép) |
| `khachthue` | `ma_khach` (khóa chính), `cccd` (duy nhất) |
| `hopdong` | `so_hop_dong` (khóa chính) |
| `thamgia` | cặp `so_hop_dong` và `ma_khach` (khóa chính ghép) |
| `sucobaotri` | `ma_su_co` (khóa chính) |
| `hoadon` | `ma_hoa_don` (khóa chính), cặp `so_hop_dong` và `ky_thang` (duy nhất) |
| `dichvu` | `ma_dich_vu` (khóa chính), `ten_dich_vu` (duy nhất) |
| `sudung` | cặp `ma_hoa_don` và `ma_dich_vu` (khóa chính ghép) |
| `lichsugia` | `ma_lich_su` (khóa chính) |
| `phieuthuchi` | `ma_phieu` (khóa chính) |

Nhờ vậy những thao tác tra cứu thường dùng nhất như tìm phòng theo mã, tìm khách theo số căn cước, tìm hợp đồng theo số hợp đồng đều đã được tăng tốc sẵn mà không cần khai báo gì thêm.

---

# CHƯƠNG 5. CÁC CÂU LỆNH SQL

## 5.1. Cách tổ chức bộ câu lệnh

Toàn bộ câu lệnh được ghi trong file `truy_van.sql`, chia thành 7 nhóm theo mức độ phức tạp và mục đích sử dụng:

| Nhóm | Nội dung | Số câu |
|---|---|---|
| A | Truy vấn cơ bản: `SELECT`, `WHERE`, `ORDER BY`, `LIKE`, `GROUP BY` | 5 |
| B | Truy vấn kết hợp: `JOIN`, `LEFT JOIN`, `string_agg` | 6 |
| C | Truy vấn thống kê: `GROUP BY`, `SUM`, `COUNT`, `AVG`, `FILTER` | 8 |
| D | Truy vấn lồng: subquery, `NOT IN` | 4 |
| E | Truy vấn nâng cao: hàm cửa sổ `RANK`, `LAG`, `CASE` | 6 |
| F | Thay đổi dữ liệu: `INSERT`, `UPDATE` (đã vô hiệu hóa) | 4 |
| G | Kiểm tra toàn vẹn, tạo `VIEW` | 6 |

Tổng cộng **39 câu lệnh**.

**Mỗi câu gắn với một màn hình của ứng dụng.** Trong file `truy_van.sql`, câu nào phục vụ màn hình nào đều được ghi rõ ngay trên dòng chú thích, ví dụ `[Web] Trang Phòng trọ`. Nhờ vậy có thể chạy một câu lệnh rồi mở màn hình tương ứng để đối chiếu số liệu.

**Bộ câu lệnh viết theo dữ liệu thật đang có.** Không câu nào gắn cứng năm, mã phòng hay kỳ tháng; các giá trị này được lấy ra từ chính các bảng. Ví dụ câu C7 tự lấy kỳ tháng gần nhất trong bảng `hoadon` thay vì ghi cứng một tháng cụ thể.

## 5.2. Nhóm A — Truy vấn cơ bản

Nhóm này trả lời các câu hỏi đơn giản nhất: lấy dữ liệu, lọc theo điều kiện, sắp xếp.

| Câu | Câu hỏi | Màn hình trên web |
|---|---|---|
| A1 | Danh sách toàn bộ phòng, xếp theo giá thuê tăng dần | Phòng trọ |
| A2 | Các phòng đang trống, sắp theo giá thuê | Phòng trọ |
| A3 | Tìm khách thuê theo tên hoặc số điện thoại | Khách thuê |
| A4 | Danh sách hợp đồng kèm thời hạn và tiền cọc | Hợp đồng |
| A5 | Đếm số phòng theo từng trạng thái | Tổng quan |

Ví dụ câu A2:

```sql
SELECT ma_phong, ten_phong, gia_thue, tang, dien_tich
FROM phongtro
WHERE trang_thai = 'Trống'
ORDER BY gia_thue;
```

## 5.3. Nhóm B — Truy vấn kết hợp

Nhóm này **ghép nhiều bảng** lại để lấy thông tin liên quan, đúng như cách giao diện web hiển thị.

| Câu | Câu hỏi | Màn hình trên web |
|---|---|---|
| B1 | Phòng kèm tiện nghi, gộp thành một chuỗi | Phòng trọ |
| B2 | Hợp đồng kèm tên phòng và giá thuê | Hợp đồng |
| B3 | Khách thuê và hợp đồng họ đang tham gia | Khách thuê |
| B4 | Hóa đơn kèm tên phòng và khách chính | Hóa đơn & Điện nước |
| B5 | Chi tiết các dịch vụ đã dùng trong từng hóa đơn | Hóa đơn & Điện nước |
| B6 | Sự cố bảo trì kèm tên phòng | Bảo trì & Sự cố |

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

## 5.4. Nhóm C — Truy vấn thống kê

Nhóm này dùng `GROUP BY` để tổng hợp số liệu theo nhóm. Đây chính là nhóm tạo ra các con số hiển thị trên các màn hình Tổng quan, Thu chi và Báo cáo.

| Câu | Câu hỏi | Màn hình trên web |
|---|---|---|
| C1 | Tỉ lệ lấp đầy phòng | Tổng quan, Báo cáo |
| C2 | Số phòng theo trạng thái và giá thuê trung bình | Báo cáo |
| C3 | Doanh thu, số đã thu và số còn nợ theo từng kỳ tháng | Hóa đơn & Điện nước |
| C4 | Doanh thu theo từng phòng | Báo cáo |
| C5 | Tổng thu và tổng chi theo loại phiếu | Thu chi |
| C6 | Quỹ tiền cọc đang giữ và số đã hoàn | Thu chi |
| C7 | Điện nước đã tiêu thụ trong kỳ gần nhất | Hóa đơn & Điện nước, Báo cáo |
| C8 | Sự cố theo trạng thái và tổng chi phí bảo trì | Bảo trì & Sự cố |

Ví dụ câu C1 — chính là tỉ lệ lấp đầy hiển thị trên trang Tổng quan:

```sql
SELECT COUNT(*)                                                AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')         AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống')             AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì')           AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2)                          AS ty_le_lap_day_pct
FROM phongtro;
```

## 5.5. Nhóm D — Truy vấn lồng

Nhóm này lồng một truy vấn bên trong truy vấn khác để xử lý các điều kiện phức tạp.

| Câu | Câu hỏi | Màn hình trên web |
|---|---|---|
| D1 | Các phòng chưa từng phát sinh hóa đơn | Phòng trọ |
| D2 | Khách thuê chưa từng tham gia hợp đồng nào | Khách thuê |
| D3 | Hóa đơn có tổng tiền cao hơn mức trung bình | Hóa đơn & Điện nước |
| D4 | Các phòng còn nợ cần thu tiền | Tổng quan |

Ví dụ câu D4 — danh sách công nợ hiển thị ở trang Tổng quan:

```sql
SELECT p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_hoa_don_chua_thu,
       SUM(hd.tong_tien)    AS so_tien_can_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
WHERE hd.trang_thai_thu <> 'Đã thu'
GROUP BY p.ten_phong
ORDER BY so_tien_can_thu DESC;
```

## 5.6. Nhóm E — Truy vấn nâng cao

Nhóm này dùng hàm cửa sổ và biểu thức `CASE`.

| Câu | Câu hỏi | Màn hình trên web |
|---|---|---|
| E1 | Xếp hạng các phòng theo doanh thu (`RANK`) | Báo cáo |
| E2 | Doanh thu từng tháng và tổng lũy kế | Báo cáo |
| E3 | So sánh doanh thu tháng sau với tháng trước (`LAG`) | Báo cáo |
| E4 | Cơ cấu doanh thu theo nguồn: tiền điện và tiền nước | Báo cáo |
| E5 | Hợp đồng kèm số ngày còn lại và tình trạng | Hợp đồng |
| E6 | Lịch sử thay đổi đơn giá của từng dịch vụ | Dịch vụ |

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

Câu E5 cũng chính là cách tính thuộc tính dẫn xuất `thoi_han_con_lai` đã nêu ở mục 3.3:

```sql
SELECT h.so_hop_dong, p.ten_phong, h.ngay_ket_thuc,
       (h.ngay_ket_thuc - CURRENT_DATE) AS so_ngay_con_lai,
       CASE
           WHEN h.ngay_ket_thuc < CURRENT_DATE       THEN 'Đã hết hạn'
           WHEN h.ngay_ket_thuc - CURRENT_DATE <= 30 THEN 'Sắp hết hạn'
           ELSE 'Còn hiệu lực'
       END AS tinh_trang
FROM hopdong h
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY h.ngay_ket_thuc;
```

## 5.7. Nhóm F — Thay đổi dữ liệu

Nhóm này thực hiện các thao tác thêm và cập nhật dữ liệu, tương ứng với các nút chức năng trên giao diện.

Lưu ý: đây là nhóm **duy nhất làm thay đổi dữ liệu**, nên trong file `truy_van.sql` toàn bộ nhóm F đã được vô hiệu hóa bằng dấu `--` ở đầu dòng. Không bỏ dấu `--` khi đang chạy trên cơ sở dữ liệu đang vận hành.

| Câu | Thao tác | Tương ứng trên web |
|---|---|---|
| F1 | Thêm một phòng trọ mới | Phòng trọ — nút Thêm phòng |
| F2 | Cập nhật giá thuê của một phòng | Phòng trọ — nút Sửa |
| F3 | Ghi nhận một phiếu thu cho hóa đơn | Thu chi — lập phiếu thu |
| F4 | Cập nhật trạng thái hóa đơn sau khi thu đủ | Hóa đơn & Điện nước |

Ví dụ câu F1 (đang được vô hiệu hóa trong file):

```sql
INSERT INTO phongtro (ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai)
VALUES ('P999', 'Phòng 999', 3000000, 3, 25, 'Trống');
```

Bốn nhóm còn lại (A, B, C, D, E và phần lớn nhóm G) chỉ đọc dữ liệu và tạo view, nên chạy bao nhiêu lần cũng không làm thay đổi dữ liệu.

## 5.8. Nhóm G — Kiểm tra toàn vẹn và view

Nhóm này dùng để kiểm tra dữ liệu có nhất quán không, và tạo sẵn hai view dùng lại cho báo cáo.

| Câu | Nội dung |
|---|---|
| G1 | Kiểm tra hóa đơn không khớp hợp đồng nào — kết quả trống nghĩa là dữ liệu tốt |
| G2 | Kiểm tra khách tham gia hợp đồng không tồn tại — kết quả trống nghĩa là dữ liệu tốt |
| G3 | Đếm số bản ghi hiện có của toàn bộ 11 bảng |
| G4 | Tạo view doanh thu theo tháng, dùng cho trang Báo cáo |
| G5 | Tạo view danh sách phòng kèm khách chính, dùng cho trang Phòng trọ |
| G6 | Chạy thử hai view vừa tạo |

Ví dụ câu G4:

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

---

# CHƯƠNG 6. REPORT KHẢ DĨ TRÊN CƠ SỞ DỮ LIỆU

## 6.1. Tổng quan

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

## 6.2. Chi tiết các báo cáo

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
WHERE ky_thang = (SELECT MAX(ky_thang) FROM hoadon)
GROUP BY ky_thang;
```

### Báo cáo 4 — Phát sinh thu mới trong tháng

**Trang:** Tổng quan. **Mục đích:** xem tháng này có thêm khoản thu nào ngoài hóa đơn.

```sql
SELECT ma_phieu, loai_phieu, so_tien, ngay_giao_dich
FROM phieuthuchi
WHERE loai_phieu IN ('Thu', 'Thu cọc')
  AND to_char(ngay_giao_dich, 'YYYY-MM') = (SELECT MAX(ky_thang) FROM hoadon)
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
WHERE ky_thang = (SELECT MAX(ky_thang) FROM hoadon)
GROUP BY ky_thang;
```

### Báo cáo 7 — Chỉ số điện nước tiêu thụ theo kỳ

**Trang:** Hóa đơn & Điện nước. **Mục đích:** cộng chỉ số đã tiêu thụ của tất cả phòng.

```sql
SELECT ky_thang,
       SUM(dien_moi - dien_cu) AS dien_tieu_thu_kwh,
       SUM(nuoc_moi - nuoc_cu) AS nuoc_tieu_thu_m3
FROM hoadon
WHERE ky_thang = (SELECT MAX(ky_thang) FROM hoadon)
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
WHERE ky_thang = (SELECT MAX(ky_thang) FROM hoadon);
```

> Trang web so sánh hai con số này với chỉ số hóa đơn tổng nhà nước nhập tay. Hóa đơn tổng hiện lưu ở trình duyệt nên chưa có trong cơ sở dữ liệu.

### Báo cáo 14 — Tổng thực thu vận hành

**Trang:** Báo cáo. **Mục đích:** tổng tiền thực nhận, không tính tiền cọc.

```sql
SELECT SUM(CASE WHEN loai_phieu = 'Thu' THEN so_tien ELSE 0 END) AS tong_thuc_thu,
       SUM(CASE WHEN loai_phieu = 'Chi' THEN so_tien ELSE 0 END) AS tong_chi_phi
FROM phieuthuchi
WHERE to_char(ngay_giao_dich, 'YYYY-MM') = (SELECT MAX(ky_thang) FROM hoadon);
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

## 6.3. Các view báo cáo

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

# CHƯƠNG 7. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 7.1. Kết luận

Hệ thống quản lý nhà trọ Nhà Trọ Xanh được xây dựng trọn vẹn từ mô hình khái niệm đến cài đặt cụ thể. Mô hình ER gồm 8 thực thể và 7 mối liên kết, được chuyển thành 11 bảng PostgreSQL với 54 cột, đảm bảo:

- **Tính toàn vẹn tham chiếu** nhờ khóa ngoại và cơ chế `ON DELETE CASCADE / RESTRICT / SET NULL`.
- **Tính toàn vẹn miền giá trị** nhờ các ràng buộc `CHECK`, `UNIQUE`.
- **Tính nhất quán dữ liệu** nhờ việc lưu đơn giá chốt (`sudung.don_gia_chot`) và lịch sử giá (`lichsugia`).
- **Khả năng báo cáo linh hoạt** nhờ 39 câu truy vấn chia 7 nhóm và 16 báo cáo tổng hợp từ chính dữ liệu này.

Cơ sở dữ liệu tổ chức theo quan hệ đúng chuẩn: tách thuộc tính đa trị (`tiennghiphong`), sử dụng bảng trung gian cho quan hệ nhiều – nhiều (`thamgia`, `sudung`), và lưu lịch sử thay đổi giá để không làm sai lệch dữ liệu lịch sử.

## 7.2. Hướng phát triển

- Bổ sung cột `user_id` và Row Level Security (RLS) để phân tách dữ liệu theo từng chủ nhà.
- Tách các trường giao diện hiện lưu ở trình duyệt (localStorage) thành các bảng SQL riêng.
- Mở rộng thêm báo cáo so sánh giữa các khu nhà trọ.

---

## PHÂN CÔNG VÀ ĐÓNG GÓP CỦA CÁC THÀNH VIÊN

Đề tài được thực hiện bởi hai sinh viên. Bảng dưới đây tóm tắt phần việc phụ trách và mức độ đóng góp của từng người.

| STT | Họ và tên | Mã sinh viên | Vai trò | Mức độ đóng góp |
|---|---|---|---|---|
| 1 | Nguyễn Quang Thái | 22001351 | Phụ trách chính | **60%** |
| 2 | Nguyễn Thị Mỹ Linh | 22001327 | Phụ trách phần còn lại | **40%** |
| | **Tổng cộng** | | | **100%** |

### Phân công chi tiết theo từng đầu việc

| STT | Đầu việc | Người phụ trách | Tỉ lệ |
|---|---|---|---|
| 1 | Phân tích nghiệp vụ và thiết kế sơ đồ thực thể – liên kết | Nguyễn Quang Thái | 15% |
| 2 | Chuyển mô hình ER sang mô hình quan hệ, viết file `schema.sql` | Nguyễn Quang Thái | 20% |
| 3 | Viết bộ câu lệnh truy vấn SQL trong `truy_van.sql` | Nguyễn Quang Thái | 15% |
| 4 | Xây dựng giao diện web cho hệ thống | Nguyễn Quang Thái | 10% |
| 5 | Khảo sát, thu thập và tổng hợp yêu cầu nghiệp vụ | Nguyễn Thị Mỹ Linh | 8% |
| 6 | Mô tả chi tiết thực thể, thuộc tính và các ràng buộc | Nguyễn Thị Mỹ Linh | 10% |
| 7 | Chạy thử từng câu lệnh và đối chiếu kết quả với giao diện web | Nguyễn Thị Mỹ Linh | 10% |
| 8 | Viết báo cáo, hoàn thiện tài liệu và chuẩn bị nội dung trình bày | Nguyễn Thị Mỹ Linh | 12% |
| | **Tổng cộng** | | **100%** |

### Diễn giải phần việc của từng thành viên

**Nguyễn Quang Thái (60%)** phụ trách các phần chính của đề tài: trực tiếp thiết kế mô hình thực thể – liên kết, quyết định cách tổ chức cơ sở dữ liệu và cài đặt trên PostgreSQL; viết toàn bộ file `schema.sql` gồm 11 bảng với khóa chính, khóa ngoại và các ràng buộc; soạn bộ 39 câu lệnh truy vấn chia 7 nhóm trong `truy_van.sql`; và xây dựng giao diện web gồm 9 màn hình chức năng.

**Nguyễn Thị Mỹ Linh (40%)** phụ trách các phần còn lại: khảo sát và tổng hợp yêu cầu nghiệp vụ quản lý nhà trọ; mô tả chi tiết 8 thực thể cùng các thuộc tính và ràng buộc; chạy thử từng câu lệnh truy vấn và đối chiếu kết quả hiển thị trên giao diện web; viết báo cáo, hoàn thiện tài liệu và chuẩn bị nội dung trình bày.

---

## TÀI LIỆU THAM KHẢO

1. Tài liệu hướng dẫn PostgreSQL chính thức — postgresql.org/docs
2. Tài liệu Supabase — supabase.com/docs
3. Ngô Ngọc Đường, Trần Nhương Lan, *Nhập môn Cơ sở dữ liệu*.
4. Thái Hữu Kỳ, *Hệ quản trị cơ sở dữ liệu*.

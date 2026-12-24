# KỊCH BẢN THUYẾT TRÌNH CHI TIẾT: NHÀ TRỌ XANH

**Thời lượng chính:** 12–15 phút. **Trọng tâm:** sơ đồ ER và cơ sở dữ liệu.

## 1. Mở đầu: dự án, lý do và giải pháp (0–2 phút)

**Lời nói chi tiết:**

> “Kính thưa thầy, nhóm em trình bày đề tài Nhà Trọ Xanh. Đây là hệ thống được xây dựng để quản lý một khu nhà trọ, bao gồm thông tin về phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và sự cố bảo trì.”

> “Trước đây, nếu quản lý bằng sổ sách, dữ liệu sẽ bị phân tán ở nhiều nơi. Chủ trọ khó tra cứu thông tin nhanh, dễ ghi trùng hoặc ghi sai, và cũng khó tổng hợp các số liệu như doanh thu, công nợ hay tỉ lệ lấp đầy phòng. Đó là lý do nhóm em muốn xây dựng một hệ thống lưu dữ liệu tập trung.”

> “Giải pháp của nhóm em là xây dựng một cơ sở dữ liệu quan hệ trên PostgreSQL. Nhóm em bắt đầu từ mô hình ER để xác định các đối tượng và mối liên hệ, sau đó chuyển sang các bảng, đặt khóa và ràng buộc, rồi sử dụng SQL để truy vấn và tạo report. Mục tiêu là dữ liệu được lưu nhất quán và có thể khai thác chính xác.”

**Câu chuyển ý:**

> “Để hiểu rõ giải pháp này, trước hết nhóm em sẽ trình bày mô hình ER của hệ thống.”

**Hướng dẫn:** Nói chậm phần dự án và lý do; không đi vào chi tiết giao diện hoặc đọc lại yêu cầu đề bài.

## 2. Sơ đồ ER (2–6 phút)

### 2–3 phút: quy ước trên sơ đồ ER

**Cho xem:** `hinh/so_do_ER.jpg`.

**Lời nói chi tiết:**

> “Trên sơ đồ ER, hình chữ nhật đại diện cho một thực thể, tức là một đối tượng cần lưu trữ, ví dụ PhongTro hoặc HopDong. Oval đại diện cho thuộc tính, tức là một thông tin của thực thể hoặc của mối liên kết, ví dụ tên phòng hoặc vai trò của khách.”

> “Hình thoi đại diện cho mối liên kết giữa các thực thể, ví dụ mối liên kết Thuê giữa PhongTro và HopDong. Các đường nối thể hiện sự liên hệ giữa thực thể, mối liên kết và thuộc tính.”

> “Trong sơ đồ này, thuộc tính được gạch chân là thuộc tính khóa, dùng để định danh từng bản ghi. Ký hiệu `(UQ)` nghĩa là ràng buộc duy nhất, tức giá trị không được trùng; ví dụ `ten_phong (UQ)` và `cccd (UQ)`. `(UQ)` không nhất thiết là khóa chính.”

> “Oval nét kép là thuộc tính đa trị, tức một thực thể có thể có nhiều giá trị cùng lúc. Trong sơ đồ này, `tien_nghi` là ví dụ: một phòng có thể có nhiều tiện nghi.”

**Hướng dẫn:** Chỉ vào từng ký hiệu khi nói. Phần này có thể dùng để trả lời câu hỏi về quy ước ER; không cần đọc hết các ví dụ nếu thời gian gấp.

### 3–4 phút: các thực thể

**Lời nói chi tiết:**

> “Mô hình ER của nhóm em có 8 thực thể. `PhongTro` lưu thông tin phòng trọ; `KhachThue` lưu hồ sơ khách thuê; `HopDong` lưu hợp đồng thuê; `HoaDon` lưu hóa đơn; `DichVu` lưu danh mục dịch vụ; `PhieuThuChi` lưu phiếu thu chi; `SuCoBaoTri` lưu sự cố bảo trì; và `LichSuGia` lưu lịch sử thay đổi giá dịch vụ.”

> “Mỗi thực thể có các thuộc tính riêng. Ví dụ `PhongTro` có mã phòng, tên phòng, giá thuê và trạng thái; `HopDong` có số hợp đồng, ngày bắt đầu và ngày kết thúc. Các thuộc tính này sẽ được chuyển thành cột khi chuyển sang mô hình quan hệ.”

**Hướng dẫn:** Chỉ lần lượt vào các hình chữ nhật, không đọc hết tên thuộc tính.

### 4–5 phút: bản số và các mối liên kết

**Lời nói chi tiết về bản số:**

> “Các chữ `1`, `N`, `M` trên đường nối là bản số của mối liên kết. `1` nghĩa là một bản ghi ở phía đó; `N` hoặc `M` nghĩa là nhiều bản ghi ở phía đó. `N` và `M` là hai phía của mối liên kết, không nhất thiết có cùng số lượng.”

> “Quan hệ `1–N` là quan hệ một–nhiều: một bản ghi ở phía ‘một’ có thể liên kết với nhiều bản ghi ở phía ‘nhiều’. Quan hệ `N–M` là quan hệ nhiều–nhiều: nhiều bản ghi ở cả hai phía có thể liên kết với nhau.”

**Lời nói chi tiết về 7 mối liên kết:**

> “Sơ đồ có 7 mối liên kết. `Thuê` giữa PhongTro và HopDong là 1–N: một phòng có thể có nhiều hợp đồng theo thời gian. `Tham gia` giữa HopDong và KhachThue là N–M: một hợp đồng có nhiều khách và một khách có thể tham gia nhiều hợp đồng.”

> “`Gặp sự cố` giữa PhongTro và SuCoBaoTri là 1–N; `Lập` giữa HopDong và HoaDon là 1–N; `Sử dụng` giữa HoaDon và DichVu là N–M; `Ghi sổ` giữa HoaDon và PhieuThuChi là 1–N; `Điều chỉnh` giữa DichVu và LichSuGia là 1–N.”

**Hướng dẫn:** Chỉ vào các hình thoi tương ứng. Nếu thời gian gấp, giải thích kỹ ba mối quan hệ Thuê, Tham gia và Sử dụng.

### 5–6 phút: thuộc tính đặc biệt và thuộc tính của mối liên kết

**Lời nói chi tiết:**

> “Ngoài các thuộc tính thông thường, sơ đồ có hai thuộc tính đặc biệt. `tien_nghi` là thuộc tính đa trị vì một phòng có nhiều tiện nghi, nên được vẽ bằng oval nét kép. `thoi_han_con_lai` là thuộc tính dẫn xuất vì giá trị của nó được tính từ ngày kết thúc hợp đồng và ngày hiện tại, không cần lưu riêng trong bảng.”

> “Ngoài ra, một mối liên kết cũng có thể có thuộc tính của riêng nó. Mối liên kết Tham gia có `vai_tro` để ghi nhận khách là khách chính hay người ở cùng. Mối liên kết Sử dụng có `don_gia_chot` để ghi nhận đơn giá tại thời điểm lập hóa đơn.”

**Câu chuyển ý:**

> “Từ sơ đồ ER này, nhóm em sẽ chuyển các thực thể, mối liên kết và thuộc tính đặc biệt thành các bảng quan hệ.”

## 3. Mô hình quan hệ sau khi chuyển từ ER (6–8 phút)

### Bảng tổng hợp mô hình quan hệ

| Bảng | Khóa chính | Khóa ngoại |
|---|---|---|
| `phongtro` | `ma_phong` | Không có |
| `tiennghiphong` | `ma_phong` + `tien_nghi` | `ma_phong` → `phongtro.ma_phong` |
| `khachthue` | `ma_khach` | Không có |
| `hopdong` | `so_hop_dong` | `ma_phong` → `phongtro.ma_phong` |
| `thamgia` | `so_hop_dong` + `ma_khach` | `so_hop_dong` → `hopdong.so_hop_dong`; `ma_khach` → `khachthue.ma_khach` |
| `sucobaotri` | `ma_su_co` | `ma_phong` → `phongtro.ma_phong` |
| `hoadon` | `ma_hoa_don` | `so_hop_dong` → `hopdong.so_hop_dong` |
| `dichvu` | `ma_dich_vu` | Không có |
| `sudung` | `ma_hoa_don` + `ma_dich_vu` | `ma_hoa_don` → `hoadon.ma_hoa_don`; `ma_dich_vu` → `dichvu.ma_dich_vu` |
| `lichsugia` | `ma_lich_su` | `ma_dich_vu` → `dichvu.ma_dich_vu` |
| `phieuthuchi` | `ma_phieu` | `ma_hoa_don` → `hoadon.ma_hoa_don` (cho phép NULL) |

**Hướng dẫn:** Dùng bảng này để chỉ khi giải thích mô hình quan hệ; không cần đọc hết từng dòng trong buổi nói.

**Lời nói chi tiết:**

> “Khi chuyển sang mô hình quan hệ, 8 thực thể thành 8 bảng chính. Tuy nhiên, thuộc tính đa trị và hai quan hệ nhiều – nhiều cần được tách thành bảng riêng. Vì vậy, tổng cộng có 11 bảng, 54 cột và 10 khóa ngoại.”

> “Đầu tiên, `tien_nghi` là thuộc tính đa trị nên được tách thành bảng `tiennghiphong`. Bảng này có khóa chính ghép `(ma_phong, tien_nghi)` và khóa ngoại `ma_phong` trỏ tới bảng `phongtro`. Nhờ vậy, mỗi phòng có thể có nhiều tiện nghi, mỗi tiện nghi nằm trên một dòng.”

> “Thứ hai, quan hệ Tham gia giữa HopDong và KhachThue là N–M, nên được tách thành bảng `thamgia`. Khóa chính của bảng là `(so_hop_dong, ma_khach)`, kèm `vai_tro`. Bảng này có khóa ngoại tới `hopdong` và `khachthue`.”

> “Thứ ba, quan hệ Sử dụng giữa HoaDon và DichVu cũng là N–M, nên được tách thành bảng `sudung`. Khóa chính là `(ma_hoa_don, ma_dich_vu)`, kèm `don_gia_chot`. Nhờ lưu đơn giá chốt, hóa đơn cũ vẫn giữ đúng giá tại thời điểm lập hóa đơn dù bảng giá dịch vụ thay đổi.”

**Các quy tắc chuyển đổi cần nhấn mạnh:**

- Quan hệ 1–N được chuyển thành khóa ngoại ở bảng phía “nhiều”, ví dụ `hopdong.ma_phong` trỏ tới `phongtro.ma_phong`.
- `thoi_han_con_lai` là thuộc tính dẫn xuất nên không cần lưu thành cột; khi cần sẽ tính bằng SQL.
- Các bảng trung gian `thamgia` và `sudung` chính là cách cài quan hệ nhiều – nhiều trên mô hình quan hệ.

**Câu chuyển ý:**

> “Sau khi có các bảng, cần khóa và ràng buộc để dữ liệu giữa chúng luôn đúng.”

## 4. Khóa và ràng buộc (8–10 phút)

**Lời nói chi tiết:**

> “Khóa chính dùng để định danh duy nhất từng dòng trong một bảng. Khóa chính không được để trống và không được trùng. Ví dụ `ma_phong` là khóa chính của bảng `phongtro`, còn `ma_hoa_don` là khóa chính của bảng `hoadon`.”

> “Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha. Nhờ khóa ngoại, hóa đơn phải gắn với một hợp đồng có thật, dịch vụ đã dùng phải tồn tại trong bảng dịch vụ. Điều này giúp giữ toàn vẹn tham chiếu và tránh dữ liệu mồ côi.”

> “`UNIQUE` dùng để ngăn dữ liệu trùng. Ví dụ `ten_phong`, `cccd` và `ten_dich_vu` không được trùng. `UNIQUE(so_hop_dong, ky_thang)` đảm bảo trong một hợp đồng, mỗi kỳ tháng chỉ có một hóa đơn.”

> “`CHECK` dùng để giới hạn giá trị. Ví dụ giá thuê, tiền cọc và chi phí không được âm; ngày kết thúc phải sau ngày bắt đầu; trạng thái phải thuộc danh sách cho phép. Tuy nhiên, không phải mọi quy tắc nghiệp vụ đều được `CHECK` kiểm tra, nên cần đối chiếu thêm khi cài đặt.”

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

**Lời nói trước khi chạy:**

> “Câu này dùng `JOIN` qua bảng trung gian `thamgia` để nối khách thuê với hợp đồng và phòng. Đây chính là cách quan hệ nhiều – nhiều trong ER được cài trên SQL.”

**Lời nói giải thích từng phần:**

> “Đầu tiên, `FROM khachthue k` lấy dữ liệu từ bảng khách thuê. Tiếp theo, `JOIN thamgia tg ON tg.ma_khach = k.ma_khach` nối khách với bảng trung gian theo mã khách.”

> “Sau đó, `JOIN hopdong h ON h.so_hop_dong = tg.so_hop_dong` nối tiếp với hợp đồng theo số hợp đồng. Cuối cùng, `JOIN phongtro p ON p.ma_phong = h.ma_phong` nối với phòng theo mã phòng.”

> “Phần `SELECT` cho biết các cột cần hiển thị: mã khách, họ tên, số điện thoại, số hợp đồng, tên phòng và vai trò. `ORDER BY k.ho_ten` sắp kết quả theo tên khách.”

**Lời nói sau khi chạy:**

> “Kết quả gồm khách, hợp đồng, phòng và vai trò của khách trong hợp đồng. Vì câu này dùng `JOIN`, chỉ những khách có tham gia hợp đồng mới xuất hiện.”

## 6. Report/view và kết luận (12–15 phút, phần mở rộng)

**Chạy nếu view đã tồn tại:**

```sql
SELECT * FROM v_doanh_thu_theo_thang ORDER BY ky_thang;
```

**Lời nói chi tiết:**

> “View `v_doanh_thu_theo_thang` là một report trên CSDL. Nó tổng hợp theo từng tháng các cột: số hóa đơn, doanh thu, số đã thu và số còn nợ. VIEW lưu câu truy vấn để dùng lại, không lưu dữ liệu riêng; mỗi lần truy vấn view, database sẽ thực thi câu SELECT tương ứng.”

> “Ngoài report này, nhóm em còn có thể tạo report tỉ lệ lấp đầy phòng từ câu C1, thu chi theo loại phiếu và quỹ tiền cọc từ các câu C5, C6, hoặc sự cố bảo trì theo trạng thái từ câu C8. Đây là các report có thể dùng lại trên CSDL.”

**Kết luận:**

> “Tóm lại, nhóm em đã đi từ dự án và lý do, qua sơ đồ ER, chuyển sang mô hình quan hệ, đặt khóa và ràng buộc, rồi dùng SQL và view để khai thác dữ liệu trên CSDL. Đây là toàn bộ hướng đi từ phân tích bài toán đến cài đặt cơ sở dữ liệu của nhóm em.”

Nếu chỉ cần **12 phút**, bỏ phần report/view mở rộng và dùng câu kết luận ngay sau phần demo SQL.

## 7. Hỏi đáp nếu buổi thi đủ 20 phút

Dành **8 phút hỏi đáp** nếu trình bày 12 phút, hoặc **5 phút** nếu trình bày 15 phút.

### Câu hỏi có thể gặp

**Vì sao 8 thực thể lại thành 11 bảng?**

> “Vì `tien_nghi` là thuộc tính đa trị cần một bảng riêng; hai quan hệ nhiều – nhiều `Tham gia` và `Sử dụng` cần hai bảng trung gian. Tổng cộng là 8 + 3 = 11 bảng.”

**Khóa chính và khóa ngoại khác nhau thế nào?**

> “Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ và giữ toàn vẹn tham chiếu.”

**`(UQ)` và khóa chính khác nhau thế nào?**

> “Khóa chính dùng để định danh duy nhất từng dòng và không được NULL. `(UQ)` chỉ yêu cầu giá trị không trùng; một cột có thể có `(UQ)` mà không phải khóa chính.”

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

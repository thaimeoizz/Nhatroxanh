# KỊCH BẢN THUYẾT TRÌNH: NHÀ TRỌ XANH

**Thời lượng:** 12–15 phút. **Trọng tâm:** sơ đồ ER và cơ sở dữ liệu.

## 1. Mở đầu: dự án, lý do và giải pháp (0–2 phút)

**Nói:**

> “Nhà Trọ Xanh là hệ thống quản lý khu nhà trọ. Việc quản lý phòng, khách thuê, hợp đồng, hóa đơn và thu chi bằng sổ sách dễ sai sót, khó tra cứu và khó tổng hợp báo cáo. Giải pháp của nhóm em là xây dựng một cơ sở dữ liệu quan hệ trên PostgreSQL, từ mô hình ER đến các bảng, ràng buộc và truy vấn SQL để hỗ trợ quản lý và báo cáo.”

**Hướng dẫn:** Nói chậm, không đi vào chi tiết giao diện. Sau câu này chuyển ngay sang sơ đồ ER.

## 2. Sơ đồ ER (2–6 phút)

### 2–4 phút: giới thiệu các thực thể

**Cho xem:** `hinh/so_do_ER.jpg`.

**Nói:**

> “Mô hình ER của nhóm em có 8 thực thể: PhongTro, KhachThue, HopDong, HoaDon, DichVu, PhieuThuChi, SuCoBaoTri và LichSuGia. Mỗi thực thể đại diện cho một đối tượng cần lưu trong hệ thống.”

**Hướng dẫn:** Dùng bút hoặc con trỏ chỉ lần lượt vào các hình chữ nhật trên sơ đồ, không đọc hết tên thuộc tính.

### 4–6 phút: mối liên kết và thuộc tính đặc biệt

**Nói:**

> “Sơ đồ có 7 mối liên kết. PhongTro và HopDong là 1–N; HopDong và KhachThue là N–M qua mối liên kết Tham gia; HoaDon và DichVu là N–M qua Sử dụng; HoaDon và PhieuThuChi là 1–N. Ngoài ra còn có Gặp sự cố giữa PhongTro và SuCoBaoTri, cùng Điều chỉnh giữa DichVu và LichSuGia.”

> “Hai thuộc tính đặc biệt là `tien_nghi` và `thoi_han_con_lai`. `tien_nghi` là thuộc tính đa trị vì một phòng có nhiều tiện nghi. `thoi_han_con_lai` là thuộc tính dẫn xuất vì có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại.”

**Hướng dẫn:** Chỉ vào hình thoi để giải thích mối liên kết; chỉ vào oval nét kép để nói về thuộc tính đa trị.

## 3. Chuyển ER sang mô hình quan hệ (6–8 phút)

**Nói:**

> “Khi chuyển sang mô hình quan hệ, 8 thực thể thành 8 bảng chính. Thuộc tính đa trị `tien_nghi` tách thành bảng `tiennghiphong`. Hai quan hệ nhiều – nhiều `Tham gia` và `Sử dụng` tách thành hai bảng trung gian `thamgia` và `sudung`. Kết quả là 11 bảng, 54 cột và 10 khóa ngoại.”

**Các điểm cần nhấn mạnh:**

- `tiennghiphong` dùng khóa chính ghép `(ma_phong, tien_nghi)` để mỗi phòng có nhiều tiện nghi.
- `thamgia` dùng khóa chính ghép `(so_hop_dong, ma_khach)` và lưu thêm `vai_tro`.
- `sudung` dùng khóa chính ghép `(ma_hoa_don, ma_dich_vu)` và lưu thêm `don_gia_chot`.
- Các quan hệ 1–N được chuyển thành khóa ngoại ở bảng phía “nhiều”.
- `thoi_han_con_lai` là thuộc tính dẫn xuất nên không cần lưu thành cột.

## 4. Khóa và ràng buộc (8–10 phút)

**Nói:**

> “Khóa chính dùng để định danh duy nhất từng dòng và không được để trống. Khóa ngoại trỏ tới khóa chính của bảng cha, giúp dữ liệu giữa các bảng liên kết với nhau và giữ toàn vẹn tham chiếu. `UNIQUE` dùng để ngăn dữ liệu trùng, ví dụ một hợp đồng không có hai hóa đơn cùng kỳ tháng. `CHECK` dùng để giới hạn giá trị, ví dụ giá thuê không âm hoặc ngày kết thúc phải sau ngày bắt đầu.”

**Hướng dẫn:** Lấy ví dụ trực tiếp trên các bảng trong `schema.sql`; không nói rằng mọi quy tắc nghiệp vụ đã được `CHECK` kiểm tra.

## 5. Demo SQL (10–12 phút)

**Chạy đúng một câu SELECT sau:**

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

**Nói khi chạy:**

> “Câu này dùng `JOIN` qua bảng trung gian `thamgia` để nối khách thuê với hợp đồng và phòng. `thamgia` là bảng trung gian của quan hệ nhiều – nhiều giữa HopDong và KhachThue. Kết quả trả về khách, hợp đồng, phòng và vai trò của khách trong hợp đồng.”

**Giải thích nhanh từng phần:**

- `khachthue k`: bảng khách thuê.
- `thamgia tg`: bảng trung gian nối khách với hợp đồng.
- `hopdong h`: bảng hợp đồng.
- `phongtro p`: bảng phòng trọ.
- `ORDER BY k.ho_ten`: sắp kết quả theo tên khách.

**An toàn demo:** Chỉ chạy câu `SELECT` ở trên. Không chạy nhóm thay đổi dữ liệu và không chạy toàn bộ `schema.sql` trên database thật.

## 6. Report/view và kết luận (12–15 phút, phần mở rộng)

**Chạy nếu view đã tồn tại:**

```sql
SELECT * FROM v_doanh_thu_theo_thang ORDER BY ky_thang;
```

**Nói:**

> “View `v_doanh_thu_theo_thang` là một report trên CSDL. Nó tổng hợp theo từng tháng: số hóa đơn, doanh thu, số đã thu và số còn nợ. View lưu câu truy vấn để dùng lại, không lưu dữ liệu riêng. Ngoài report này, nhóm em còn có thể tạo report tỉ lệ lấp đầy phòng, thu chi theo loại phiếu và sự cố bảo trì từ các câu SQL trong `truy_van.sql`.”

**Kết luận:**

> “Tóm lại, nhóm em đã đi từ dự án và lý do, qua sơ đồ ER, chuyển sang mô hình quan hệ, đặt khóa và ràng buộc, rồi dùng SQL và view để khai thác dữ liệu trên CSDL.”

Nếu chỉ cần **12 phút**, bỏ phần report/view mở rộng và dùng câu kết luận ngay sau phần demo SQL.

## 7. Hỏi đáp nếu buổi thi đủ 20 phút

Dành **8 phút hỏi đáp** nếu trình bày 12 phút, hoặc **5 phút** nếu trình bày 15 phút.

### Câu hỏi có thể gặp

**Vì sao 8 thực thể lại thành 11 bảng?**

> “Vì `tien_nghi` là thuộc tính đa trị cần một bảng riêng; hai quan hệ nhiều – nhiều `Tham gia` và `Sử dụng` cần hai bảng trung gian. Tổng cộng là 8 + 3 = 11 bảng.”

**Khóa chính và khóa ngoại khác nhau thế nào?**

> “Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ.”

**Vì sao `phieuthuchi.ma_hoa_don` không đặt UNIQUE?**

> “Một hóa đơn có thể được thu nhiều lần, mỗi lần thu là một phiếu riêng. Nếu đặt UNIQUE thì phiếu thu thứ hai của cùng hóa đơn sẽ bị database chặn. File `schema.sql` hiện tại để cột này là khóa ngoại cho phép NULL và không có UNIQUE.”

**VIEW và report trên CSDL dùng để làm gì?**

> “VIEW lưu một câu truy vấn để dùng lại. Report là kết quả có ý nghĩa nghiệp vụ, ví dụ doanh thu theo tháng, tỉ lệ lấp đầy phòng hoặc thu chi theo loại phiếu.”

**Nếu cần nêu đóng góp:** Nguyễn Quang Thái 60% phụ trách thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng hệ thống; Nguyễn Thị Mỹ Linh 40% phụ trách khảo sát, mô tả ràng buộc, kiểm thử và chuẩn bị báo cáo/trình bày.

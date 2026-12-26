# KỊCH BẢN THUYẾT TRÌNH CHI TIẾT: NHÀ TRỌ XANH

**SLIDE 01 — Bìa trình chiếu**

**Thời lượng chính:** 12–15 phút. **Trọng tâm:** sơ đồ ER và cơ sở dữ liệu, kèm luồng web–Supabase.

**Hướng dẫn slide:** Các nhãn `SLIDE 01–18` là chú thích, không đọc khi thuyết trình; mỗi nhãn tương ứng với một slide trong `Trinh_chieu_Nha_Tro_Xanh.pptx`.

**Bản đồ slide:** 01 bìa · 02 mở đầu · 03–07 ER · 08–09 P101 · 10–11 khóa/ràng buộc · 12 SQL · 13–14 web · 15–17 report/kết luận · 18 hỏi đáp.

## 1. Mở đầu: đi theo một ví dụ thực tế (0–2 phút)

**SLIDE 02 — Dự án, lý do và giải pháp**

> “Kính thưa thầy, nhóm em trình bày Nhà Trọ Xanh. Thay vì đọc lại các khái niệm, nhóm em sẽ đi theo một ví dụ: phòng P101 được nhập trên giao diện, lưu vào Supabase, rồi được truy vấn và hiển thị lại.”

> “Ví dụ này giúp thầy thấy rõ dữ liệu được sử dụng như thế nào trong một thao tác của người quản lý.”

**Hướng dẫn:** Giới thiệu ngắn gọn bài toán và ví dụ xuyên suốt; không đọc lại yêu cầu đề bài.

## 2. Sơ đồ ER: nhìn theo phòng P101 (2–6 phút)

**SLIDE 03 — Sơ đồ ER tổng quan**

**Cho xem:** `hinh/so_do_ER.jpg`.

> “Trên sơ đồ, phòng P101 thuộc thực thể PhongTro. PhongTro nối với HopDong qua mối quan hệ Thuê; HopDong nối với KhachThue qua Tham gia. Nhờ vậy, một phòng có thể có nhiều hợp đồng theo thời gian.”

**SLIDE 04 — Quy ước ER**

**Chỉ giải thích khi thầy hỏi:** hình chữ nhật là thực thể, hình thoi là mối liên kết; các số 1, N, M cho biết số lượng ở mỗi phía.

**SLIDE 05 — Các thực thể**

**Chỉ giải thích khi thầy hỏi:** hệ thống có 8 thực thể; phần trình bày chính chỉ đi qua PhongTro, HopDong và KhachThue để giữ mạch ví dụ.

**SLIDE 06 — Bản số và 7 mối liên kết**

> “Với P101, quan hệ Thuê là 1–N: một phòng có thể có nhiều hợp đồng theo thời gian.”

**SLIDE 07 — Thuộc tính đặc biệt**

> “Tiện nghi của phòng được tách riêng để một phòng có nhiều tiện nghi. Ngày còn lại của hợp đồng được tính từ ngày kết thúc, không cần lưu trùng.”

**Hướng dẫn:** Phần chính chỉ nói theo P101; các ký hiệu và số lượng thực thể chỉ dùng khi thầy hỏi.

## 3. Phòng P101 được lưu và hiển thị như thế nào? (6–8 phút)

**SLIDE 08 — Phòng P101: thông tin và tiện nghi**

**Dữ liệu mẫu trong repo:** P101 là Phòng 101, giá thuê 3.000.000 đồng, tầng 1, diện tích 25 m².

> “Ví dụ, khi mở thông tin P101 trên giao diện, em sẽ thấy giá thuê 3.000.000 đồng, tầng 1 và diện tích 25 m². Khi bấm lưu, thông tin phòng được ghi vào một dòng trong bảng phongtro; ma_phong = P101 dùng để xác định đúng phòng.”

> “Tiện nghi không nhét chung một cột. Mỗi tiện nghi được lưu thành một dòng trong tiennghiphong, kèm ma_phong của phòng.”

**SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại**

> “Dữ liệu mẫu có hợp đồng HDT-101 gắn với P101. hopdong.ma_phong = P101 cho biết hợp đồng này thuộc phòng nào; một phòng có thể có nhiều hợp đồng theo thời gian.”

> “Khi mở lại giao diện, dữ liệu từ các bảng được ghép lại để người dùng thấy một phòng P101 đầy đủ thông tin.”

**Dẫn chứng trong dự án:** `src/mockData.ts` ghi các giá trị mẫu của P101 và HDT-101; `src/services/supabaseRepository.ts` ghi rõ thao tác ghi phòng vào bảng `phongtro` và tiện nghi vào bảng `tiennghiphong`. Đây là bằng chứng về mã nguồn và dữ liệu mẫu, không phải kết quả chạy trên database thật.

## 4. Ràng buộc qua một ví dụ P101 (8–10 phút)

**SLIDE 10 — Khóa chính và khóa ngoại**

> “Với P101, ma_phong là khóa chính để xác định đúng phòng. Khi tạo hợp đồng HDT-101, hopdong.ma_phong phải trỏ tới một phòng có thật.”

**SLIDE 11 — UNIQUE, CHECK và xóa dữ liệu**

> “Nếu nhập giá thuê âm, CHECK sẽ chặn. Nếu ngày kết thúc trước ngày bắt đầu, dữ liệu cũng không hợp lệ. Nhóm em chỉ nêu hai ví dụ này thay vì đọc hết các ràng buộc.”

**Dẫn chứng:** `schema.sql` khai báo khóa chính, khóa ngoại và các điều kiện kiểm tra. Không chạy các câu thay đổi dữ liệu trên database thật.

## 5. Một truy vấn để đối chiếu với giao diện (10–12 phút)

**SLIDE 12 — Demo SQL: JOIN**

**Chuẩn bị:** Mở Supabase SQL Editor của dự án. Chỉ chạy một câu `SELECT`; không chạy toàn bộ `schema.sql` và không chạy nhóm thay đổi dữ liệu trên database thật.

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

> “Câu này trả lời một câu hỏi rất cụ thể: khách nào đang tham gia hợp đồng nào và đang ở phòng nào?”

**Lời nói sau khi chạy:**

> “Khi có kết quả, em chỉ cần đối chiếu một dòng với màn hình Khách thuê trên giao diện: họ tên, số hợp đồng, tên phòng và vai trò phải khớp. Phần giải thích từng JOIN chỉ dùng khi thầy hỏi.”

**Ghi chú:** chưa chạy câu này trên database thật; không suy ra kết quả nếu chưa có dữ liệu.

## 6. Demo giao diện: một thao tác, một lần lưu (12–14 phút)

**SLIDE 13 — Web: đăng nhập và đọc dữ liệu**

**Cho xem:** mở trang quản lý thật khi tới slide 13 để mọi người theo dõi và thao tác.

> “Bây giờ em mở giao diện thật để mọi người cùng xem. Sau khi đăng nhập, em mở danh sách phòng; đây là dữ liệu đang được hiển thị, không phải phần giải thích trừu tượng.”

> “Trong dữ liệu mẫu, P101 có giá 3.000.000 đồng. Em sẽ sửa giá này ở slide tiếp theo.”

**SLIDE 14 — Web: sửa phòng và ghi dữ liệu**

**Thao tác trực tiếp:** mở trang quản lý thật, sửa phòng P101 theo ví dụ dưới đây để cả lớp cùng theo dõi.

> “Em mở P101, đổi giá thuê từ 3.000.000 đồng thành 3.500.000 đồng, rồi bấm Lưu thay đổi. Sau đó mở lại P101 để kiểm tra.”

```text
Trước khi sửa: P101 / gia_thue = 3000000
Thao tác trên giao diện: Sửa → 3.500.000 → Lưu thay đổi
Sau khi lưu: Supabase / phongtro / ma_phong = P101 / gia_thue = 3500000
Mở lại giao diện: hiển thị 3.500.000 đồng
```

> “Đây là ví dụ minh họa từ dữ liệu mẫu. Khi demo thật, em sẽ đọc đúng giá hiện có và kết quả hiển thị thực tế.”

> “Nói gọn: giao diện nhận thao tác, gửi yêu cầu tới Supabase; Supabase lưu vào bảng phongtro, rồi giao diện đọc lại.”

## 7. Đối chiếu báo cáo với màn hình Tổng quan (14–15 phút)

**SLIDE 15 — Report C1: tỉ lệ lấp đầy phòng**

**Cho xem:** mở trang Tổng quan trên giao diện thật; nếu chưa có dữ liệu thật, dùng bảng mẫu bên dưới và nói rõ đây là dữ liệu mẫu.

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Kết quả mẫu, tính từ dữ liệu trong dự án — không phải kết quả database thật:**

| tong_phong | dang_thue | trong | bao_tri | ty_le_lap_day_pct |
|---:|---:|---:|---:|---:|
| 20 | 16 | 4 | 0 | 80.00 |

> “Câu C1 trả lời một câu hỏi cụ thể: hiện có bao nhiêu phòng và tỉ lệ lấp đầy là bao nhiêu? Với dữ liệu mẫu, kết quả là 20 phòng, 16 phòng đang thuê, 4 phòng trống và không có phòng bảo trì; tỉ lệ lấp đầy là 80%.”

> “Khi chạy trên dữ liệu thật, em sẽ so sánh con số này với trang Tổng quan; hai nơi phải khớp. Tài liệu HUONG_DAN_CHAY_THU.md cũng chỉ rõ C1 tương ứng với trang Tổng quan.”

**SLIDE 16 — Ý nghĩa report và các report khác**

> “Không cần liệt kê hết các báo cáo. Chỉ cần nói thêm: từ cùng dữ liệu, hệ thống có thể thống kê doanh thu, thu chi và công nợ.”

**SLIDE 17 — Kết luận tổng quát**

> “Tóm lại, nhóm em đã đi theo một ví dụ P101: từ giao diện, dữ liệu được lưu vào Supabase, được kiểm tra ràng buộc, truy vấn bằng SQL và hiển thị lại để đối chiếu.”

> “Đây là cách hệ thống được sử dụng trong thực tế, không chỉ là các khái niệm riêng lẻ.”

## 8. Hỏi đáp nếu buổi thi đủ 20 phút

**Chỉ dùng khi thầy hỏi; không đọc hết trong phần trình bày chính.**

**SLIDE 18 — Hỏi đáp và phân công**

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

**Web kết nối với cơ sở dữ liệu bằng cách nào?**

> “Web dùng Supabase JavaScript client trong tầng `supabaseRepository`. Repository đọc các bảng và ánh xạ dữ liệu sang giao diện React; khi người dùng thao tác, repository gửi upsert, insert, update hoặc delete tới Supabase. PostgreSQL thực hiện thao tác và kiểm tra ràng buộc.”

**Express có phải là backend xử lý CSDL không?**

> “Trong mã nguồn hiện tại, Express chỉ phục vụ giao diện và endpoint `/api/health`. Các thao tác đọc ghi dữ liệu đi qua Supabase JS từ trình duyệt, không đi qua một API CSDL riêng của Express.”

**Firebase Auth và Supabase có cùng vai trò không?**

> “Firebase Auth dùng để đăng nhập Google và xác định người dùng. Supabase PostgreSQL dùng để lưu dữ liệu phòng trọ, khách thuê, hợp đồng, hóa đơn và các dữ liệu nghiệp vụ khác.”

**Nếu thầy hỏi về phân quyền theo tài khoản:**

> “Hiện mã nguồn dùng một không gian dữ liệu chung cho các tài khoản đăng nhập; chưa có `user_id` và Row Level Security để tách dữ liệu theo từng chủ trọ. Đây là hướng phát triển cần bổ sung nếu triển khai nhiều chủ trọ thực tế.”

**Nếu cần nêu đóng góp:** Nguyễn Quang Thái 60% phụ trách thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng hệ thống; Nguyễn Thị Mỹ Linh 40% phụ trách khảo sát, mô tả ràng buộc, kiểm thử và chuẩn bị báo cáo/trình bày.

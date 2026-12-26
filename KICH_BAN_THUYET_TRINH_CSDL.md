# KỊCH BẢN THUYẾT TRÌNH CHI TIẾT: NHÀ TRỌ XANH

**Bản hoàn chỉnh — nói chậm, đủ ý, tự nhiên**

**Thời lượng:** khoảng 15 phút trình bày và 5 phút hỏi đáp, tổng cộng 20 phút.

**Trọng tâm:** từ bài toán quản lý nhà trọ đến mô hình ER, bảng quan hệ, khóa, SQL và cách dữ liệu được hiển thị qua web–Supabase, sau đó đối chiếu báo cáo.

**Câu hỏi dẫn cả bài:** Từ bài toán quản lý nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào?

**Thông điệp chốt:** ER cho biết dữ liệu cần gì; bảng quan hệ giúp lưu dữ liệu có trật tự; khóa giữ quan hệ giữa các bảng; SQL giúp đọc và thống kê; web và Supabase giúp người dùng nhìn thấy và thao tác dữ liệu.

**Bản đồ 18 slide:** 01 bìa · 02 bài toán · 03–07 ký hiệu và sơ đồ ER · 08–11 ví dụ phòng, hợp đồng và khóa · 12 SQL · 13–14 web · 15–16 báo cáo · 17 kết luận · 18 hỏi đáp.

**Cách sử dụng kịch bản:** Các nhãn `SLIDE 01–18` là chú thích, không đọc khi thuyết trình. Phần lời nói trong dấu ngoặc kép là nội dung nói. Phần thao tác, ghi chú và danh sách chuẩn bị chỉ để người trình bày sử dụng. Sau mỗi đoạn, dừng khoảng 1–2 giây; câu chuyển ý được nói chậm và rõ ràng.

## Nguyên tắc để bài thuyết trình tốt nhất

1. **Một ví dụ xuyên suốt:** ví dụ phòng được giới thiệu sau phần ER tổng quát, rồi được dùng từ bảng, khóa đến SQL, web và báo cáo.
2. **Trình chiếu sơ đồ trước, demo sau:** trình bày liên tục các slide 02–16. Sau khi hết sơ đồ và câu lệnh minh họa, mới chuyển sang phần demo; trong lúc demo không xen kẽ các slide này với thao tác thật.
3. **Mỗi bước có ba phần:** nhìn thấy gì trên màn hình, giải thích ý nghĩa và đối chiếu với một chỗ tương ứng. Không chỉ đọc tên bảng hoặc câu SQL.
4. **UQ chỉ nằm ở phần đọc sơ đồ ER:** giữ `(UQ)` trên ảnh ER và giải thích ký hiệu ở slide 04; phần sau tập trung vào ứng dụng, không đi sâu các ràng buộc kỹ thuật.
5. **Không bịa bằng chứng:** giá đổi phòng là kịch bản minh họa. Chỉ nói dữ liệu đã được lưu hoặc hai nơi khớp nhau khi đã thực sự chạy và đọc lại. Nếu chưa chạy, dùng ảnh hoặc số liệu được ghi rõ là mẫu.
6. **Nói tự nhiên, không đọc slide:** mỗi slide có một ý chính nhưng lời nói được viết thành đoạn đủ ý; sau câu chuyển ý mới chuyển slide hoặc mở đúng màn hình cần xem.

---

# PHẦN A — TRÌNH CHIẾU LÝ THUYẾT VÀ SƠ ĐỒ (0–11 phút)

Trình bày liên tục các slide 02–16. Không mở giao diện web hoặc Supabase trong phần này. Slide 12–16 là sơ đồ và câu lệnh minh họa; chưa thực hiện thao tác thật trong phần trình chiếu này.

## 1. Mở đầu: trả lời câu hỏi của cả bài (0–2 phút)

**SLIDE 01 — Bìa trình chiếu**

**Lời nói chi tiết:**

> “Kính thưa thầy, nhóm em trình bày đề tài Nhà Trọ Xanh trong môn Hệ quản trị cơ sở dữ liệu. Hệ thống quản lý phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và bảo trì.”

> “Cả bài em trả lời câu hỏi: từ bài toán nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào? Em sẽ đi theo bốn bước.”

> “Em đọc sơ đồ ER và ký hiệu trước; sau đó chuyển sang bảng; tiếp theo xem SQL, web và cuối cùng đối chiếu báo cáo.”

**Câu chuyển ý:**

> “Trước hết, em nói rõ bài toán và giải pháp nhóm em chọn để người nghe hiểu mục đích của hệ thống.”

**SLIDE 02 — Dự án, lý do và giải pháp**

**Lời nói chi tiết:**

> “Khi quản lý bằng sổ sách, thông tin phòng, khách và hợp đồng nằm ở nhiều nơi; chủ trọ khó tra cứu và khó đối chiếu doanh thu, công nợ hoặc tỉ lệ lấp đầy.”

> “Giải pháp của nhóm em là lưu dữ liệu quan hệ trên PostgreSQL và Supabase, dùng web để hiển thị và thao tác. Mục tiêu là dữ liệu nhất quán, tra cứu nhanh và báo cáo chính xác.”

**Câu chuyển ý:**

> “Sau khi hiểu bài toán và giải pháp, em sẽ bắt đầu với sơ đồ ER và các ký hiệu trước khi đi vào chi tiết.”

## 2. Giải thích ký hiệu ER rồi đi vào chi tiết sơ đồ (2–6 phút)

**SLIDE 03 — Sơ đồ ER tổng quan**

**Lời nói chi tiết:**

> “Trước khi xem chi tiết, em nhớ ba ký hiệu: hình chữ nhật là thực thể, oval là thuộc tính và hình thoi là mối liên kết.”

> “Sơ đồ có tám thực thể và bảy mối liên kết. Em xem tổng quan trước, rồi giải thích từng ký hiệu.”

**Câu chuyển ý:**

> “Em sẽ giải thích kỹ hơn các ký hiệu này trước khi trình bày chi tiết các thực thể và mối liên hệ.”

**SLIDE 04 — Quy ước trên sơ đồ ER**

**Cho xem:** sơ đồ ER trên slide, giữ nguyên ký hiệu `(UQ)` và ảnh nguồn `hinh/so_do_ER.jpg`.

**Lời nói chi tiết:**

> “Thuộc tính gạch chân dùng để định danh bản ghi; oval nét kép thể hiện thuộc tính có nhiều giá trị, như tiện nghi của một phòng.”

> “`(UQ)` nghĩa là giá trị không trùng, ví dụ tên phòng hoặc căn cước, và không nhất thiết là khóa chính. Một, N, M là bản số: một–nhiều hoặc nhiều–nhiều.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã nắm ký hiệu, em sẽ xem chi tiết các thực thể của hệ thống.”

**SLIDE 05 — Các thực thể của hệ thống**

**Lời nói chi tiết:**

> “Tám thực thể gồm phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi, bảo trì và lịch sử giá. Khi chuyển sang mô hình quan hệ, các thông tin này trở thành cột trong bảng.”

> “Ví dụ PhongTro có mã phòng, giá thuê, trạng thái; HopDong có số hợp đồng và ngày bắt đầu. ER mô tả bài toán ở mức khái niệm, còn bảng quan hệ dùng để lưu và truy xuất dữ liệu.”

**Câu chuyển ý:**

> “Tiếp theo, em xem các thực thể được nối với nhau như thế nào.”

**SLIDE 06 — Bản số và các mối liên kết**

**Lời nói chi tiết:**

> “Một–nhiều là một bản ghi liên kết với nhiều bản ghi; nhiều–nhiều là nhiều bản ghi ở cả hai phía.”

> “Thuê giữa phòng và hợp đồng là một–nhiều; tham gia giữa hợp đồng và khách thuê, sử dụng giữa hóa đơn và dịch vụ là nhiều–nhiều. Các quan hệ còn lại được thể hiện trên sơ đồ.”

**Câu chuyển ý:**

> “Từ đây, em xem hai thuộc tính đặc biệt cần chuyển đổi.”

**SLIDE 07 — Thuộc tính đặc biệt và thuộc tính mối liên kết**

**Lời nói chi tiết:**

> “`tien_nghi` là thuộc tính đa trị nên cần bảng riêng để lưu từng tiện nghi. `thoi_han_con_lai` có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại, nên không cần lưu riêng.”

> “`vai_tro` ghi vai trò khách trong hợp đồng; `don_gia_chot` ghi đơn giá lúc lập hóa đơn. Hai thuộc tính này thuộc về mối liên kết.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã hiểu ký hiệu, thực thể, mối liên hệ và thuộc tính đặc biệt, em sẽ lấy phòng P101 làm ví dụ để xem ER biến thành dữ liệu trong các bảng.”

## 3. Ví dụ P101: từ ER đến bảng và khóa (6–9 phút)

**Ghi chú cho người trình bày:** slide 08–11 dùng các khối thông tin và mũi tên sẵn có trên slide. Khi nói “bảng”, em đang nói bảng dữ liệu trong CSDL; không cần mở một bảng Markdown nào khi trình bày.

**SLIDE 08 — Phòng P101: thông tin và tiện nghi**

**Dữ liệu mẫu trong mã nguồn, không phải kết quả truy vấn Supabase:** P101 / Phòng 101; giá 3.000.000 đồng/tháng; tầng 1; diện tích 25 m²; trạng thái Đang thuê. Tiện nghi trong dữ liệu mẫu gồm Máy lạnh, Tủ lạnh, Gác lửng, Bình nóng lạnh và Wifi.

**Lời nói chi tiết:**

> “Em lấy phòng P101 làm ví dụ. Thông tin phòng được gom về một dòng trong `phongtro`: mã P101, tên Phòng 101, giá thuê, tầng, diện tích và trạng thái. `ma_phong = P101` là khóa chính.”

> “Tiện nghi được tách thành các dòng riêng trong `tiennghiphong`, cùng `ma_phong` để biết thuộc phòng nào. Một phòng có nhiều tiện nghi nên không nhét tất cả vào một cột.”

**Câu chuyển ý:**

> “Tiếp theo, em xem hợp đồng HDT-101 được nối với phòng P101 bằng khóa ngoại.”

**SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại**

**Lời nói chi tiết:**

> “Trên mũi tên `hopdong.ma_phong → phongtro.ma_phong`, HDT-101 có `ma_phong = P101`. Đây là khóa ngoại trỏ tới khóa chính của phòng. Một phòng có thể có nhiều hợp đồng, nhưng mỗi hợp đồng thuộc một phòng.”

> “Khi web hiển thị, dữ liệu từ các bảng được ghép lại để thấy một phòng đầy đủ; phía lưu trữ vẫn giữ riêng phòng, tiện nghi và hợp đồng.”

**Nếu thầy hỏi tổng cấu trúc:**

> “Tám thực thể chuyển thành tám bảng chính. Thuộc tính đa trị tiện nghi tạo thêm bảng `tiennghiphong`; hai quan hệ nhiều–nhiều tạo thêm `thamgia` và `sudung`. Tổng cộng là mười một bảng.”

**Câu chuyển ý:**

> “Hai ví dụ này giúp em phân biệt khóa chính và khóa ngoại.”

**SLIDE 10 — Khóa chính và khóa ngoại**

**Lời nói chi tiết:**

> “Khóa chính định danh một dòng, không để trống và không trùng. `ma_phong` là khóa chính của `phongtro`, nên P101 là mã định danh phòng.”

> “Khóa ngoại là cột ở bảng con trỏ tới khóa chính bảng cha. `hopdong.ma_phong` trỏ tới `phongtro.ma_phong`, cho biết HDT-101 thuộc phòng P101 có thật. Khóa chính trả lời ‘dòng này là ai’; khóa ngoại trả lời ‘dòng này thuộc về đâu’.”

**Câu chuyển ý:**

> “Nhờ hai loại khóa này, quan hệ giữa phòng và hợp đồng được giữ đúng.”

### Chốt luồng trước khi sang phần sơ đồ ứng dụng (9–10 phút)

**SLIDE 11 — Vì sao dữ liệu không bị mồ côi**

**Lời nói chi tiết:**

> “Nếu hợp đồng không có phòng thật, liên kết sẽ mất ý nghĩa. Khóa ngoại giữ HDT-101 trỏ tới P101 có thật, giúp dữ liệu giữa các bảng có điểm tham chiếu đúng.”

> “Đến đây em đã qua ER, bảng và khóa. Tiếp theo em xem SQL, sơ đồ web và báo cáo trước khi demo.”

**Câu chuyển ý:**

> “Em sẽ trình bày liên tục các sơ đồ này, rồi mới mở phần thao tác thật.”

## 4. Sơ đồ SQL, web và báo cáo (10–11 phút)

**SLIDE 12 — Demo SQL: JOIN**

**Câu B3 trong `truy_van.sql` — đọc khách, hợp đồng và phòng:**

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

**Lời nói chi tiết:**

> “Trên slide, câu SQL nối khách thuê, hợp đồng và phòng. `thamgia` nối khách với hợp đồng; sau đó hợp đồng nối với phòng qua mã phòng.”

> “Mỗi dòng kết quả cho biết họ tên khách, số hợp đồng, tên phòng và vai trò. SQL ghép dữ liệu để trả lời câu hỏi nghiệp vụ.”

**Câu chuyển ý:**

> “Sau SQL, em xem luồng dữ liệu trên web và Supabase.”

**SLIDE 13 — Web: đăng nhập và đọc dữ liệu**

**Lời nói chi tiết:**

> “Đây là sơ đồ ứng dụng: người dùng đăng nhập, web đọc dữ liệu từ Supabase và PostgreSQL rồi hiển thị. Web là nơi thao tác; Supabase là nơi lưu dữ liệu.”

> “Em chưa mở web ở phần này. Khi demo, em sẽ đọc dữ liệu, thao tác nếu được phép và đọc lại kết quả.”

**Câu chuyển ý:**

> “Tiếp theo là sơ đồ khi dữ liệu được thay đổi.”

**SLIDE 14 — Web: sửa P101 và đọc lại kết quả**

**Lời nói chi tiết:**

> “Đây là sơ đồ dự kiến khi sửa phòng: giao diện gửi yêu cầu, Supabase lưu vào `phongtro`, rồi dữ liệu được đọc lại.”

> “Với P101, giá mẫu 3.000.000 đồng và giá dự kiến 3.500.000 đồng chỉ là minh họa; sơ đồ này chưa chứng minh đã cập nhật Supabase.”

**Câu chuyển ý:**

> “Cuối phần sơ đồ, em xem SQL có thể tạo ra thông tin quản lý nào.”

**SLIDE 15 — Report C1: tỉ lệ lấp đầy phòng**

**Câu C1 trong `truy_van.sql` — chỉ đọc:**

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Dữ liệu mẫu trong dự án, không phải kết quả Supabase thật:** `tong_phong = 20`, `dang_thue = 16`, `trong = 4`, `bao_tri = 0`, `ty_le_lap_day_pct = 80.00`.

**Lời nói chi tiết:**

> “Câu C1 đếm tổng phòng và từng trạng thái, rồi tính tỉ lệ lấp đầy. Với dữ liệu mẫu: 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì; tỉ lệ 80%.”

> “Đây là dữ liệu mẫu. Khi chạy dữ liệu thật, em đọc đúng kết quả và nói rõ dữ liệu nào.”

**Câu chuyển ý:**

> “Từ cùng dữ liệu, em còn có thể tạo các báo cáo khác để phục vụ quản lý.”

**SLIDE 16 — Ý nghĩa report và các report khác**

**Lời nói chi tiết:**

> “Từ dữ liệu, báo cáo có thể cho doanh thu, thu chi, công nợ hoặc bảo trì. Các báo cáo phải được tính từ dữ liệu, không nhập số tay.”

> “Em dùng C1 để đối chiếu sau khi xem web và Supabase. Nếu cùng nguồn dữ liệu, em mới nói hai nơi khớp; nếu dùng dữ liệu mẫu, em nói rõ là minh họa.”

**Câu chuyển ý:**

> “Đến đây em đã xem hết lý thuyết và sơ đồ. Bây giờ em chuyển sang phần demo theo đúng một luồng: SQL đọc dữ liệu, web–Supabase, rồi đối chiếu báo cáo.”

---

# PHẦN B — DEMO SAU KHI ĐÃ TRÌNH CHIẾU HẾT SƠ ĐỒ (11–14 phút)

Mở đúng một luồng: **SQL đọc dữ liệu → web/Supabase → báo cáo**. Không quay lại slide 12–16 và không xen kẽ slide với thao tác thật trong lúc demo.

**Chuẩn bị trước khi demo:**

- Chỉ chạy câu `SELECT` nếu được phép và đã chạy thử; không chạy câu thay đổi dữ liệu và không chạy toàn bộ file cấu trúc database.
- Xác định nguồn dữ liệu: dữ liệu thật trên Supabase hoặc dữ liệu mẫu. Nếu dùng dữ liệu mẫu hoặc ảnh dự phòng, phải nói rõ là minh họa.
- Nếu môi trường chưa sẵn sàng hoặc thao tác không ổn định, chuyển sang ảnh minh họa trong vòng 30 giây và tiếp tục theo mạch, không quay lại lý thuyết.

## 5. SQL đọc dữ liệu (11–12 phút)

**Thao tác:** mở đúng câu B3 đã giới thiệu ở slide 12 nếu được phép. Nếu dữ liệu demo có P101 và HDT-101, chọn đúng dòng đó; nếu không, chọn một dòng có sẵn và nói rõ đang đối chiếu dữ liệu nào.

**Lời nói trước khi chạy:**

> “Em chạy một câu đọc để xem dữ liệu được nối như thế nào. Em chỉ đọc, không thay đổi dữ liệu.”

**Lời nói sau khi chạy:**

> “Em đối chiếu họ tên, hợp đồng, phòng và vai trò trên đúng dòng kết quả. Nếu rỗng, em nói rõ dữ liệu chưa có dòng phù hợp.”

**Nếu dùng dữ liệu mẫu:** nói rõ “đây là dữ liệu minh họa”, không nói kết quả này đã được chạy trên Supabase.

**Câu chuyển ý:**

> “Sau SQL, em mở giao diện để xem dữ liệu được hiển thị như thế nào.”

## 6. Web và Supabase: xem phòng rồi thử thao tác (12–13 phút)

**SLIDE 13–14 đã được trình chiếu trước phần demo; không mở lại hai slide này khi thao tác.**

**Thao tác nếu môi trường thật đã sẵn sàng:** mở màn hình Phòng trọ, tìm P101 và đọc đúng giá đang hiển thị. Chỉ thử sửa giá khi được phép và đã chuẩn bị môi trường demo.

**Lời nói khi xem dữ liệu:**

> “Trên giao diện, em tìm P101. Dữ liệu mẫu có giá 3.000.000 đồng; nếu màn hình thật khác, em đọc đúng giá đang thấy. Web là nơi thao tác, Supabase là nơi lưu dữ liệu.”

**Kịch bản sửa giá chỉ dùng khi đã được phép:** ghi lại giá ban đầu, đổi từ 3.000.000 lên 3.500.000 đồng, lưu rồi mở lại để đọc lại. Giá 3.000.000 → 3.500.000 chỉ là minh họa, chưa được chạy trên Supabase thật trong lượt này.

**Lời nói nếu chưa chạy hoặc có lỗi:**

> “Đây chỉ là kịch bản minh họa từ web đến Supabase. Vì chưa chạy và đọc lại, em chưa khẳng định dữ liệu đã được cập nhật.”

**Lời nói chỉ sau khi đã chạy thành công và đọc lại:**

> “Sau khi lưu và đọc lại, em thấy giá mới hiển thị đúng; lúc đó em mới nói dữ liệu đã được cập nhật.”

**Câu chuyển ý:**

> “Web là nơi thao tác, Supabase là nơi lưu dữ liệu. Tiếp theo em đối chiếu báo cáo.”

## 7. Báo cáo C1 và đối chiếu (13–14 phút)

**Thao tác:** chỉ chạy câu C1 nếu được phép. Nếu web và SQL cùng nguồn dữ liệu, mở trang Tổng quan để so sánh tổng phòng, số đang thuê và tỉ lệ lấp đầy.

**Lời nói khi dùng dữ liệu mẫu:**

> “Với dữ liệu mẫu, C1 cho 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì và tỉ lệ 80%. Đây không phải kết quả Supabase thật.”

**Lời nói khi chạy dữ liệu thật:**

> “Nếu chạy dữ liệu thật, em đọc đúng kết quả và đối chiếu Tổng quan khi hai nơi cùng nguồn. Nếu chưa đọc lại, em không khẳng định hai nơi khớp.”

**Câu chuyển ý:**

> “SQL giúp đọc và thống kê; web và Supabase giúp nhìn thấy và thao tác dữ liệu. Em chốt lại cả mạch.”

---

# PHẦN C — KẾT LUẬN VÀ HỎI ĐÁP (14–20 phút)

## 8. Kết luận (14–15 phút)

**SLIDE 17 — Kết luận tổng quát**

**Lời nói chi tiết:**

> “Tóm lại, ER cho biết đối tượng và quan hệ; bảng lưu dữ liệu; khóa giữ quan hệ; SQL truy vấn và thống kê; web cùng Supabase hiển thị và thao tác dữ liệu.”

> “P101 nối ER, `phongtro`, `tiennghiphong`, HDT-101, câu truy vấn, web và báo cáo C1. Nhóm em kết thúc phần trình bày. Em xin cảm ơn thầy và chuyển sang hỏi đáp.”

## 9. Hỏi đáp (15–20 phút)

**SLIDE 18 — Hỏi đáp và phân công**

Dành khoảng năm phút hỏi đáp để tổng thời lượng khoảng hai mươi phút. Nếu phải rút ngắn phần trình bày, chỉ rút các câu giải thích phụ, giữ nguyên phần đối chiếu và câu kết luận.

### Câu hỏi có thể gặp

**Vì sao tám thực thể lại thành mười một bảng?**

> “Vì thuộc tính tiện nghi cần một bảng riêng và hai quan hệ nhiều–nhiều cần hai bảng trung gian. Tám bảng chính cộng thêm ba bảng này là mười một bảng.”

**Khóa chính và khóa ngoại khác nhau thế nào?**

> “Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ và giữ dữ liệu không bị mồ côi. Ví dụ P101 là mã định danh phòng, còn HDT-101 liên kết với P101 qua khóa ngoại.”

**`JOIN` và `LEFT JOIN` khác nhau thế nào?**

> “`JOIN` chỉ trả về các dòng có khớp ở cả hai bảng. `LEFT JOIN` giữ tất cả dòng ở bảng bên trái, ngay cả khi không có dòng khớp ở bảng bên phải.”

**Vì sao `thoi_han_con_lai` không cần lưu trong bảng?**

> “Đó là thông tin có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại khi truy vấn, nên không cần lưu riêng thành cột.”

**VIEW và report trên cơ sở dữ liệu dùng để làm gì?**

> “VIEW lưu một câu truy vấn để dùng lại. Report là kết quả có ý nghĩa nghiệp vụ, ví dụ doanh thu theo tháng, tỉ lệ lấp đầy phòng hoặc thu chi theo loại phiếu.”

**Web kết nối với cơ sở dữ liệu bằng cách nào?**

> “Web dùng thư viện kết nối Supabase để đọc và gửi dữ liệu; PostgreSQL trên Supabase là nơi lưu dữ liệu nghiệp vụ. Giao diện chỉ hiển thị và gửi thao tác của người dùng.”

**Nếu thầy hỏi về phân quyền theo tài khoản:**

> “Hiện mã nguồn dùng một không gian dữ liệu chung cho các tài khoản đăng nhập; chưa có cột mã người dùng và chính sách hàng để tách dữ liệu theo từng chủ trọ. Đây là hướng phát triển nếu triển khai nhiều chủ trọ thực tế.”

**Nếu thầy hỏi về việc đổi giá P101:**

> “Đó là kịch bản minh họa để giải thích luồng thao tác. Nếu nhóm em chưa chạy trên Supabase thật, em sẽ dùng ảnh hoặc số liệu minh họa và nói rõ chưa xác nhận kết quả thật.”

**Nếu cần nêu phân công:**

> “Nguyễn Quang Thái phụ trách phân tích nghiệp vụ, thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng web. Nguyễn Thị Mỹ Linh phụ trách khảo sát yêu cầu, mô tả ràng buộc, kiểm thử truy vấn, đối chiếu web và chuẩn bị báo cáo, trình bày. Tỷ lệ phân công trên slide là sáu mươi phần trăm và bốn mươi phần trăm.”

---

## Danh sách chuẩn bị để trình bày tự tin

- [ ] Chạy thử toàn bộ kịch bản một lần, đúng thứ tự slide 01–18; ghi lại thời gian từng phần.
- [ ] Giữ phần trình chiếu sơ đồ trước phần demo; khi demo không quay lại slide 12–16 hoặc xen kẽ thao tác thật với slide.
- [ ] Mở web và Supabase trước khi thuyết trình chỉ nếu được phép; kiểm tra đăng nhập, mạng và màn hình phòng; không ghi tài khoản hoặc khóa vào kịch bản.
- [ ] Chuẩn bị ảnh màn hình Phòng trọ P101, ảnh trước/sau nếu có thao tác thật, ảnh kết quả SQL C1 và ảnh Tổng quan. Ghi nhãn “ảnh minh họa” hoặc “dữ liệu mẫu” nếu chưa xác nhận dữ liệu thật.
- [ ] Nếu demo thật không ổn định, chuyển sang ảnh hoặc số liệu minh họa trong vòng 30 giây và tiếp tục theo mạch, không quay lại lý thuyết.
- [ ] Chỉ nói “đã lưu”, “đã khớp” hoặc “đã cập nhật” sau khi đã thực sự chạy và đọc lại kết quả.
- [ ] Giữ báo cáo C1 ở dạng dữ liệu mẫu với các giá trị đã nêu; không trình bày như kết quả database thật khi chưa chạy.

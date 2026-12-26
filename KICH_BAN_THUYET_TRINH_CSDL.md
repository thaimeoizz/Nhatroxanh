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
5. **Không bịa bằng chứng:** dùng đúng dữ liệu trong ảnh đã cung cấp và ghi rõ nguồn. Chỉ nói dữ liệu đã được lưu hoặc hai nơi khớp nhau khi đã thực sự chạy và đọc lại; nếu chưa có bằng chứng đọc lại, chỉ nêu giá đang hiển thị trong ảnh.
6. **Nói tự nhiên, không đọc slide:** mỗi slide có một ý chính nhưng lời nói được viết thành đoạn đủ ý; sau câu chuyển ý mới chuyển slide hoặc mở đúng màn hình cần xem.

---

# PHẦN A — TRÌNH CHIẾU LÝ THUYẾT VÀ SƠ ĐỒ (0–11 phút)

Trình bày liên tục các slide 02–16. Không mở giao diện web hoặc Supabase trong phần này. Slide 12–16 là sơ đồ và câu lệnh minh họa; chưa thực hiện thao tác thật trong phần trình chiếu này.

## 1. Mở đầu: trả lời câu hỏi của cả bài (0–2 phút)

**SLIDE 01 — Bìa trình chiếu**

**Lời nói chi tiết:**

> “Kính thưa thầy, nhóm em trình bày đề tài Nhà Trọ Xanh trong môn Hệ quản trị cơ sở dữ liệu. Hệ thống quản lý phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và bảo trì.”

> “Cả bài chúng ta sẽ cùng trả lời câu hỏi: từ bài toán nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào? Chúng ta sẽ đi theo bốn bước.”

> “Chúng ta sẽ đọc sơ đồ ER và các ký hiệu trước; sau đó chuyển sang bảng; tiếp theo xem SQL, web và cuối cùng đối chiếu báo cáo.”

**Câu chuyển ý:**

> “Trước hết, chúng ta sẽ cùng xem bài toán và giải pháp nhóm em chọn để hiểu mục đích của hệ thống.”

**SLIDE 02 — Dự án, lý do và giải pháp**

**Lời nói chi tiết:**

> “Khi quản lý bằng sổ sách, thông tin phòng, khách và hợp đồng nằm ở nhiều nơi; chủ trọ khó tra cứu và khó đối chiếu doanh thu, công nợ hoặc tỉ lệ lấp đầy.”

> “Giải pháp của nhóm em là lưu dữ liệu quan hệ trên PostgreSQL và Supabase, dùng web để hiển thị và thao tác. Mục tiêu là dữ liệu nhất quán, tra cứu nhanh và báo cáo chính xác.”

**Câu chuyển ý:**

> “Sau khi hiểu bài toán và giải pháp, chúng ta sẽ cùng xem sơ đồ ER và các ký hiệu trước khi đi vào chi tiết.”

## 2. Giải thích ký hiệu ER rồi đi vào chi tiết sơ đồ (2–6 phút)

**SLIDE 03 — Sơ đồ ER tổng quan**

**Lời nói chi tiết:**

> “Trước khi đi vào chi tiết, chúng ta sẽ xem các ký hiệu trước: hình chữ nhật là thực thể, oval là thuộc tính và hình thoi là mối liên kết.”

> “Sơ đồ có tám thực thể và bảy mối liên kết. Chúng ta sẽ xem tổng quan trước, rồi giải thích từng ký hiệu.”

**Câu chuyển ý:**

> “Chúng ta sẽ giải thích kỹ hơn các ký hiệu này trước khi đi vào chi tiết các thực thể và mối liên hệ.”

**SLIDE 04 — Quy ước trên sơ đồ ER**

**Cho xem:** sơ đồ ER trên slide, giữ nguyên ký hiệu `(UQ)` và ảnh nguồn `hinh/so_do_ER.jpg`.

**Lời nói chi tiết:**

> “Thuộc tính gạch chân dùng để định danh bản ghi; oval nét kép thể hiện thuộc tính có nhiều giá trị, như tiện nghi của một phòng.”

> “`(UQ)` nghĩa là giá trị không trùng, ví dụ tên phòng hoặc căn cước, và không nhất thiết là khóa chính. Một, N, M là bản số: một–nhiều hoặc nhiều–nhiều.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã nắm các ký hiệu, chúng ta sẽ xem chi tiết các thực thể của hệ thống.”

**SLIDE 05 — Các thực thể của hệ thống**

**Lời nói chi tiết:**

> “Tám thực thể gồm phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi, bảo trì và lịch sử giá. Khi chuyển sang mô hình quan hệ, các thông tin này trở thành cột trong bảng.”

> “Ví dụ PhongTro có mã phòng, giá thuê, trạng thái; HopDong có số hợp đồng và ngày bắt đầu. ER mô tả bài toán ở mức khái niệm, còn bảng quan hệ dùng để lưu và truy xuất dữ liệu.”

**Câu chuyển ý:**

> “Tiếp theo, chúng ta sẽ xem các thực thể được nối với nhau như thế nào.”

**SLIDE 06 — Bản số và các mối liên kết**

**Lời nói chi tiết:**

> “Một–nhiều là một bản ghi liên kết với nhiều bản ghi; nhiều–nhiều là nhiều bản ghi ở cả hai phía.”

> “Thuê giữa phòng và hợp đồng là một–nhiều; tham gia giữa hợp đồng và khách thuê, sử dụng giữa hóa đơn và dịch vụ là nhiều–nhiều. Các quan hệ còn lại được thể hiện trên sơ đồ.”

**Câu chuyển ý:**

> “Từ đây, chúng ta sẽ xem hai thuộc tính đặc biệt cần chuyển đổi.”

**SLIDE 07 — Thuộc tính đặc biệt và thuộc tính mối liên kết**

**Lời nói chi tiết:**

> “`tien_nghi` là thuộc tính đa trị nên cần bảng riêng để lưu từng tiện nghi. `thoi_han_con_lai` có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại, nên không cần lưu riêng.”

> “`vai_tro` ghi vai trò khách trong hợp đồng; `don_gia_chot` ghi đơn giá lúc lập hóa đơn. Hai thuộc tính này thuộc về mối liên kết.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã hiểu ký hiệu, thực thể, mối liên hệ và thuộc tính đặc biệt, chúng ta sẽ cùng lấy phòng P101 làm ví dụ để xem ER biến thành dữ liệu trong các bảng.”

## 3. Ví dụ P101: từ ER đến bảng và khóa (6–9 phút)

**Ghi chú cho người trình bày:** slide 08–11 dùng các khối thông tin và mũi tên sẵn có trên slide. Khi nói “bảng”, em đang nói bảng dữ liệu trong CSDL; không cần mở một bảng Markdown nào khi trình bày.

**SLIDE 08 — Phòng P101: thông tin và tiện nghi**

**Dữ liệu theo ảnh P101 đã cung cấp:** P101 / Phòng 101; giá đang hiển thị 3.000.000 đồng/tháng; tầng 1; diện tích 25 m²; trạng thái Đang thuê. Các tiện nghi được chọn trong ảnh: Máy lạnh, Bình nóng lạnh và Wifi. Ảnh là bằng chứng giao diện tại thời điểm chụp; mình chưa tự chạy lại Supabase.

**Lời nói chi tiết:**

> “Theo ảnh P101 đã cung cấp, phòng có giá 3.000.000 đồng/tháng, tầng 1, diện tích 25 m² và đang được thuê. Thông tin phòng được gom về một dòng trong `phongtro`; `ma_phong = P101` là khóa chính.”

> “Ảnh cho thấy các tiện nghi được chọn gồm Máy lạnh, Bình nóng lạnh và Wifi. Khi chuyển thành bảng, mỗi tiện nghi được lưu thành một dòng riêng trong `tiennghiphong`, cùng `ma_phong` để biết thuộc phòng nào.”

**Câu chuyển ý:**

> “Tiếp theo, chúng ta sẽ xem hợp đồng HDT-101 được nối với phòng P101 bằng khóa ngoại.”

**SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại**

**Lời nói chi tiết:**

> “Trên mũi tên `hopdong.ma_phong → phongtro.ma_phong`, HDT-101 có `ma_phong = P101`. Đây là khóa ngoại trỏ tới khóa chính của phòng. Một phòng có thể có nhiều hợp đồng, nhưng mỗi hợp đồng thuộc một phòng.”

> “Khi web hiển thị, dữ liệu từ các bảng được ghép lại để thấy một phòng đầy đủ; phía lưu trữ vẫn giữ riêng phòng, tiện nghi và hợp đồng.”

**Nếu thầy hỏi tổng cấu trúc:**

> “Tám thực thể chuyển thành tám bảng chính. Thuộc tính đa trị tiện nghi tạo thêm bảng `tiennghiphong`; hai quan hệ nhiều–nhiều tạo thêm `thamgia` và `sudung`. Tổng cộng là mười một bảng.”

**Câu chuyển ý:**

> “Hai ví dụ này giúp chúng ta phân biệt khóa chính và khóa ngoại.”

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

> “Đến đây, chúng ta đã đi qua ER, bảng và khóa. Tiếp theo, chúng ta sẽ xem SQL, sơ đồ web và báo cáo trước khi demo.”

**Câu chuyển ý:**

> “Chúng ta sẽ trình bày liên tục các sơ đồ này, rồi mới mở phần thao tác thật.”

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

> “Sau SQL, chúng ta sẽ xem luồng dữ liệu trên web và Supabase.”

**SLIDE 13 — Web: đăng nhập và đọc dữ liệu**

**Lời nói chi tiết:**

> “Đây là sơ đồ ứng dụng: người dùng đăng nhập, web đọc dữ liệu từ Supabase và PostgreSQL rồi hiển thị. Web là nơi thao tác; Supabase là nơi lưu dữ liệu.”

> “Chúng ta chưa mở web ở phần này. Khi demo, chúng ta sẽ đọc dữ liệu, thao tác nếu được phép và đọc lại kết quả.”

**Câu chuyển ý:**

> “Tiếp theo là sơ đồ khi dữ liệu được thay đổi.”

**SLIDE 14 — Web: sửa P101 và đọc lại kết quả**

**Lời nói chi tiết:**

> “Đây là sơ đồ dự kiến khi sửa phòng: giao diện gửi yêu cầu, Supabase lưu vào `phongtro`, rồi dữ liệu được đọc lại.”

> “Ảnh P101 đã cung cấp cho thấy giá đang hiển thị là 3.000.000 đồng. Nếu thao tác tương tác đổi sang 3.500.000 đồng, chúng ta chỉ nói đã cập nhật sau khi lưu và đọc lại thành công.”

**Câu chuyển ý:**

> “Cuối phần sơ đồ, chúng ta sẽ xem SQL có thể tạo ra thông tin quản lý nào.”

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

**Kết quả trong ảnh report.png do bạn cung cấp:** `tong_phong = 6`, `dang_thue = 3`, `trong = 3`, `bao_tri = 0`, `ty_le_lap_day_pct = 50.00`. Đây là kết quả trên ảnh SQL Editor; mình chưa tự chạy lại truy vấn.

**Lời nói chi tiết:**

> “Câu C1 đếm tổng phòng và từng trạng thái, rồi tính tỉ lệ lấp đầy. Theo ảnh kết quả đã cung cấp: 6 phòng, 3 đang thuê, 3 trống, 0 bảo trì; tỉ lệ 50%.”

> “Đây là kết quả trên ảnh SQL Editor. Nếu chúng ta chạy lại, chúng ta sẽ đọc đúng kết quả mới và nói rõ nguồn dữ liệu.”

**Câu chuyển ý:**

> “Từ cùng dữ liệu, chúng ta còn có thể tạo các báo cáo khác để phục vụ quản lý.”

**SLIDE 16 — Ý nghĩa report và các report khác**

**Lời nói chi tiết:**

> “Từ dữ liệu, báo cáo có thể cho doanh thu, thu chi, công nợ hoặc bảo trì. Các báo cáo phải được tính từ dữ liệu, không nhập số tay.”

> “Chúng ta dùng C1 để đối chiếu sau khi xem web và Supabase. Nếu cùng nguồn dữ liệu, chúng ta mới nói hai nơi khớp; ảnh SQL Editor chưa chứng minh phần web khớp.”

**Câu chuyển ý:**

> “Đến đây, chúng ta đã xem hết lý thuyết và sơ đồ. Bây giờ, chúng ta sẽ chuyển sang phần demo theo đúng một luồng: SQL đọc dữ liệu, web–Supabase, rồi đối chiếu báo cáo.”

---

# PHẦN B — DEMO SAU KHI ĐÃ TRÌNH CHIẾU HẾT SƠ ĐỒ (11–14 phút)

Mở đúng một luồng: **SQL đọc dữ liệu → web/Supabase → báo cáo**. Không quay lại slide 12–16 và không xen kẽ slide với thao tác thật trong lúc demo.

**Chuẩn bị trước khi demo:**

- Chỉ chạy câu `SELECT` nếu được phép và đã chạy thử; không chạy câu thay đổi dữ liệu và không chạy toàn bộ file cấu trúc database.
- Ưu tiên dữ liệu thật theo ảnh đã cung cấp. Nếu chạy lại và kết quả khác, đọc đúng kết quả mới; nếu dùng ảnh dự phòng, ghi rõ nguồn và không khẳng định đã chạy.
- Nếu môi trường chưa sẵn sàng hoặc thao tác không ổn định, chuyển sang ảnh minh họa trong vòng 30 giây và tiếp tục theo mạch, không quay lại lý thuyết.

## 5. SQL đọc dữ liệu (11–12 phút)

**Thao tác tương tác — chỉ thực hiện nếu được phép:**
1. Mở Supabase SQL Editor và chọn đúng câu B3 đã giới thiệu ở slide 12.
2. Bấm Run một lần; chỉ chạy câu đọc, không thay đổi dữ liệu.
3. Đọc kết quả và chọn dòng P101/HDT-101 nếu có; nếu không, chọn một dòng có sẵn và nói rõ đang đối chiếu dữ liệu nào.
4. Nếu cần đối chiếu web, mở màn hình Khách thuê chỉ khi web và SQL cùng nguồn dữ liệu.

**Lời nói trước khi chạy:**

> “Chúng ta sẽ mở SQL Editor, chạy đúng câu đọc B3 và chỉ đọc dữ liệu, không thay đổi dữ liệu.”

**Lời nói khi đọc kết quả:**

> “Chúng ta sẽ đối chiếu họ tên, hợp đồng, phòng và vai trò trên đúng dòng kết quả. Nếu rỗng, chúng ta sẽ nói rõ dữ liệu chưa có dòng phù hợp.”

**Nếu dùng ảnh thay vì chạy lại:** nói rõ “đây là ảnh kết quả đã cung cấp”, không nói mình vừa chạy truy vấn.

**Câu chuyển ý:**

> “Sau SQL, chúng ta sẽ mở giao diện để xem dữ liệu được hiển thị như thế nào.”

## 6. Web và Supabase: xem phòng rồi thử thao tác (12–13 phút)

**SLIDE 13–14 đã được trình chiếu trước phần demo; không mở lại hai slide này khi thao tác.**

**Thao tác tương tác — chỉ thực hiện nếu được phép:**
1. Mở màn hình Phòng trọ, tìm P101 và mở form chỉnh sửa.
2. Đọc giá đang hiển thị và ghi lại giá trước khi sửa; theo ảnh P101 đã cung cấp là 3.000.000 đồng.
3. Nếu được phép đổi giá, nhập 3.500.000 đồng, bấm lưu và chờ thông báo hoàn tất.
4. Mở lại P101 hoặc tải lại trang để đọc lại giá. Chỉ khẳng định cập nhật khi thấy giá mới.
5. Nếu có lỗi hoặc chưa có ảnh đọc lại, dừng ở giá đang hiển thị và dùng ảnh đã cung cấp; không khẳng định đã lưu.

**Lời nói khi mở form:**

> “Chúng ta sẽ mở P101 để xem thông tin phòng và tiện nghi. Theo hai ảnh đã cung cấp, giá đang hiển thị là 3.000.000 đồng; các tiện nghi được chọn gồm Máy lạnh, Bình nóng lạnh và Wifi.”

**Lời nói trước khi sửa giá:**

> “Chúng ta sẽ thử đổi giá từ 3.000.000 lên 3.500.000 đồng nếu môi trường demo được phép. Chúng ta sẽ đọc lại sau khi lưu.”

**Lời nói sau khi đọc lại thành công:**

> “Sau khi lưu và đọc lại, chúng ta sẽ thấy giá mới hiển thị đúng; lúc đó chúng ta mới nói dữ liệu đã được cập nhật.”

**Lời nói nếu chưa chạy hoặc có lỗi:**

> “Hiện chúng ta chỉ xác nhận giá 3.000.000 đồng trên ảnh đã cung cấp. Chúng ta chưa khẳng định đã cập nhật Supabase vì chưa có kết quả đọc lại.”

**Câu chuyển ý:**

> “Web là nơi thao tác, Supabase là nơi lưu dữ liệu. Tiếp theo, chúng ta sẽ đối chiếu báo cáo.”

## 7. Báo cáo C1 và đối chiếu (13–14 phút)

**Thao tác tương tác — chỉ thực hiện nếu được phép:**
1. Mở SQL Editor, chọn câu C1 đã giới thiệu ở slide 15 và bấm Run.
2. Đọc kết quả; theo ảnh report.png đã cung cấp là 6 tổng phòng, 3 đang thuê, 3 trống, 0 bảo trì và tỉ lệ 50.00%.
3. Nếu web và SQL cùng nguồn dữ liệu, mở trang Tổng quan để đối chiếu; nếu không, chỉ nêu kết quả SQL trên ảnh.

**Lời nói trước khi chạy:**

> “Chúng ta sẽ chạy câu C1 để tính tỉ lệ lấp đầy từ dữ liệu phòng.”

**Lời nói khi đọc kết quả theo ảnh:**

> “Theo ảnh kết quả đã cung cấp, C1 cho 6 phòng, 3 đang thuê, 3 trống, 0 bảo trì và tỉ lệ 50%.”

**Lời nói nếu chạy lại:**

> “Nếu kết quả chạy lại khác, chúng ta sẽ đọc đúng kết quả mới và nói rõ nguồn dữ liệu.”

**Lời nói khi đối chiếu web:**

> “Nếu web và SQL cùng nguồn, chúng ta sẽ đối chiếu trang Tổng quan; nếu chưa đối chiếu, chúng ta không khẳng định hai nơi khớp.”

**Câu chuyển ý:**

> “SQL giúp đọc và thống kê; web và Supabase giúp nhìn thấy và thao tác dữ liệu. Chúng ta sẽ chốt lại cả mạch.”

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

**Kết quả C1 lấy từ đâu?**

> “Theo ảnh SQL Editor đã cung cấp: 6 phòng, 3 đang thuê, 3 trống, 0 bảo trì và tỉ lệ 50%. Nếu chạy lại, chúng ta sẽ đọc đúng kết quả mới.”

**Web kết nối với cơ sở dữ liệu bằng cách nào?**

> “Web dùng thư viện kết nối Supabase để đọc và gửi dữ liệu; PostgreSQL trên Supabase là nơi lưu dữ liệu nghiệp vụ. Giao diện chỉ hiển thị và gửi thao tác của người dùng.”

**Nếu thầy hỏi về phân quyền theo tài khoản:**

> “Hiện mã nguồn dùng một không gian dữ liệu chung cho các tài khoản đăng nhập; chưa có cột mã người dùng và chính sách hàng để tách dữ liệu theo từng chủ trọ. Đây là hướng phát triển nếu triển khai nhiều chủ trọ thực tế.”

**Nếu thầy hỏi về việc đổi giá P101:**

> “Ảnh P101 hiện cho thấy giá 3.000.000 đồng. Nếu chưa có ảnh đọc lại sau khi sửa, chúng ta chỉ nói giá đang hiển thị, chưa khẳng định đã cập nhật Supabase.”

**Nếu cần nêu phân công:**

> “Nguyễn Quang Thái phụ trách phân tích nghiệp vụ, thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng web. Nguyễn Thị Mỹ Linh phụ trách khảo sát yêu cầu, mô tả ràng buộc, kiểm thử truy vấn, đối chiếu web và chuẩn bị báo cáo, trình bày. Tỷ lệ phân công trên slide là sáu mươi phần trăm và bốn mươi phần trăm.”

---

## Danh sách chuẩn bị để trình bày tự tin

- [ ] Chạy thử toàn bộ kịch bản một lần, đúng thứ tự slide 01–18; ghi lại thời gian từng phần.
- [ ] Giữ phần trình chiếu sơ đồ trước phần demo; khi demo không quay lại slide 12–16 hoặc xen kẽ thao tác thật với slide.
- [ ] Mỗi bước SQL, web và báo cáo đều có chú thích “Thao tác tương tác” kèm lời nói trước, khi đọc kết quả và sau thao tác.
- [ ] Mở web và Supabase trước khi thuyết trình chỉ nếu được phép; kiểm tra đăng nhập, mạng và màn hình phòng; không ghi tài khoản hoặc khóa vào kịch bản.
- [ ] Chuẩn bị ảnh màn hình Phòng trọ P101, ảnh trước/sau nếu có thao tác thật, ảnh kết quả SQL C1 và ảnh Tổng quan. Che thông tin cá nhân trong ảnh P101 trước khi trình chiếu hoặc chia sẻ; ghi rõ nguồn từng ảnh.
- [ ] Nếu demo thật không ổn định, chuyển sang ảnh hoặc số liệu minh họa trong vòng 30 giây và tiếp tục theo mạch, không quay lại lý thuyết.
- [ ] Chỉ nói “đã lưu”, “đã khớp” hoặc “đã cập nhật” sau khi đã thực sự chạy và đọc lại kết quả.
- [ ] Ghi rõ nguồn kết quả C1 theo ảnh report.png; nếu chạy lại, cập nhật theo kết quả mới và không khẳng định web khớp khi chưa đối chiếu.

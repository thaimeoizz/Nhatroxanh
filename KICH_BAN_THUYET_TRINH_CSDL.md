# KỊCH BẢN THUYẾT TRÌNH CHI TIẾT: NHÀ TRỌ XANH

**Bản đầy đủ — nói chậm, đủ ý**

**Thời lượng:** 0–2 phút mở đầu · 2–6 phút ký hiệu và sơ đồ ER · 6–9 phút ví dụ chuyển ER sang bảng và khóa · 9–10 phút chốt và chuyển demo · 10–15 phút SQL, web và báo cáo.

**Câu hỏi dẫn cả bài:** Từ bài toán quản lý nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào?

**Thông điệp chốt:** ER cho biết dữ liệu cần gì; bảng quan hệ giúp lưu dữ liệu có trật tự; SQL giúp đọc và thống kê; web và Supabase giúp người dùng nhìn thấy và thao tác dữ liệu.

**Bản đồ 18 slide:** 01 bìa · 02 bài toán · 03–07 ký hiệu và sơ đồ ER · 08–11 ví dụ phòng, hợp đồng và khóa · 12 SQL · 13–14 web · 15–16 báo cáo · 17 kết luận · 18 hỏi đáp.

**Cách sử dụng kịch bản:** Các nhãn `SLIDE 01–18` là chú thích, không đọc khi thuyết trình. Phần lời nói trong dấu ngoặc kép là nội dung nói. Phần thao tác, ghi chú và danh sách chuẩn bị chỉ để người trình bày sử dụng. Sau mỗi đoạn, dừng khoảng 1–2 giây; câu chuyển ý được nói chậm và rõ ràng.

## Nguyên tắc để bài thuyết trình tốt nhất

1. **Một ví dụ xuyên suốt:** sau khi đã giải thích ER, dùng một ví dụ phòng cụ thể từ bảng đến SQL, web và báo cáo; không chuyển sang nhiều ví dụ rời rạc.
2. **Lý thuyết trước, demo sau:** trình bày hết phần ER và các bảng trước, rồi mới mở web thật. Trong lúc demo không quay lại giải thích lý thuyết.
3. **Mỗi bước có ba phần:** nhìn thấy gì trên màn hình, giải thích ý nghĩa, đối chiếu với một chỗ tương ứng. Không chỉ đọc tên bảng hoặc câu SQL.
4. **UQ chỉ nằm ở phần đọc sơ đồ ER:** giữ `(UQ)` trên ảnh ER và giải thích ký hiệu ở slide 04; phần sau tập trung vào ứng dụng, không đi sâu các ràng buộc kỹ thuật.
5. **Không bịa bằng chứng:** ví dụ đổi giá phòng là kịch bản minh họa. Chỉ nói dữ liệu đã được lưu hoặc hai nơi khớp nhau khi đã thực sự chạy và đọc lại. Nếu chưa chạy, dùng ảnh hoặc bảng minh họa được ghi rõ là mẫu.
6. **Nói tự nhiên, không đọc slide:** mỗi slide có một ý chính nhưng lời nói được viết thành đoạn đủ ý; sau câu chuyển ý mới chuyển slide và mở đúng màn hình cần xem.

---

# PHẦN A — LÝ THUYẾT VÀ SƠ ĐỒ (0–10 phút)

Trình bày liên tục các slide 02–11. Không mở giao diện thật trong phần này.

## 1. Mở đầu: trả lời câu hỏi của cả bài (0–2 phút)

**SLIDE 01 — Bìa trình chiếu**

**Lời nói chi tiết:**

> “Kính thưa thầy, nhóm em trình bày đề tài Nhà Trọ Xanh trong môn Hệ quản trị cơ sở dữ liệu. Hệ thống được xây dựng để quản lý một khu nhà trọ, gồm phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và sự cố bảo trì.”

> “Cả bài em sẽ đi theo một câu hỏi: từ bài toán quản lý nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào? Em sẽ đi theo bốn bước để mọi người dễ theo dõi.”

> “Em sẽ đọc sơ đồ ER và các ký hiệu trước; sau đó chuyển các thực thể và mối liên hệ thành bảng; tiếp theo demo SQL và web; cuối cùng đối chiếu report C1.”

**Câu chuyển ý:**

> “Trước hết, em nói rõ bài toán và giải pháp nhóm em chọn để người nghe hiểu mục đích của hệ thống.”

**SLIDE 02 — Dự án, lý do và giải pháp**

**Lời nói chi tiết:**

> “Vấn đề cụ thể là khi quản lý bằng sổ sách, thông tin phòng, khách và hợp đồng nằm ở nhiều nơi; chủ trọ khó tra cứu nhanh và khó đối chiếu doanh thu, công nợ hoặc tỉ lệ lấp đầy phòng.”

> “Giải pháp của nhóm em là lưu dữ liệu quan hệ trên PostgreSQL và Supabase, đồng thời dùng giao diện web để hiển thị và thao tác. Mục tiêu là dữ liệu được lưu nhất quán, tra cứu nhanh và khai thác được phục vụ quản lý.”

**Câu chuyển ý:**

> “Sau khi hiểu bài toán và giải pháp, em sẽ bắt đầu với sơ đồ ER và các ký hiệu trước khi đi vào chi tiết.”

## 2. Giải thích ký hiệu ER rồi đi vào chi tiết sơ đồ (2–6 phút)

**SLIDE 03 — Sơ đồ ER tổng quan**

**Lời nói chi tiết:**

> “Trước khi đi vào chi tiết, em sẽ đọc các ký hiệu trên sơ đồ ER. Hình chữ nhật là thực thể, oval là thuộc tính và hình thoi là mối liên kết; đây là ba ký hiệu cơ bản để người nghe hình dung sơ đồ.”

> “Sau khi nắm ba ký hiệu này, em sẽ xem toàn bộ sơ đồ gồm tám thực thể và bảy mối liên kết, rồi đi vào từng phần.”

**Câu chuyển ý:**

> “Em sẽ giải thích kỹ hơn các ký hiệu này trước khi trình bày chi tiết các thực thể và mối liên hệ.”

**SLIDE 04 — Quy ước trên sơ đồ ER**

**Cho xem:** ảnh `hinh/so_do_ER.jpg`, giữ nguyên ký hiệu `(UQ)` trên sơ đồ.

**Lời nói chi tiết:**

> “Thuộc tính được gạch chân dùng để định danh bản ghi; oval nét kép thể hiện thuộc tính có nhiều giá trị. Ký hiệu `(UQ)` trên sơ đồ nghĩa là giá trị không được trùng, ví dụ tên phòng hoặc số căn cước; nó không nhất thiết là khóa chính.”

> “Các chữ một, N và M là bản số của mối liên kết, cho biết một–nhiều hoặc nhiều–nhiều. Em sẽ dùng các ký hiệu này để đọc sơ đồ trước khi xem chi tiết từng thực thể.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã nắm ký hiệu, em sẽ xem chi tiết các thực thể của hệ thống.”

**SLIDE 05 — Các thực thể của hệ thống**

**Lời nói chi tiết:**

> “Tám thực thể bao gồm phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi, bảo trì và lịch sử giá. Mỗi thực thể có những thông tin riêng; khi chuyển sang mô hình quan hệ, các thông tin đó trở thành các cột trong bảng.”

> “Ví dụ PhongTro có mã phòng, giá thuê, trạng thái; HopDong có số hợp đồng và ngày bắt đầu. Sơ đồ ER đang mô tả bài toán ở mức khái niệm, còn bảng quan hệ là cách tổ chức dữ liệu để lưu trữ và truy xuất.”

**Câu chuyển ý:**

> “Tiếp theo, em xem các thực thể được nối với nhau như thế nào.”

**SLIDE 06 — Bản số và các mối liên kết**

**Lời nói chi tiết:**

> “Một–nhiều là một bản ghi liên kết với nhiều bản ghi; nhiều–nhiều là nhiều bản ghi ở cả hai phía liên kết với nhau.”

> “Ví dụ, một phòng có thể có nhiều hợp đồng theo thời gian, còn một hợp đồng có thể có nhiều khách tham gia. Sơ đồ còn có các quan hệ về hóa đơn, dịch vụ, thu chi, bảo trì và lịch sử giá; em sẽ không đọc hết mà tập trung vào các quan hệ này để chuẩn bị cho ví dụ cụ thể sau.”

**Câu chuyển ý:**

> “Từ đây, em xem hai thuộc tính đặc biệt cần chuyển đổi.”

**SLIDE 07 — Thuộc tính đặc biệt và thuộc tính mối liên kết**

**Lời nói chi tiết:**

> “Một phòng có nhiều tiện nghi nên `tien_nghi` là thuộc tính đa trị; khi chuyển sang bảng, em cần tách thành bảng riêng để mỗi tiện nghi có thể được lưu và truy vấn riêng. Ngược lại, `thoi_han_con_lai` có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại, nên không cần lưu riêng thành cột.”

> “`vai_tro` ghi vai trò khách trong hợp đồng; `don_gia_chot` ghi đơn giá lúc lập hóa đơn.”

**Câu chuyển ý:**

> “Bây giờ, sau khi đã hiểu ký hiệu, thực thể và mối liên hệ, em sẽ lấy một ví dụ cụ thể là phòng P101 để xem ER biến thành dữ liệu trong các bảng.”

## 3. Hành trình của P101: từ ER đến bảng và khóa (6–9 phút)

**SLIDE 08 — Phòng P101: thông tin và tiện nghi**

**Cách dẫn dắt:** bắt đầu bằng câu hỏi “Phòng P101 gồm thông tin gì?”, rồi chỉ vào bảng `phongtro`; tiếp theo hỏi “Tiện nghi lưu ở đâu?” và chỉ vào `tiennghiphong`.

**Dữ liệu minh họa:** các giá trị dưới đây lấy từ dữ liệu mẫu trong mã nguồn, không phải kết quả truy vấn Supabase thật. Giá thuê tính bằng đồng/tháng, diện tích tính bằng m².

**Bảng 1 — hồ sơ chính của P101 trong `phongtro`:**

| ma_phong | ten_phong | gia_thue | tang | dien_tich | trang_thai |
|---|---|---:|---:|---:|---|
| P101 | Phòng 101 | 3000000 | 1 | 25 | Đang thuê |

**Bảng 2 — các dòng tiện nghi của P101 trong `tiennghiphong`:**

| ma_phong | tien_nghi |
|---|---|
| P101 | Máy lạnh |
| P101 | Tủ lạnh |
| P101 | Gác lửng |
| P101 | Bình nóng lạnh |
| P101 | Wifi |

**Lời nói chi tiết:**

> “Hãy tưởng tượng P101 là một hồ sơ phòng. Câu hỏi đầu tiên là phòng này gồm thông tin gì? Trên bảng `phongtro`, em thấy một dòng cho P101: tên phòng, giá thuê, tầng, diện tích và trạng thái. `ma_phong = P101` là khóa chính để định danh hồ sơ phòng.”

> “Câu hỏi thứ hai là tiện nghi lưu ở đâu? Một phòng có nhiều tiện nghi, nên mỗi tiện nghi là một dòng riêng trong `tiennghiphong`, cùng với `ma_phong = P101`. Như các trang con của một hồ sơ, các dòng này gắn với đúng phòng P101.”

**Câu chuyển ý:**

> “Bây giờ em sẽ trả lời câu hỏi thứ ba: hợp đồng HDT-101 liên kết với phòng P101 như thế nào?”

**SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại**

**Cách dẫn dắt:** hỏi “Hợp đồng HDT-101 liên kết với phòng như thế nào?”, rồi chỉ vào cột `ma_phong` trong `hopdong` và mũi tên tới `phongtro`.

**Bảng 3 — hợp đồng HDT-101:**

| so_hop_dong | ma_phong |
|---|---|
| HDT-101 | P101 |

**Mũi tên quan hệ:** `hopdong.ma_phong → phongtro.ma_phong`

**Lời nói chi tiết:**

> “Câu hỏi thứ ba là hợp đồng HDT-101 liên kết với phòng như thế nào? Trong bảng `hopdong`, dòng HDT-101 có `ma_phong = P101`. Mũi tên `hopdong.ma_phong → phongtro.ma_phong` cho biết hợp đồng này đang trỏ tới hồ sơ phòng P101.”

> “Một phòng có thể có nhiều hợp đồng theo thời gian, nhưng mỗi hợp đồng phải thuộc một phòng. Khi hiển thị trên web, dữ liệu được ghép lại để người dùng thấy một phòng đầy đủ, thay vì phải nhìn từng bảng riêng.”

**Nếu thầy hỏi tổng cấu trúc:**

> “Tám bảng chính thêm bảng tiện nghi và hai bảng trung gian cho hai quan hệ nhiều–nhiều, tổng cộng mười một bảng.”

**Câu chuyển ý:**

> “Ba câu hỏi vừa rồi đã nối ER với bảng. Tiếp theo, em sẽ chốt khóa chính và khóa ngoại bằng chính ví dụ này.”

**SLIDE 10 — Khóa chính và khóa ngoại**

**Cách dẫn dắt:** dùng lại ba bảng vừa xem; chỉ vào `ma_phong` trong `phongtro`, rồi chỉ vào `ma_phong` trong `hopdong` để thấy hai vai trò khác nhau.

**Lời nói chi tiết:**

> “Khóa chính là ‘tên định danh’ của một dòng: trong `phongtro`, `ma_phong = P101` cho biết đây là hồ sơ của phòng P101, không bị nhầm với phòng khác.”

> “Khóa ngoại là ‘liên kết’ từ bảng con tới bảng cha: trong `hopdong`, `ma_phong = P101` cho biết HDT-101 thuộc phòng P101 có thật. Nói theo phép so sánh, khóa chính là mã của hồ sơ, còn khóa ngoại là đường dẫn tới hồ sơ đó.”

**Câu chuyển ý:**

> “Khóa chính trả lời ‘dòng này là ai’, khóa ngoại trả lời ‘dòng này thuộc về đâu’.”

### Chốt luồng và chuyển sang demo (9–10 phút)

**SLIDE 11 — Vì sao dữ liệu không bị mồ côi**

**Cách chốt:** nhắc lại ba lớp **ER → bảng → web** bằng chính hành trình của P101, chưa mở web thật.

**Lời nói chi tiết:**

> “Nhìn lại hành trình của P101: trên ER, phòng và hợp đồng là hai thực thể liên kết; trong bảng, `phongtro` lưu hồ sơ phòng, `tiennghiphong` lưu tiện nghi và `hopdong` lưu liên kết tới phòng; khi hiển thị trên web, các dữ liệu này được ghép lại thành một phòng đầy đủ.”

> “Nếu hợp đồng không có phòng thật, liên kết sẽ mất ý nghĩa. Khóa ngoại giữ cho HDT-101 luôn trỏ tới P101 có thật. Trước khi demo, em chỉ cần nhớ luồng: dữ liệu được lưu, được đọc và được hiển thị.”

**Câu chuyển ý:**

> “Lý thuyết đã xong. Bây giờ em mở phần thực hành: SQL, web và báo cáo.”

---

# PHẦN B — DEMO VÀ ĐỐI CHIẾU (10–15 phút)

Mở đúng một luồng: **SQL đọc dữ liệu → web thật → báo cáo**. Không quay lại các slide lý thuyết trong lúc demo.

## 4. SQL: nối dữ liệu để xem P101 và HDT-101 (10–11 phút 30)

**SLIDE 12 — Demo SQL: JOIN**

**Chuẩn bị:** Chỉ chạy câu `SELECT` nếu đã được phép và đã chạy thử. Không chạy câu thay đổi dữ liệu. Dùng câu B3 trong `truy_van.sql`; nếu dữ liệu demo có P101 và HDT-101 thì chọn đúng dòng đó, nếu không thì chọn một dòng có sẵn và nói rõ đang đối chiếu dữ liệu nào.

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

**Lời nói trước khi chạy:**

> “Trước khi mở web, em dùng một câu đọc để xem phòng và hợp đồng được nối thế nào. Nếu dữ liệu demo có P101 và HDT-101, em sẽ chọn đúng dòng đó để cả lớp theo dõi.”

**Lời nói giải thích từng phần:**

> “Bảng khách thuê được nối với bảng trung gian `thamgia` theo mã khách; sau đó nối hợp đồng theo số hợp đồng và phòng theo mã phòng. Một dòng kết quả cho biết khách, hợp đồng, phòng và vai trò của khách.”

> “Nếu có nhiều dòng, em chọn P101/HDT-101 nếu dữ liệu demo có; nếu không, chọn một dòng có sẵn.”

**Lời nói sau khi chạy:**

> “Em đối chiếu họ tên, phòng và vai trò với màn hình Khách thuê trên web thật. Nếu kết quả rỗng, em nói đúng dữ liệu hiện có, không bịa kết quả.”

**Bảng minh họa, không phải bằng chứng database thật:**

| ho_ten | so_hop_dong | ten_phong | vai_tro |
|---|---|---|---|
| Nguyễn Văn A | HDT-101 | Phòng 101 | Khách chính |

**Thao tác đối chiếu:** mở màn hình Khách thuê trên web thật và so sánh một dòng với kết quả SQL **chỉ khi web và SQL cùng nguồn dữ liệu**.

**Câu chuyển ý:**

> “Câu SQL cho thấy dữ liệu được nối ra sao. Tiếp theo, em mở web thật để xem P101.”

## 5. Web thật: xem P101 rồi thử thay đổi giá (11 phút 30–13 phút 30)

**SLIDE 13 — Web: mở trang quản lý và xem dữ liệu**

**Thao tác:** sau khi hết phần lý thuyết, mở website thật và đăng nhập nếu cần. Tìm phòng P101 trên màn hình phòng trọ. Không đọc mã nguồn.

**Lời nói chi tiết:**

> “Đây là giao diện quản lý. Sau khi đăng nhập, giao diện lấy dữ liệu từ Supabase và hiển thị danh sách phòng. Em sẽ tìm phòng P101 để xem giá thuê hiện tại và thông tin phòng đang được hiển thị như thế nào.”

> “Nếu đây là dữ liệu mẫu, giá là 3.000.000 đồng; nếu dữ liệu thật khác, em đọc đúng giá đang thấy.”

> “Giao diện là nơi người dùng nhìn và thao tác; Supabase là nơi lưu dữ liệu.”

**Câu chuyển ý:**

> “Em sẽ thử đổi giá P101 từ 3.000.000 lên 3.500.000 đồng nếu môi trường demo đã sẵn sàng.”

**SLIDE 14 — Web: sửa P101 và đọc lại kết quả**

**Kịch bản chạy thử — không phải kết quả đã có:**

1. Ghi lại giá P101 đang hiển thị và chụp ảnh trước nếu có.
2. Mở P101 → **Sửa** → đổi giá từ **3.000.000** thành **3.500.000 đồng** → **Lưu thay đổi**.
3. Chờ thông báo đồng bộ. Mở lại P101 hoặc tải lại trang để đọc lại giá.
4. Nếu có lỗi đồng bộ, dừng demo thật và chuyển sang ảnh hoặc bảng minh họa đã ghi rõ là mẫu.

**Luồng cần nói, không phải bằng chứng đã chạy:**

```text
WEB: P101 3.000.000 → 3.500.000
  → gửi yêu cầu đồng bộ
SUPABASE: bảng phongtro, dòng ma_phong = P101
  → đọc lại dữ liệu
WEB: hiển thị giá mới nếu đồng bộ thành công
```

**Lời nói chi tiết:**

> “Khi bấm lưu, giao diện cập nhật màn hình và gửi yêu cầu đồng bộ tới Supabase. Thông tin phòng thuộc bảng `phongtro`; tiện nghi vẫn được gắn theo mã phòng P101.”

> “Sau khi đồng bộ thành công, mở lại P101 sẽ thấy giá 3.500.000 đồng nếu giá ban đầu là 3.000.000. Đây là kịch bản minh họa; nếu chưa chạy, em không nói rằng dữ liệu đã được lưu.”

> “Nếu có lỗi, em nói rõ lỗi và chuyển sang ảnh minh họa, không khẳng định đã cập nhật Supabase.”

**Bảng trước–sau để trình bày:**

| Trước (dữ liệu mẫu) | Thao tác dự kiến | Sau (chỉ xác nhận khi đã đọc lại) |
|---|---|---|
| P101: 3.000.000 đồng | Sửa giá và lưu | P101: 3.500.000 đồng |

**Câu chuyển ý:**

> “Từ thao tác trên P101, em thấy web là nơi thao tác và Supabase là nơi lưu dữ liệu. Tiếp theo, em xem báo cáo.”

**Ghi chú kỹ thuật nếu thầy hỏi mã nguồn, không đọc:** kết nối ở `src/supabase.ts`; đọc và ghi dữ liệu ở `src/services/supabaseRepository.ts`; luồng trạng thái ở `src/context/RentalContext.tsx`.

## 6. Báo cáo: từ dữ liệu đến thông tin quản lý (13 phút 30–14 phút 30)

**SLIDE 15 — Report C1: tỉ lệ lấp đầy phòng**

**Chạy nếu được phép:** chỉ một câu đọc; không chạy các câu thay đổi dữ liệu.

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Kết quả mẫu từ dữ liệu trong dự án, không phải kết quả Supabase thật:**

| tong_phong | dang_thue | trong | bao_tri | ty_le_lap_day_pct |
|---:|---:|---:|---:|---:|
| 20 | 16 | 4 | 0 | 80.00 |

**Lời nói chi tiết:**

> “Sau khi thấy cách nối dữ liệu bằng JOIN, em lấy report C1 để thấy SQL không chỉ nối dữ liệu mà còn tổng hợp thành thông tin quản lý. Câu này đếm tổng phòng, phòng đang thuê, trống và bảo trì rồi tính tỉ lệ lấp đầy. Với dữ liệu mẫu: 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì; tỉ lệ 80%.”

> “Bảng này chỉ minh họa; khi chạy dữ liệu thật, em đọc đúng kết quả và nói rõ dữ liệu nào.”

**Thao tác đối chiếu:** nếu web và SQL cùng nguồn dữ liệu, mở trang Tổng quan và so sánh tổng phòng, số đang thuê và tỉ lệ lấp đầy.

> “Nếu web và SQL cùng nguồn dữ liệu, em mở Tổng quan để đối chiếu tổng phòng, số đang thuê và tỉ lệ. Nếu web dùng dữ liệu mẫu hoặc cục bộ, em không khẳng định hai nơi khớp.”

**Câu chuyển ý:**

> “JOIN trả lời ‘khách thuộc phòng nào’; C1 trả lời ‘có bao nhiêu phòng đang thuê’.”

**SLIDE 16 — Ý nghĩa report và các report khác**

**Lời nói chi tiết:**

> “Từ cùng dữ liệu, phần report khả dĩ còn có thể cho doanh thu, thu chi, công nợ hoặc tình trạng bảo trì. Điểm quan trọng là các báo cáo này phải xuất phát từ dữ liệu, không phải nhập số tay.”

> “Với P101, thay đổi giá có thể ảnh hưởng báo cáo liên quan; Tổng quan cho biết nhanh tình trạng phòng.”

**Câu chuyển ý:**

> “Vậy nhóm em đã đi từ một sơ đồ đến một hệ thống có thể nhìn và thao tác.”

## 7. Kết luận (14 phút 30–15 phút)

**SLIDE 17 — Kết luận tổng quát**

**Lời nói chi tiết:**

> “Tóm lại, ER cho biết các đối tượng và quan hệ; bảng quan hệ lưu dữ liệu có trật tự; khóa giúp giữ quan hệ; SQL giúp truy vấn và thống kê; web cùng Supabase giúp người dùng nhìn thấy và thao tác dữ liệu.”

> “P101 tóm được cả mạch: từ ER, dòng `phongtro`, HDT-101, câu truy vấn, màn hình web và báo cáo.”

> “Nhóm em kết thúc ở đây. Em xin cảm ơn thầy và chuyển sang hỏi đáp.”

---

# PHẦN C — HỎI ĐÁP

**SLIDE 18 — Hỏi đáp và phân công**

Dành khoảng năm phút hỏi đáp nếu trình bày đủ 15 phút, hoặc tám phút nếu rút gọn xuống 12 phút.

## Câu hỏi có thể gặp

**Vì sao tám thực thể lại thành mười một bảng?**

> “Vì thuộc tính tiện nghi cần một bảng riêng và hai quan hệ nhiều–nhiều cần hai bảng trung gian. Tám bảng chính cộng thêm ba bảng này là mười một bảng.”

**Khóa chính và khóa ngoại khác nhau thế nào?**

> “Khóa chính định danh một dòng trong bảng của nó. Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ và giữ dữ liệu không bị mồ côi. Ví dụ P101 là khóa chính, còn HDT-101 liên kết với P101 qua khóa ngoại.”

**`JOIN` và `LEFT JOIN` khác nhau thế nào?**

> “`JOIN` chỉ trả về các dòng có khớp ở cả hai bảng. `LEFT JOIN` giữ tất cả dòng ở bảng bên trái, ngay cả khi không có dòng khớp ở bảng bên phải.”

**Vì sao `thoi_han_con_lai` không cần lưu trong bảng?**

> “Đó là thông tin có thể tính từ ngày kết thúc hợp đồng và ngày hiện tại khi truy vấn, nên không cần lưu riêng thành cột.”

**VIEW và report trên cơ sở dữ liệu dùng để làm gì?**

> “VIEW lưu một câu truy vấn để dùng lại. Report là kết quả có ý nghĩa nghiệp vụ, ví dụ doanh thu theo tháng, tỉ lệ lấp đầy phòng hoặc thu chi theo loại phiếu.”

**Web kết nối với cơ sở dữ liệu bằng cách nào?**

> “Web dùng thư viện kết nối Supabase để đọc và gửi dữ liệu; tầng truy xuất dữ liệu ánh xạ kết quả sang giao diện React. PostgreSQL trên Supabase là nơi lưu dữ liệu nghiệp vụ.”

**Express có phải là backend xử lý cơ sở dữ liệu không?**

> “Trong mã nguồn hiện tại, Express chủ yếu phục vụ giao diện và endpoint sức khỏe. Các thao tác đọc ghi dữ liệu đi qua Supabase từ trình duyệt, không đi qua một API cơ sở dữ liệu riêng của Express.”

**Firebase Auth và Supabase có cùng vai trò không?**

> “Firebase Auth dùng để đăng nhập Google và xác định người dùng. Supabase PostgreSQL dùng để lưu dữ liệu phòng, khách, hợp đồng, hóa đơn và các dữ liệu nghiệp vụ khác.”

**Nếu thầy hỏi về phân quyền theo tài khoản:**

> “Hiện mã nguồn dùng một không gian dữ liệu chung cho các tài khoản đăng nhập; chưa có cột mã người dùng và chính sách hàng để tách dữ liệu theo từng chủ trọ. Đây là hướng phát triển nếu triển khai nhiều chủ trọ thực tế.”

**Nếu thầy hỏi về việc đổi giá P101:**

> “Đó là kịch bản minh họa để giải thích luồng thao tác. Nếu nhóm em chưa chạy trên Supabase thật, em sẽ dùng ảnh hoặc bảng minh họa và nói rõ chưa xác nhận kết quả thật.”

**Nếu cần nêu đóng góp:** Nguyễn Quang Thái phụ trách thiết kế ER, chuyển sang mô hình quan hệ, viết SQL và xây dựng hệ thống; Nguyễn Thị Mỹ Linh phụ trách khảo sát, mô tả ràng buộc, kiểm thử và chuẩn bị báo cáo/trình bày. Có thể giữ tỷ lệ đóng góp theo phân công đã thống nhất trong hồ sơ.

---

## Danh sách chuẩn bị để trình bày tự tin

- [ ] Chạy thử toàn bộ kịch bản một lần, đúng thứ tự slide; ghi lại thời gian từng phần.
- [ ] Mở web thật trước khi thuyết trình, kiểm tra đăng nhập, mạng và màn hình P101; không ghi tài khoản hoặc khóa vào kịch bản.
- [ ] Chuẩn bị ảnh chụp P101 trước/sau và ảnh Tổng quan, ghi nhãn “ảnh minh họa” nếu chưa xác nhận dữ liệu thật.
- [ ] Chuẩn bị bảng kết quả SQL mẫu với nhãn “dữ liệu mẫu”, không trình bày như kết quả Supabase thật.
- [ ] Nếu demo thật không ổn định, dùng phương án dự phòng trong vòng 30 giây và tiếp tục theo đúng mạch, không quay lại lý thuyết.
- [ ] Chỉ nói “đã lưu”, “đã khớp” hoặc “đã cập nhật” sau khi đã đọc lại và nhìn thấy kết quả thật.
- [ ] **Nếu cần rút gọn xuống 15 phút:** giữ nguyên mạch P101 và phần demo; chỉ bỏ các câu giải thích phụ ở slide 05–07 và câu kể các báo cáo khác ở slide 16, không bỏ phần đối chiếu.

# KỊCH BẢN THUYẾT TRÌNH CHI TIẾT: NHÀ TRỌ XANH

**SLIDE 01 — Bìa trình chiếu**

**Thời lượng chính:** 12–15 phút. **Trọng tâm:** sơ đồ ER và cơ sở dữ liệu, kèm luồng web–Supabase.

**Hướng dẫn slide:** Các nhãn `SLIDE 01–18` là chú thích, không đọc khi thuyết trình; mỗi nhãn tương ứng với một slide trong `Trinh_chieu_Nha_Tro_Xanh.pptx`.

**Bản đồ slide:** 01 bìa · 02 mở đầu · 03–11 ER, P101, khóa và ràng buộc · 12 SQL · 13–14 web · 15–17 report/kết luận · 18 hỏi đáp.

**Cách trình bày:** Trình bày hết **Phần A — lý thuyết và sơ đồ** trước. Sau đó mới sang **Phần B — thao tác trực tiếp với SQL, giao diện web và báo cáo**. Không quay lại phần lý thuyết khi đang demo; lời thoại ở từng phần được giữ đủ chi tiết để nói.

**PHẦN A — LÝ THUYẾT VÀ SƠ ĐỒ (0–10 phút)**

Trình bày liên tục các slide 02–11. Không chuyển sang giao diện thật trong phần này.

## 1. Mở đầu: dự án, lý do và giải pháp (0–2 phút)

**SLIDE 02 — Dự án, lý do và giải pháp**

**Lời nói chi tiết:**

> “Kính thưa thầy, nhóm em trình bày đề tài Nhà Trọ Xanh. Đây là hệ thống được xây dựng để quản lý một khu nhà trọ, bao gồm thông tin về phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi và sự cố bảo trì.”

> “Trước đây, nếu quản lý bằng sổ sách, dữ liệu sẽ bị phân tán ở nhiều nơi. Chủ trọ khó tra cứu thông tin nhanh, dễ ghi trùng hoặc ghi sai, và cũng khó tổng hợp các số liệu như doanh thu, công nợ hay tỉ lệ lấp đầy phòng. Đó là lý do nhóm em muốn xây dựng một hệ thống lưu dữ liệu tập trung.”

> “Giải pháp của nhóm em là xây dựng một cơ sở dữ liệu quan hệ trên PostgreSQL. Nhóm em bắt đầu từ mô hình ER để xác định các đối tượng và mối liên hệ, sau đó chuyển sang các bảng, đặt khóa và ràng buộc, rồi sử dụng SQL để truy vấn và tạo report. Mục tiêu là dữ liệu được lưu nhất quán và có thể khai thác chính xác.”

**Câu chuyển ý:**

> “Để hiểu rõ giải pháp này, trước hết nhóm em sẽ trình bày mô hình ER của hệ thống.”

**Hướng dẫn:** Nói chậm phần dự án và lý do; không đi vào chi tiết giao diện hoặc đọc lại yêu cầu đề bài.

## 2. Sơ đồ ER, khóa và ràng buộc (2–10 phút)

**SLIDE 03 — Sơ đồ ER tổng quan**

### 2–3 phút: quy ước trên sơ đồ ER

**SLIDE 04 — Quy ước ER**

**Cho xem:** `hinh/so_do_ER.jpg`.

**Lời nói chi tiết:**

> “Trên sơ đồ ER, hình chữ nhật đại diện cho một thực thể, tức là một đối tượng cần lưu trữ, ví dụ PhongTro hoặc HopDong. Oval đại diện cho thuộc tính, tức là một thông tin của thực thể hoặc của mối liên kết, ví dụ tên phòng hoặc vai trò của khách.”

> “Hình thoi đại diện cho mối liên kết giữa các thực thể, ví dụ mối liên kết Thuê giữa PhongTro và HopDong. Các đường nối thể hiện sự liên hệ giữa thực thể, mối liên kết và thuộc tính.”

> “Trong sơ đồ này, thuộc tính được gạch chân là thuộc tính khóa, dùng để định danh từng bản ghi. Ký hiệu `(UQ)` nghĩa là ràng buộc duy nhất, tức giá trị không được trùng; ví dụ `ten_phong (UQ)` và `cccd (UQ)`. `(UQ)` không nhất thiết là khóa chính.”

> “Oval nét kép là thuộc tính đa trị, tức một thực thể có thể có nhiều giá trị cùng lúc. Trong sơ đồ này, `tien_nghi` là ví dụ: một phòng có thể có nhiều tiện nghi.”

**Hướng dẫn:** Chỉ vào từng ký hiệu khi nói. Phần này có thể dùng để trả lời câu hỏi về quy ước ER; không cần đọc hết các ví dụ nếu thời gian gấp.

### 3–4 phút: các thực thể

**SLIDE 05 — Các thực thể**

**Lời nói chi tiết:**

> “Mô hình ER của nhóm em có 8 thực thể. `PhongTro` lưu thông tin phòng trọ; `KhachThue` lưu hồ sơ khách thuê; `HopDong` lưu hợp đồng thuê; `HoaDon` lưu hóa đơn; `DichVu` lưu danh mục dịch vụ; `PhieuThuChi` lưu phiếu thu chi; `SuCoBaoTri` lưu sự cố bảo trì; và `LichSuGia` lưu lịch sử thay đổi giá dịch vụ.”

> “Mỗi thực thể có các thuộc tính riêng. Ví dụ `PhongTro` có mã phòng, tên phòng, giá thuê và trạng thái; `HopDong` có số hợp đồng, ngày bắt đầu và ngày kết thúc. Các thuộc tính này sẽ được chuyển thành cột khi chuyển sang mô hình quan hệ.”

**Hướng dẫn:** Chỉ lần lượt vào các hình chữ nhật, không đọc hết tên thuộc tính.

### 4–5 phút: bản số và các mối liên kết

**SLIDE 06 — Bản số và 7 mối liên kết**

**Lời nói chi tiết về bản số:**

> “Các chữ `1`, `N`, `M` trên đường nối là bản số của mối liên kết. `1` nghĩa là một bản ghi ở phía đó; `N` hoặc `M` nghĩa là nhiều bản ghi ở phía đó. `N` và `M` là hai phía của mối liên kết, không nhất thiết có cùng số lượng.”

> “Quan hệ `1–N` là quan hệ một–nhiều: một bản ghi ở phía ‘một’ có thể liên kết với nhiều bản ghi ở phía ‘nhiều’. Quan hệ `N–M` là quan hệ nhiều–nhiều: nhiều bản ghi ở cả hai phía có thể liên kết với nhau.”

**Lời nói chi tiết về 7 mối liên kết:**

> “Sơ đồ có 7 mối liên kết. `Thuê` giữa PhongTro và HopDong là 1–N: một phòng có thể có nhiều hợp đồng theo thời gian. `Tham gia` giữa HopDong và KhachThue là N–M: một hợp đồng có nhiều khách và một khách có thể tham gia nhiều hợp đồng.”

> “`Gặp sự cố` giữa PhongTro và SuCoBaoTri là 1–N; `Lập` giữa HopDong và HoaDon là 1–N; `Sử dụng` giữa HoaDon và DichVu là N–M; `Ghi sổ` giữa HoaDon và PhieuThuChi là 1–N; `Điều chỉnh` giữa DichVu và LichSuGia là 1–N.”

**Hướng dẫn:** Chỉ vào các hình thoi tương ứng. Nếu thời gian gấp, giải thích kỹ ba mối quan hệ Thuê, Tham gia và Sử dụng.

### 5–6 phút: thuộc tính đặc biệt và thuộc tính của mối liên kết

**SLIDE 07 — Thuộc tính đặc biệt**

**Lời nói chi tiết:**

> “Ngoài các thuộc tính thông thường, sơ đồ có hai thuộc tính đặc biệt. `tien_nghi` là thuộc tính đa trị vì một phòng có nhiều tiện nghi, nên được vẽ bằng oval nét kép. `thoi_han_con_lai` là thuộc tính dẫn xuất vì giá trị của nó được tính từ ngày kết thúc hợp đồng và ngày hiện tại, không cần lưu riêng trong bảng.”

> “Ngoài ra, một mối liên kết cũng có thể có thuộc tính của riêng nó. Mối liên kết Tham gia có `vai_tro` để ghi nhận khách là khách chính hay người ở cùng. Mối liên kết Sử dụng có `don_gia_chot` để ghi nhận đơn giá tại thời điểm lập hóa đơn.”

**Câu chuyển ý:**

> “Từ sơ đồ ER này, nhóm em sẽ chuyển các thực thể, mối liên kết và thuộc tính đặc biệt thành các bảng quan hệ.”

### Chuyển phòng P101 từ sơ đồ ER sang các bảng (6–8 phút)

**SLIDE 08 — Phòng P101: thông tin và tiện nghi**

**Ví dụ minh họa về dữ liệu:** giả sử phòng `P101`, giá thuê 3.000.000 đồng, tầng 1, diện tích 25 m², với hai tiện nghi `WiFi` và `Gửi xe`.

**Cho xem:** hai bảng `phongtro` và `tiennghiphong` trong mô hình quan hệ.

| Thông tin của phòng | Nơi lưu trong mô hình | Ý nghĩa |
|---|---|---|
| Thông tin phòng `P101` | Một dòng trong `phongtro` | Mỗi phòng là một bản ghi |
| `WiFi`, `Gửi xe` | Hai dòng trong `tiennghiphong` | Một phòng có nhiều tiện nghi |
| Hợp đồng của phòng | `hopdong.ma_phong` | Khóa ngoại trỏ tới phòng |

**Lời nói chi tiết:**

> “Giả sử phòng P101 có giá thuê 3.000.000 đồng, tầng 1 và diện tích 25 m². Khi chuyển sang mô hình quan hệ, thông tin phòng được tách thành một dòng trong bảng `phongtro`: `ma_phong` là `P101`, còn tên phòng, giá thuê, tầng, diện tích và trạng thái là các cột của dòng đó. `ma_phong` là khóa chính để định danh phòng.”

> “Phòng này có hai tiện nghi là WiFi và Gửi xe. Vì một phòng có thể có nhiều tiện nghi, nhóm em không nhét tất cả vào một cột. Mỗi tiện nghi được lưu thành một dòng trong bảng `tiennghiphong`, kèm `ma_phong`. Khóa chính của bảng này là `(ma_phong, tien_nghi)`, còn `ma_phong` là khóa ngoại trỏ tới `phongtro`. Đây là cách thuộc tính đa trị trong ER được chuyển thành bảng quan hệ.”

**SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại**

> “Khi tạo hợp đồng cho P101, bảng `hopdong` ghi `ma_phong = P101`. Nhờ khóa ngoại này, mỗi hợp đồng phải gắn với một phòng có thật; một phòng có thể có nhiều hợp đồng theo thời gian. Đây chính là quan hệ 1–N giữa PhongTro và HopDong.”

> “Khi truy vấn, các bảng được nối qua `ma_phong` để lấy thông tin phòng, hợp đồng và tiện nghi. Nhìn từ phía dữ liệu, thông tin được chia thành các bảng để không bị trùng và giữ được quan hệ; khi cần hiển thị, các bảng này sẽ được ghép lại thành một phòng P101 đầy đủ thông tin.”

**Nếu thầy hỏi tổng cấu trúc:**

> “8 thực thể chuyển thành 8 bảng chính. `tiennghiphong` là bảng tách thuộc tính đa trị; `thamgia` và `sudung` là hai bảng trung gian cho quan hệ nhiều – nhiều. Tổng cộng có 11 bảng. Các bảng còn lại được chuyển theo cùng nguyên tắc, không cần đọc hết trong phần trình bày.”

**Câu chuyển ý:**

> “Sau khi biết dữ liệu được lưu thành các bảng như thế nào, nhóm em sẽ nói rõ khóa và ràng buộc để dữ liệu giữa các bảng luôn đúng.”

### Khóa và ràng buộc trong sơ đồ ER (8–10 phút)

> “Ngay trong phần sơ đồ ER, khóa chính dùng để định danh một dòng, khóa ngoại dùng để nối dòng con với dòng cha, còn ràng buộc là quy tắc bắt buộc để dữ liệu đúng và không mâu thuẫn.”

**SLIDE 10 — Khóa chính và khóa ngoại**

**Lời nói chi tiết:**

> “Khóa chính dùng để định danh duy nhất từng dòng trong một bảng; nó không được để trống và không được trùng. Ví dụ `ma_phong` là khóa chính của bảng `phongtro`: phòng P101 có mã `P101`, còn hợp đồng `HDT-101` phải gắn với đúng phòng này.”

> “Khóa ngoại là cột ở bảng con trỏ tới khóa chính của bảng cha. Ví dụ `hopdong.ma_phong = P101` cho biết hợp đồng HDT-101 thuộc phòng P101 có thật; tương tự, hóa đơn phải gắn với một hợp đồng có thật và dịch vụ đã dùng phải tồn tại trong bảng dịch vụ. Nhờ vậy, dữ liệu giữa các bảng không bị mồ côi.”

**SLIDE 11 — UNIQUE, CHECK và xóa dữ liệu**

> “Ràng buộc là quy tắc bắt buộc để dữ liệu đúng; `UNIQUE` ngăn dữ liệu trùng, còn `CHECK` giới hạn các giá trị hợp lệ.”

> “`UNIQUE` dùng để ngăn dữ liệu trùng. Ví dụ hai phòng không thể cùng dùng một `ten_phong`; `cccd` của khách thuê cũng không được trùng. `UNIQUE(so_hop_dong, ky_thang)` đảm bảo trong hợp đồng HDT-101, mỗi kỳ tháng chỉ có một hóa đơn.”

> “`CHECK` dùng để giới hạn giá trị. Ví dụ khi sửa phòng P101, giá thuê không được âm; ngày kết thúc của hợp đồng phải sau ngày bắt đầu; trạng thái phải thuộc danh sách cho phép. Nếu nhập giá thuê âm cho P101, ràng buộc sẽ chặn dữ liệu đó. Tuy nhiên, không phải mọi quy tắc nghiệp vụ đều được `CHECK` kiểm tra.”

**Nếu thầy hỏi về xóa dữ liệu:**

> “`CASCADE` xóa bản ghi con theo bản ghi cha; `RESTRICT` không cho xóa nếu còn bản ghi con; `SET NULL` đưa khóa ngoại của bản ghi con về NULL.”

**Câu chuyển ý:**

> “Sau khi đã trình bày hết cấu trúc bảng và ràng buộc, nhóm em sẽ sang phần thao tác trực tiếp để thấy dữ liệu được truy vấn và sử dụng trên giao diện như thế nào.”

**PHẦN B — TƯƠNG TÁC TRỰC TIẾP VỚI GIAO DIỆN VÀ CƠ SỞ DỮ LIỆU (10–15 phút)**

Sau khi đã trình bày hết phần lý thuyết, nhóm em mở SQL Editor, giao diện web và trang Tổng quan để thầy xem. Các bước trong phần này đi theo một mạch, không quay lại Phần A.

## 3. Thao tác trực tiếp với SQL (10–12 phút)

**SLIDE 12 — Demo SQL: JOIN**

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

**Thao tác đối chiếu với giao diện:** sau khi có kết quả, mở màn hình Khách thuê trên trang quản lý thật và so sánh một dòng với kết quả SQL.

> “Khi mở màn hình Khách thuê trên giao diện, em sẽ đối chiếu một dòng kết quả với thông tin đang hiển thị: họ tên, số hợp đồng, tên phòng và vai trò phải khớp nhau. Đây là cách kiểm tra dữ liệu bằng một ví dụ cụ thể, không chỉ đọc lý thuyết.”

## 4. Thao tác trực tiếp trên giao diện và Supabase (12–14 phút)

**Trình tự thực hành:** mở trang quản lý → xem danh sách phòng → sửa P101 → bấm Lưu thay đổi → mở lại P101 để kiểm tra. Không quay lại các slide lý thuyết trong khi demo.

**SLIDE 13 — Web: đăng nhập và đọc dữ liệu**

**Cho xem:** mở trang quản lý thật khi tới slide 13 để mọi người theo dõi và thao tác; dùng sơ đồ bên dưới để giải thích cách dữ liệu được lấy lên và gửi xuống. Không đọc mã nguồn.

```text
Trình duyệt
  ├─ Đăng nhập
  └─ Gửi yêu cầu xem hoặc sửa thông tin
       ↓
Supabase
  └─ Kho dữ liệu về nhà trọ trong 11 bảng
```

**Cách hình dung:**

> “Có thể hình dung giao diện quản lý giống như quầy tiếp nhận, còn Supabase giống như kho hồ sơ. Khi muốn xem thông tin, giao diện đi lấy hồ sơ từ kho. Khi muốn sửa thông tin, giao diện gửi hồ sơ mới xuống kho.”

### Khi mở trang quản lý: lấy dữ liệu từ kho lên màn hình

> “Đầu tiên, giao diện kiểm tra xem bạn đã đăng nhập chưa. Nếu chưa, giao diện mở phần đăng nhập. Nếu đã đăng nhập, giao diện biết đây là tài khoản nào.”

> “Sau đó, giao diện yêu cầu Supabase cho xem dữ liệu nhà trọ. Supabase trả về thông tin về phòng, khách thuê, hợp đồng, hóa đơn, dịch vụ, thu chi, bảo trì và các bảng liên kết — tổng cộng 11 bảng.”

> “Dữ liệu lấy về được sắp xếp lại cho dễ nhìn. Ví dụ, giao diện nhóm các tiện nghi theo từng phòng; khách nào thuộc hợp đồng nào cũng được nối với nhau. Nhờ vậy, khi mở màn hình phòng, bạn thấy một phòng với đầy đủ thông tin, chứ không thấy từng bảng dữ liệu riêng rẽ.”

> “Một vài thiết lập nhỏ của giao diện có thể được lưu trên máy. Còn dữ liệu chính của nhà trọ vẫn nằm trong Supabase.”

**SLIDE 14 — Web: sửa phòng và ghi dữ liệu**

**Thao tác trực tiếp:** mở trang quản lý thật và sửa phòng P101 theo ví dụ bên dưới để cả lớp cùng theo dõi.

### Khi sửa phòng: gửi dữ liệu từ màn hình xuống kho

**Ví dụ thao tác trực tiếp — sửa giá phòng P101:**

Mở phòng **P101**, bấm **Sửa**, đổi giá thuê từ **3.000.000 đồng** thành **3.500.000 đồng**, rồi bấm **Lưu thay đổi**. Sau đó mở lại phòng P101 để kiểm tra.

```text
GIAO DIỆN QUẢN LÝ — người dùng thao tác
  P101: đổi giá thuê 3.000.000 → 3.500.000 → Lưu thay đổi
  ↓ gửi yêu cầu cập nhật
SUPABASE
  Bảng phongtro
  Dòng có ma_phong = P101
  Cột gia_thue = 3500000
  ↓ đọc lại dữ liệu
GIAO DIỆN QUẢN LÝ
  Hiển thị giá thuê mới: 3.500.000 đồng
```

> “Nhìn từ phía người dùng, em chỉ thao tác trên giao diện và bấm Lưu thay đổi. Giao diện gửi yêu cầu cập nhật tới Supabase; Supabase ghi giá mới vào đúng dòng phòng P101 trong bảng phongtro. Khi mở lại, giao diện đọc dữ liệu từ Supabase và hiển thị giá thuê mới.”

> “Thông tin phòng được lưu vào bảng `phongtro`. Hai tiện nghi được lưu vào bảng `tiennghiphong`, gắn với mã phòng P101. Khi cần, cơ sở dữ liệu kiểm tra khóa chính, khóa ngoại và các ràng buộc để dữ liệu giữa các bảng không bị sai lệch.”

> “Nếu dữ liệu gửi lên không hợp lệ, cơ sở dữ liệu sẽ báo lỗi. Nhờ vậy, giao diện không chỉ kiểm tra trên màn hình mà còn được cơ sở dữ liệu bảo vệ dữ liệu.”

**Câu kết phần:**

> “Nói đơn giản: giao diện là nơi bạn nhìn và thao tác; Supabase là nơi lưu dữ liệu; cơ sở dữ liệu giúp các bảng giữ đúng quan hệ với nhau.”

**Ghi chú kỹ thuật nếu thầy hỏi mã nguồn (không đọc):** kết nối nằm ở `src/supabase.ts`; đọc và ghi dữ liệu nằm ở `src/services/supabaseRepository.ts`; luồng giao diện nằm ở `src/context/RentalContext.tsx`.

**Cách giữ thời lượng 12–15 phút:** Bản đủ dùng khoảng 15 phút. Nếu nói 12 phút, chỉ nhắc một báo cáo trong mục 5 và rút gọn các phần mô hình dữ liệu, ví dụ phòng trọ và ràng buộc; vẫn giữ hai chiều “lấy dữ liệu lên” và “gửi dữ liệu xuống” của giao diện.

## 5. Đối chiếu báo cáo với màn hình Tổng quan và kết luận (14–15 phút)

**SLIDE 15 — Report C1: tỉ lệ lấp đầy phòng**

**Lời nói giới thiệu:**

> “Phần report khả dĩ trên SQL là phần nhóm em chuẩn bị trong hồ sơ nộp. Từ dữ liệu phòng và hợp đồng có thể thống kê tỉ lệ lấp đầy phòng; từ hóa đơn và phiếu thu chi có thể thống kê doanh thu, thu chi và công nợ. Các báo cáo này được tính từ dữ liệu trong database, không phải nhập tay.”

### Ví dụ cụ thể: tỉ lệ lấp đầy phòng

**Chạy nếu bảng `phongtro` đã được tạo — chỉ một câu đọc:**

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Cho xem bảng kết quả minh họa này (tính từ dữ liệu mẫu trong dự án, không phải kết quả database thật):**

| tong_phong | dang_thue | trong | bao_tri | ty_le_lap_day_pct |
|---:|---:|---:|---:|---:|
| 20 | 16 | 4 | 0 | 80.00 |

**Lời nói thuyết trình:**

> “Sau khi đã thấy cách nối dữ liệu bằng JOIN ở phần trước, nhóm em sẽ lấy một ví dụ report để thấy SQL không chỉ nối dữ liệu mà còn tổng hợp dữ liệu thành thông tin phục vụ quản lý.”

> “Ví dụ, nhóm em dùng câu C1 để tính tỉ lệ lấp đầy phòng. Câu này chỉ đọc bảng `phongtro`, đếm tổng số phòng, số phòng đang thuê, số phòng trống và số phòng bảo trì, rồi tính tỉ lệ.”

> “Với dữ liệu mẫu, kết quả là 20 phòng, 16 phòng đang thuê, 4 phòng trống và không có phòng bảo trì; tỉ lệ lấp đầy là 80%. Con số này giúp chủ trọ biết nhanh tình trạng phòng mà không phải đếm thủ công.”

> “Đây là report thống kê trên SQL, khác với câu demo ở mục 3: mục 3 nối các bảng để xem khách – hợp đồng – phòng, còn mục 5 thống kê số phòng để trả lời câu hỏi kinh doanh.”

**Thao tác đối chiếu:** mở trang Tổng quan trên giao diện thật và so sánh số phòng, số phòng đang thuê và tỉ lệ lấp đầy với kết quả C1.

> “Khi mở trang Tổng quan trên giao diện thật, em sẽ so sánh số phòng và tỉ lệ lấp đầy với kết quả C1; hai nơi phải khớp. Nếu đang dùng dữ liệu mẫu, em sẽ nói rõ đây là bảng minh họa, còn khi chạy trên dữ liệu thật thì kết quả sẽ phụ thuộc dữ liệu hiện có.”

**SLIDE 16 — Ý nghĩa report và các report khác**

> “Từ cùng dữ liệu, nhóm em còn có thể tạo report doanh thu, thu chi, công nợ hoặc sự cố bảo trì. Điểm quan trọng là các báo cáo này được tính từ database, không phải nhập tay.”

> “Khi chạy trên database thật, kết quả sẽ phụ thuộc dữ liệu hiện có; bảng trên chỉ dùng để minh họa cách đọc kết quả.”

**Ghi chú chuẩn bị, không đọc:** ví dụ trên chỉ đọc bảng `phongtro`, không phụ thuộc VIEW và khác với câu demo `JOIN` ở mục 3. Các câu SQL và VIEW mẫu vẫn nằm trong `truy_van.sql`; phần report khả dĩ vẫn được giữ trong hồ sơ nộp. Không chạy toàn bộ file và không chạy các câu thay đổi database.

**SLIDE 17 — Kết luận tổng quát**

**Kết luận:**

> “Tóm lại, nhóm em đã đi từ bài toán quản lý nhà trọ, qua mô hình ER, chuyển thành các bảng quan hệ, đặt khóa và ràng buộc, rồi dùng SQL để truy vấn và tạo report. Web sử dụng dữ liệu đó để hiển thị và hỗ trợ thao tác.”

> “Có thể nói, sơ đồ ER là nền tảng, cơ sở dữ liệu là nơi lưu trữ và bảo đảm dữ liệu; SQL giúp truy vấn và tạo report, còn web giúp hiển thị dữ liệu và hỗ trợ thao tác. Đây là hướng đi từ phân tích bài toán đến thiết kế cơ sở dữ liệu và xây dựng hệ thống: từ một sơ đồ ER, dữ liệu được tổ chức, được bảo vệ và có thể khai thác phục vụ quản lý.”

**Câu kết ngắn nếu nói 12 phút:**

> “Tóm lại, từ sơ đồ ER đến bảng quan hệ, ràng buộc và SQL, nhóm em đã xây dựng nền tảng dữ liệu để web hiển thị dữ liệu và tạo báo cáo.”

Nếu chỉ cần **12 phút**, bỏ phần ví dụ chạy SQL và đoạn kết dài, giữ câu giới thiệu report cùng câu kết ngắn.

**PHẦN C — HỎI ĐÁP**

## 6. Hỏi đáp nếu buổi thi đủ 20 phút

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

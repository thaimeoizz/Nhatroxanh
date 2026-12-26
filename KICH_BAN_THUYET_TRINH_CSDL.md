# KỊCH BẢN THUYẾT TRÌNH: NHÀ TRỌ XANH

- **Môn:** Hệ quản trị cơ sở dữ liệu
- **Nhóm:** Nguyễn Quang Thái · Nguyễn Thị Mỹ Linh
- **Thời lượng:** khoảng **15 phút trình bày + 5 phút hỏi đáp = 20 phút**
- **Luồng logic của cả bài:** bài toán của chủ nhà trọ → sơ đồ ER → bảng quan hệ → khóa và ràng buộc → SQL → web/Supabase → report. Phòng **P101** là ví dụ xuyên suốt để người nghe dễ đối chiếu.
- **Chuỗi liên kết:** yêu cầu quản lý (slide 02) → ER xác định đối tượng, thuộc tính và quan hệ (03–07) → mô hình quan hệ xác định bảng và khóa (08–11) → SQL kiểm chứng liên kết (12) → web đưa dữ liệu đến người dùng (13–14) → report chuyển dữ liệu thành thông tin quản lý (15–16) → kết luận quay lại yêu cầu ban đầu (17).

> **Câu hỏi dẫn cả bài:** Từ bài toán quản lý nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào?

> **Thông điệp chốt:** ER cho biết dữ liệu gồm những đối tượng nào và liên hệ ra sao; bảng quan hệ tổ chức dữ liệu để lưu trữ; khóa và ràng buộc giữ dữ liệu đúng, nhất quán; SQL tra cứu và tạo report; web/Supabase giúp người dùng nhìn thấy, thao tác trên dữ liệu đó.

---

## Cách dùng bản kịch bản này để nói tự nhiên, không học thuộc từng chữ

Phần trong dấu ngoặc kép là **lời gợi ý**, không cần đọc nguyên văn. Mỗi slide chỉ cần nhớ **ý chính ở dòng “Neo ý”**, nhìn vào hình và chỉ đúng vị trí đang nói. Câu cuối mỗi đoạn không chỉ báo chuyển slide mà nêu rõ vì sao nội dung tiếp theo xuất phát từ nội dung vừa trình bày. Khi demo có chỗ ghi `[đọc số đang hiển thị]` hay `[đọc kết quả vừa chạy]`: hãy chèn số thật vừa nhìn thấy vào câu nói, không thuộc sẵn một con số.

Ba nguyên tắc nhỏ:

1. **Đừng đọc lại chữ trên slide.** Phần nói dùng để giải thích *vì sao*, *để làm gì* và mối liên hệ với nội dung trước, sau.
2. **Dừng 1–2 giây sau câu cầu nối** rồi mới chuyển slide/click chuột.
3. **Không khẳng định “đã lưu/đã cập nhật/đã khớp” khi chưa đọc lại.** Câu dự phòng cho trường hợp này chỉ đặt ở slide 14, không lặp lại khắp bài.

### Chốt số liệu trước khi trình bày — đặc biệt ở slide 15

Slide 15 hiện ghi **dữ liệu mẫu**: 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì, tỉ lệ lấp đầy 80%. Vì vậy khi đứng trên slide đó, hãy nói đây là số mẫu minh họa cách tính. Nếu chạy C1 trên dữ liệu thật ở phần demo, hãy đọc kết quả thật vừa chạy được. **Đừng vừa chiếu slide ghi 80% vừa đọc một kết quả khác mà không giải thích.** Nếu muốn dùng ảnh kết quả thật cố định, hãy thay số trên slide bằng đúng số trong ảnh trước buổi trình bày.

### Mốc thời gian để tự điều tiết

| Thời điểm | Nên đang ở slide |
|---|---|
| 0:00–2:00 | 01–02: mở đầu và bài toán |
| 2:00–6:00 | 03–07: ER, ký hiệu, thực thể, liên kết, thuộc tính đặc biệt |
| 6:00–9:30 | 08–11: P101, bảng, khóa, ràng buộc |
| 9:30–11:00 | 12: SQL JOIN |
| 11:00–13:00 | 13–14: web/Supabase |
| 13:00–14:30 | 15–16: report |
| 14:30–15:00 | 17: kết luận |
| 15:00–20:00 | 18: hỏi đáp |

Nếu trễ giờ: rút chi tiết thuộc tính ở slide 05, bỏ đoạn ràng buộc mở rộng ở slide 10, slide 16 chỉ nêu C1 + một report tiền, web chỉ đọc P101 mà không sửa giá. Nếu dư giờ: thêm câu E5 ở slide 07 và phần view ở slide 16.

---

# PHẦN A — TỪ BÀI TOÁN ĐẾN SƠ ĐỒ ER (0–6 phút)

## SLIDE 01 — Bìa: giới thiệu đề tài

**Neo ý:** Nhà Trọ Xanh · tiến trình chuyển đổi thống nhất · P101 xuyên suốt

**Lời nói gợi ý:**

> “Kính thưa thầy, em chào thầy và cả lớp. Nhóm em gồm Nguyễn Quang Thái và Nguyễn Thị Mỹ Linh, xin trình bày đề tài **Nhà Trọ Xanh** trong môn Hệ quản trị cơ sở dữ liệu.”
>
> “Nhóm em trình bày theo một tiến trình thống nhất: từ yêu cầu quản lý nhà trọ, mô hình hóa bằng ER, chuyển đổi sang PostgreSQL, kiểm chứng bằng SQL và trình bày qua giao diện web. Phòng **P101** là ví dụ xuyên suốt để đối chiếu các bước.”

## SLIDE 02 — Dự án, lý do và giải pháp

**Neo ý:** ba vấn đề quản lý · thông tin phân tán · mô hình hóa trước, cài đặt sau

**Lời nói gợi ý:**

> “Ba vấn đề quản lý thường xuyên đặt ra là: phòng nào đang trống hoặc bảo trì; khách thuê nào còn nợ; và kết quả thu – chi trong tháng là bao nhiêu?”
>
> “Khi thông tin phòng, hợp đồng và điện nước bị phân tán trên sổ giấy hay các tệp riêng, tính nhất quán khó được bảo đảm, đồng thời việc tra cứu và tổng hợp báo cáo chậm, dễ sai sót.”
>
> “Vì vậy, nhóm em xây dựng hệ thống theo trình tự mô hình hóa trước, cài đặt sau: ER xác định đối tượng và liên kết, sau đó mới cài đặt trên PostgreSQL qua Supabase với 11 bảng, khóa và ràng buộc.”
>
> “Do đó, câu hỏi đầu tiên là hệ thống gồm những đối tượng nào và chúng liên hệ ra sao — đây là nhiệm vụ của mô hình ER.”

## SLIDE 03 — Sơ đồ ER tổng quan

**Neo ý:** 8 thực thể · 7 mối liên kết · ba nội dung cần mô hình hóa

**Cho xem:** `hinh/so_do_ER.jpg`. Chỉ vào tổng thể, chưa đọc từng thuộc tính.

**Lời nói gợi ý:**

> “Xuất phát từ yêu cầu trên, mô hình ER mô tả hệ thống ở mức khái niệm, độc lập với DBMS cụ thể. Mô hình này trả lời ba nội dung: cần quản lý đối tượng nào, mỗi đối tượng có thuộc tính gì, và các đối tượng liên kết theo quy tắc nào.”
>
> “Các đối tượng được tổ chức theo quy trình nghiệp vụ: `PhongTro` và `KhachThue` tham gia giao dịch thuê, `HopDong` kết nối hai đối tượng này; `HoaDon`, `DichVu` và `PhieuThuChi` ghi nhận nghĩa vụ và dòng tiền; `SuCoBaoTri`, `LichSuGia` phục vụ vận hành.”
>
> “Sơ đồ gồm **8 thực thể** và **7 mối liên kết**. Trước khi phân tích chi tiết, nhóm em làm rõ các ký hiệu dùng để biểu diễn những nội dung trên.”

## SLIDE 04 — Quy ước trên sơ đồ ER

**Neo ý:** thực thể/thuộc tính/liên kết · khóa · đa trị · bản số · (UQ)

**Lời nói gợi ý:**

> “Hình chữ nhật biểu diễn **thực thể**; oval biểu diễn **thuộc tính**; hình thoi biểu diễn **mối liên kết**. Cách đọc là từ thực thể đến thuộc tính, rồi qua mối liên kết sang thực thể còn lại.”
>
> “Thuộc tính gạch chân là thuộc tính khóa dùng để định danh. Oval nét kép là thuộc tính đa trị, chẳng hạn `tien_nghi`. Các số 1, N, M là **bản số**: 1–N là một–nhiều, N–M là nhiều–nhiều.”
>
> “Ký hiệu `(UQ)` biểu diễn ràng buộc duy nhất, chẳng hạn `ten_phong`, `cccd` không được trùng. Cần lưu ý `UNIQUE` không nhất thiết là khóa chính.”
>
> “Khi đã thống nhất cách đọc, nhóm em áp dụng các quy ước này để xác định thực thể và thuộc tính của hệ thống.”

## SLIDE 05 — Các thực thể của hệ thống

**Neo ý:** phòng · khách–hợp đồng · tiền · vận hành

**Lời nói gợi ý:**

> “Áp dụng quy ước trên, tám thực thể được xác định từ quy trình thuê phòng và gồm bốn nhóm nghiệp vụ.”
>
> “`PhongTro` gồm mã, tên, giá, tầng, diện tích và trạng thái. `KhachThue` lưu họ tên, số điện thoại, CCCD; `HopDong` lưu số hợp đồng, thời hạn và tiền cọc. Hợp đồng là thỏa thuận xác lập việc sử dụng phòng của khách thuê.”
>
> “`HoaDon` ghi chỉ số điện nước, kỳ tháng, tổng tiền và trạng thái thu. `DichVu` là danh mục dịch vụ với đơn giá và cách tính; `PhieuThuChi` ghi các khoản thu, chi và cọc đã phát sinh.”
>
> “`SuCoBaoTri` lưu sự cố và chi phí; `LichSuGia` lưu lịch sử thay đổi giá. Trên sơ đồ viết `PhongTro`, `KhachThue`…; trong PostgreSQL thường viết thường là `phongtro`, `khachthue`…”
>
> “Như vậy, slide này trả lời cần quản lý đối tượng nào và mỗi đối tượng có thông tin gì. Vấn đề còn lại là các đối tượng được liên kết theo quy tắc nào.”

## SLIDE 06 — Bản số và bảy mối liên kết

**Neo ý:** 5 quan hệ 1–N · 2 quan hệ N–M · căn cứ chọn khóa ngoại/bảng trung gian

**Lời nói gợi ý:**

> “Sau khi xác định thực thể, bản số xác định số lượng bản ghi có thể liên kết ở mỗi phía. Đây là căn cứ để chọn khóa ngoại hay bảng trung gian khi chuyển đổi.”
>
> “Năm quan hệ một–nhiều gồm: phòng có nhiều hợp đồng và sự cố; hợp đồng có nhiều hóa đơn; dịch vụ có nhiều lần đổi giá. Riêng `Ghi sổ` là một–nhiều vì một hóa đơn có thể thu nhiều lần, còn phiếu chi/cọc có thể không gắn hóa đơn, nên `ma_hoa_don` cho phép trống và không đặt `UNIQUE`.”
>
> “Hai quan hệ nhiều–nhiều là `Tham gia` (hợp đồng–khách thuê) và `Sử dụng` (hóa đơn–dịch vụ). Vì nhiều bản ghi ở cả hai phía đều liên kết được với nhau, mỗi quan hệ này cần một bảng liên kết riêng khi chuyển sang mô hình quan hệ.”
>
> “Đến đây, ER đã xác định đối tượng, thuộc tính và liên kết chuẩn; phần còn lại là các thuộc tính đặc biệt sẽ ảnh hưởng trực tiếp đến cấu trúc bảng.”

## SLIDE 07 — Thuộc tính đặc biệt và thuộc tính của mối liên kết

**Neo ý:** đa trị · dẫn xuất · thuộc tính của mối liên kết

**Lời nói gợi ý:**

> “Trên cơ sở đó, bốn thuộc tính đặc biệt cần được xử lý riêng, vì đây là điểm nối trực tiếp giữa ER và mô hình quan hệ.”
>
> “`tien_nghi` là thuộc tính **đa trị**. Một phòng có nhiều tiện nghi cùng lúc; nếu lưu trong một trường duy nhất, việc tìm theo từng tiện nghi sẽ không hiệu quả. Vì vậy, thuộc tính này tách thành bảng riêng, mỗi tiện nghi một dòng.”
>
> “`thoi_han_con_lai` là thuộc tính **dẫn xuất**, không cần lưu cột vì tính được từ ngày kết thúc và ngày hiện tại. Câu E5 dùng `ngay_ket_thuc - CURRENT_DATE` và cảnh báo khi còn không quá 30 ngày.”
>
> “`vai_tro` và `don_gia_chot` thuộc về mối liên kết: `vai_tro` xác định vị trí của khách *trong một hợp đồng cụ thể*; `don_gia_chot` là giá tại thời điểm lập hóa đơn, bảo đảm hóa đơn cũ không bị ảnh hưởng khi giá thay đổi.”
>
> “Sau khi làm rõ các trường hợp này, nhóm em cụ thể hóa bằng P101 để kiểm chứng cách chuyển đổi từ ER sang bảng.”

---

# PHẦN B — TỪ ER ĐẾN BẢNG, KHÓA VÀ RÀNG BUỘC (6–9:30 phút)

## SLIDE 08 — Phòng P101: thông tin và tiện nghi

**Neo ý:** thuộc tính đơn trị · thuộc tính đa trị · khóa ghép

**Lời nói gợi ý:**

> “Đối với `PhongTro`, thuộc tính đơn trị của P101 — giá 3.000.000 đồng/tháng, tầng 1, diện tích 25 m², trạng thái đang thuê — được lưu trong một dòng của `phongtro`, với `ma_phong = P101` là khóa chính.”
>
> “Thuộc tính đa trị `tien_nghi` được tách riêng: mỗi tiện nghi thành một dòng trong `tiennghiphong` kèm `ma_phong`. Khóa chính ghép `(ma_phong, tien_nghi)` vừa định danh, vừa ngăn trùng tiện nghi trong cùng một phòng.”
>
> “Cách này cho phép truy vấn theo từng tiện nghi; khi hiển thị trên web, các dòng được nhóm lại thành danh sách.”
>
> “Đồng thời, hồ sơ phòng còn cần quan hệ `Thuê` với hợp đồng, quan hệ một–nhiều được biểu diễn bằng khóa ngoại.”

## SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại

**Neo ý:** quan hệ Thuê 1–N · khóa ngoại · không sao chép thông tin phòng

**Lời nói gợi ý:**

> “Quan hệ `Thuê` được xác định là một–nhiều. Với P101 và hợp đồng ví dụ HDT-101, cột `ma_phong = P101` trong `hopdong` là khóa ngoại trỏ tới khóa chính của `phongtro`.”
>
> “Một phòng có thể có nhiều hợp đồng theo thời gian, nhưng mỗi hợp đồng chỉ thuộc một phòng. Khóa ngoại thiết lập liên kết này mà không cần sao chép thông tin phòng.”
>
> “Trên web, các bảng được ghép thành hồ sơ phòng hoàn chỉnh; ở tầng lưu trữ, chúng vẫn được duy trì riêng biệt.”
>
> “Từ hai ví dụ này, vai trò của khóa chính và khóa ngoại cần được làm rõ.”

## SLIDE 10 — Khóa chính, khóa ngoại và ràng buộc

**Neo ý:** định danh · quan hệ thuộc về · khóa ghép · UNIQUE/CHECK

**Lời nói gợi ý:**

> “Khóa chính định danh duy nhất một dòng, không trống và không trùng, chẳng hạn `ma_phong` hay `ma_hoa_don`. Khóa ngoại xác định dòng đó thuộc về đâu: `hopdong.ma_phong` trỏ tới `phongtro.ma_phong`.”
>
> “Ba bảng `tiennghiphong`, `thamgia`, `sudung` dùng khóa chính ghép để định danh cặp liên kết và ngăn trùng cặp.”
>
> “**[Nhấn mạnh thêm nếu còn thời gian]** Ngoài khóa, `UNIQUE` chống trùng `ten_phong`, `cccd`, `ten_dich_vu` và cặp `(so_hop_dong, ky_thang)`; `CHECK` ngăn tiền âm, ngày kết thúc trước ngày bắt đầu và trạng thái ngoài danh sách cho phép.”
>
> “Định nghĩa khóa ngoại đồng thời là cơ chế kiểm tra toàn vẹn tham chiếu của DBMS khi dữ liệu thay đổi.”

## SLIDE 11 — Vì sao dữ liệu không bị “mồ côi”

**Neo ý:** toàn vẹn tham chiếu · kiểm tra khi thao tác dữ liệu · 8 + 1 + 2 = 11 bảng

**Lời nói gợi ý:**

> “Nhờ cơ chế đó, toàn vẹn tham chiếu được bảo đảm. Nếu chỉ dùng mã nhập tự do, có thể tạo hợp đồng trỏ tới phòng không tồn tại — dữ liệu ‘mồ côi’. PostgreSQL kiểm tra khóa ngoại khi thao tác dữ liệu; tùy quan hệ, việc xóa bản ghi cha có thể xóa kèm con, bị ngăn khi còn liên kết, hoặc đặt khóa ngoại về trống như phiếu thu chi.”
>
> “Tổng hợp chuyển đổi: tám thực thể thành tám bảng chính; `tien_nghi` thêm bảng `tiennghiphong`; hai quan hệ nhiều–nhiều thêm `thamgia` và `sudung`. Tổng cộng là **11 bảng**.”
>
> “Khi cấu trúc và toàn vẹn đã được xác định, vấn đề tiếp theo là truy xuất thông tin từ nhiều bảng; câu B3 kiểm chứng quan hệ `Tham gia` đã chuyển thành bảng trung gian.”

---

## SLIDE 12 — SQL: JOIN và quan hệ nhiều–nhiều

**Neo ý:** khách → `thamgia` → hợp đồng → phòng · JOIN ghép tạm thời

**Câu B3 trong `truy_van.sql`:**

```sql
SELECT k.ma_khach, k.ho_ten, k.so_dien_thoai,
       h.so_hop_dong, p.ten_phong, tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;
```

**Demo nếu sẵn sàng:** chạy đúng câu B3 này, đọc một dòng kết quả **[họ tên – số hợp đồng – tên phòng – vai trò]**.

**Lời nói gợi ý:**

> “Câu B3 trả lời khách này tham gia hợp đồng nào, ở phòng nào, với vai trò gì. Đọc từ trái sang phải: từ khách `k`, qua `thamgia` tới hợp đồng `h` và phòng `p`; mỗi điều kiện `ON` là một quan hệ khóa ngoại – khóa chính.”
>
> “`JOIN` chỉ ghép tạm thời các dòng khớp mã liên kết, không tạo dữ liệu mới; việc đi qua `thamgia` cho thấy vì sao quan hệ nhiều–nhiều cần bảng riêng.”
>
> “**[Đọc kết quả vừa chạy]** Đây là một dòng kết quả thật: **[đọc bốn thông tin trên]**.”
>
> “Kết quả này xác nhận dữ liệu liên kết có thể được khai thác nhất quán. Tuy nhiên, người dùng cuối không viết SQL trực tiếp mà tương tác qua web.”

## SLIDE 13 — Web: đăng nhập và đọc dữ liệu

**Neo ý:** Firebase đăng nhập · React giao diện · Supabase/PostgreSQL lưu dữ liệu

**Demo:** đăng nhập, mở Phòng trọ, tìm P101, đọc giá/trạng thái/tiện nghi **[đọc số đang hiển thị]**.

**Lời nói gợi ý:**

> “Ba trách nhiệm cần phân biệt rõ: **Firebase Authentication** quản lý đăng nhập Google; **React** cung cấp giao diện; **Supabase/PostgreSQL** lưu 11 bảng nghiệp vụ.”
>
> “Khi mở Phòng trọ, web đọc dữ liệu từ Supabase rồi nhóm/ghép phòng, tiện nghi và khách ở tầng ứng dụng — nguyên tắc tương tự JOIN, nhưng người dùng không cần viết truy vấn.”
>
> “Nhóm em mở hồ sơ P101 **[đọc giá, trạng thái, tiện nghi đang hiện]**. Dữ liệu trong nhiều bảng liên kết được trình bày thành một hồ sơ phòng thống nhất.”
>
> “Như vậy, web là lớp truy cập dữ liệu, không thay thế CSDL. Ở chiều ghi dữ liệu, luồng xử lý như sau.”

## SLIDE 14 — Web: sửa P101 và đọc lại kết quả

**Neo ý:** sửa trên giao diện · lưu vào `phongtro` · đọc lại mới khẳng định

**Demo chỉ khi được phép và đã chuẩn bị:** ghi giá cũ, sửa thử 3.000.000 → 3.500.000, Lưu, mở lại/tải lại để đọc giá mới. Lỗi hoặc chưa được phép → dùng ảnh, không sửa thật.

**Lời nói gợi ý:**

> “Với thao tác ghi, điểm cần kiểm chứng là dữ liệu sau khi lưu có phản ánh đúng thay đổi hay không. Sửa giá P101 trên giao diện sẽ cập nhật dòng `ma_phong = P101` trong `phongtro`; sửa tiện nghi thì ghi vào `tiennghiphong`.”
>
> “**[Nếu sửa thật thành công]** Em lưu xong và đọc lại P101, giá hiện là **[giá mới vừa đọc]**, nên có thể khẳng định đã cập nhật.”
>
> “**[Dự phòng nếu không sửa/đọc lại được]** Ở đây em chỉ minh họa luồng và giá đang hiển thị hiện tại; vì chưa đọc lại sau khi lưu nên em chưa khẳng định giá mới đã ghi vào Supabase.”
>
> “Web đảm nhiệm thao tác và trình bày; PostgreSQL trên Supabase vẫn là nguồn dữ liệu gốc để tổng hợp chỉ số ở phần tiếp theo.”

## SLIDE 15 — Report C1: tỉ lệ lấp đầy phòng

**Neo ý:** đếm theo trạng thái · `FILTER` · `NULLIF` · số mẫu trên slide

**Câu C1 trong `truy_van.sql`:**

```sql
SELECT COUNT(*) AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống') AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì') AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2) AS ty_le_lap_day_pct
FROM phongtro;
```

**Demo nếu chạy thật:** đọc năm giá trị vừa chạy **[tổng – đang thuê – trống – bảo trì – tỉ lệ]**.

**Lời nói gợi ý:**

> “Nếu JOIN trả lời câu hỏi chi tiết, C1 chuyển sang tổng hợp: đếm tổng phòng và từng trạng thái bằng `COUNT(*) FILTER`, rồi tính tỉ lệ phòng đang thuê. `ROUND` làm tròn kết quả; `NULLIF` tránh chia cho 0.”
>
> “Số **80% trên slide là dữ liệu mẫu**: 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì — ghi rõ trên slide để minh họa cách tính.”
>
> “**[Nếu chạy thật]** Chạy lại trên dữ liệu hiện tại em được **[đọc kết quả vừa chạy]**; cách đọc vẫn vậy, giá trị khác vì dữ liệu thật thay đổi theo thời điểm.”
>
> “Tỉ lệ lấp đầy hỗ trợ quyết định tìm khách, điều chỉnh giá hoặc sửa chữa. Cùng nguyên tắc tổng hợp được áp dụng cho các chỉ số khác ở slide sau.”

## SLIDE 16 — Ý nghĩa report và các report khác

**Neo ý:** dữ liệu thô → thông tin quản lý · tiền/bảo trì · view dùng lại

**Lời nói gợi ý:**

> “C1 chỉ là một trong nhiều câu hỏi quản lý từ cùng cấu trúc dữ liệu. C3 cho doanh thu, đã thu, còn nợ theo kỳ; C5/C6 tổng hợp thu chi và quỹ cọc; C8 thống kê bảo trì theo trạng thái. Report chuyển dữ liệu thô thành thông tin phục vụ quyết định.”
>
> “**[Nếu còn thời gian]** E2 tính lũy kế, E3 so tháng trước bằng `LAG`, E5 tính thời hạn còn lại; hai view `v_doanh_thu_theo_thang` và `v_phong_khach_chinh` lưu sẵn truy vấn để dùng lại.”
>
> “Như vậy các tầng không độc lập: ER định nghĩa cấu trúc, khóa/ràng buộc bảo đảm dữ liệu, SQL khai thác, web đưa dữ liệu đến người dùng.”

---

# PHẦN D — KẾT LUẬN VÀ HỎI ĐÁP (14:30–20:00 phút)

## SLIDE 17 — Kết luận tổng quát

**Neo ý:** quay lại ba câu hỏi đầu bài · P101 qua năm lớp · cảm ơn

**Lời nói gợi ý:**

> “Ba vấn đề mở đầu nay được trả lời từ dữ liệu: trạng thái phòng và C1 cho tỉ lệ lấp đầy; hóa đơn/phiếu thu chi phản ánh công nợ; `phieuthuchi` và report tổng hợp thu – chi.”
>
> “Theo dõi P101 qua năm lớp: ER mô tả phòng và tiện nghi; bảng lưu một dòng phòng, nhiều dòng tiện nghi; khóa nối hợp đồng; SQL ghép/tổng hợp; web hiển thị hồ sơ phòng.”
>
> “Tóm lại: **ER giúp thiết kế đúng ý nghĩa, bảng và khóa giúp lưu đúng dữ liệu, ràng buộc giúp bảo vệ dữ liệu, SQL biến dữ liệu thành thông tin, web giúp người dùng sử dụng thông tin đó**.”
>
> “Nhóm em xin cảm ơn thầy và cả lớp đã lắng nghe, và sẵn sàng nhận câu hỏi ạ.”

## SLIDE 18 — Phân công và hỏi đáp

**Neo ý:** Thái 60% · Linh 40% · sẵn sàng trao đổi

**Lời nói gợi ý:**

> “Nhóm em phân công: Nguyễn Quang Thái phụ trách phân tích nghiệp vụ, thiết kế ER, chuyển sang mô hình quan hệ, viết `schema.sql`, SQL và xây dựng web — 60%. Nguyễn Thị Mỹ Linh phụ trách khảo sát yêu cầu, mô tả ràng buộc, kiểm thử truy vấn, đối chiếu web, viết báo cáo và chuẩn bị trình bày — 40%.”
>
> “Nhóm em xin chuyển sang phần hỏi đáp ạ.”

---

## Câu hỏi có thể gặp và câu trả lời gợi ý

Không cần thuộc nguyên văn. Chọn ví dụ gần nhất với câu hỏi: P101 cho khóa/bảng, B3 cho JOIN, C1 cho thống kê, E5 cho thuộc tính dẫn xuất.

### 1. Vì sao 8 thực thể lại thành 11 bảng?

> “Vì khi chuyển từ ER sang mô hình quan hệ phải xử lý hai trường hợp đặc biệt. Thuộc tính đa trị `tien_nghi` tách thành `tiennghiphong`; hai quan hệ nhiều–nhiều `Tham gia` và `Sử dụng` tách thành `thamgia` và `sudung`. Tám bảng chính cộng ba bảng phát sinh bằng 11 bảng.”

### 2. Khóa chính, khóa ngoại và khóa ghép khác nhau thế nào?

> “Khóa chính định danh duy nhất một dòng trong bảng của nó, không trống và không trùng, ví dụ P101 định danh phòng. Khóa ngoại ở bảng con trỏ tới khóa chính của bảng cha để thể hiện quan hệ, ví dụ hợp đồng mang `ma_phong = P101`. `thamgia`, `sudung`, `tiennghiphong` dùng khóa chính ghép hai cột để định danh một cặp liên kết và tránh trùng cặp.”

### 3. `(UQ)` khác khóa chính ở điểm nào?

> “`UNIQUE` chỉ cấm trùng giá trị, ví dụ không trùng `ten_phong` hay `cccd`; khóa chính vừa cấm trùng, vừa không được trống và là định danh chính thức của bảng. Một cột có thể `UNIQUE` mà không phải khóa chính. Hệ thống còn có `UNIQUE (so_hop_dong, ky_thang)` để mỗi hợp đồng chỉ có một hóa đơn mỗi kỳ tháng.”

### 4. Vì sao `tien_nghi` không lưu chung một ô?

> “Lưu chung ‘Máy lạnh, Wifi…’ trong một chuỗi sẽ khó tìm phòng có wifi và dễ sai chính tả. Tách thành `tiennghiphong` thì mỗi tiện nghi một dòng, truy vấn từng tiện nghi được ngay. Câu B1 dùng `LEFT JOIN` và `string_agg` ghép các dòng lại thành chuỗi khi hiển thị, còn lưu trữ vẫn tách riêng.”

### 5. Vì sao `vai_tro` và `don_gia_chot` thuộc về mối liên kết?

> “Vì chúng chỉ đúng trong một lần liên kết cụ thể. `vai_tro` là vai trò của khách trong một hợp đồng; cùng một người có thể là khách chính ở hợp đồng này, người ở cùng ở hợp đồng khác. `don_gia_chot` là giá của một dịch vụ trong một hóa đơn tại thời điểm lập; các hóa đơn khác nhau có thể chốt giá khác nhau. Đặt vào bảng trung gian của mối liên kết mới giữ đúng ngữ cảnh.”

### 6. Vì sao `thoi_han_con_lai` không cần lưu thành cột?

> “Đó là thuộc tính dẫn xuất, tính được từ `ngay_ket_thuc - CURRENT_DATE`. Câu E5 tính như vậy và phân loại đã hết hạn, sắp hết hạn trong 30 ngày hay còn hiệu lực. Nếu lưu sẵn, giá trị sẽ cũ đi mỗi ngày và dễ mâu thuẫn với ngày kết thúc.”

### 7. `JOIN` và `LEFT JOIN` khác nhau thế nào?

> “`JOIN` chỉ trả về dòng khớp ở cả hai phía. `LEFT JOIN` giữ mọi dòng bên trái kể cả khi không khớp bên phải. B3 dùng `JOIN` vì cần khách có hợp đồng và phòng tương ứng. B1 dùng `LEFT JOIN` phòng → tiện nghi để phòng chưa có tiện nghi vẫn xuất hiện. G1 dùng `LEFT JOIN` rồi lọc `IS NULL` để tìm hóa đơn mồ côi.”

### 8. `GROUP BY`, `FILTER` và hàm cửa sổ khác nhau thế nào?

> “`GROUP BY` gom dòng thành nhóm rồi tính `COUNT`/`SUM`. C1 dùng thêm `FILTER` để đếm có điều kiện theo trạng thái. Hàm cửa sổ như `RANK`, `LAG`, `SUM(...) OVER` thêm cột xếp hạng, so sánh kỳ trước hay lũy kế trên tập kết quả mà không phá vỡ các dòng theo kỳ.”

### 9. VIEW khác bảng và report ở điểm nào?

> “VIEW là câu truy vấn được lưu thành đối tượng trong cơ sở dữ liệu để dùng lại; nó không chứa bản dữ liệu riêng mà chạy lại câu SELECT khi truy vấn. `v_doanh_thu_theo_thang` cho doanh thu/đã thu/còn nợ theo tháng, `v_phong_khach_chinh` cho phòng kèm khách chính. Report là kết quả trình bày có ý nghĩa quản lý như C1 tỉ lệ lấp đầy, C3 doanh thu theo kỳ, C5 thu chi, C6 quỹ cọc, C8 bảo trì.”

### 10. `CHECK` và khóa ngoại khác nhau thế nào? Schema đã kiểm soát những gì?

> “`CHECK` giới hạn giá trị trong một dòng: tiền không âm, `so_tien > 0`, ngày kết thúc sau ngày bắt đầu, trạng thái thuộc danh sách cho phép. Khóa ngoại kiểm soát giữa các bảng, bắt giá trị phải trỏ tới bản ghi có thật. Trong `schema.sql` hiện tại, một số quy tắc như CCCD đúng 12 ký tự hay chỉ số điện nước mới không nhỏ hơn cũ chưa khai báo thành `CHECK`; nếu mở rộng, nhóm em đề xuất bổ sung sau khi đối chiếu yêu cầu.”

### 11. `CASCADE`, `RESTRICT`, `SET NULL` là gì?

> “Đó là hành vi khi xóa bản ghi cha. `CASCADE` xóa kèm dòng con liên quan, ví dụ tiện nghi của phòng. `RESTRICT` chặn xóa cha nếu còn dòng con, ví dụ không xóa phòng còn hợp đồng hay dịch vụ đã dùng trong hóa đơn. `SET NULL` đặt khóa ngoại của con về trống, ví dụ phiếu thu chi khi hóa đơn bị xóa.”

### 12. Vì sao không đặt `UNIQUE` cho `phieuthuchi.ma_hoa_don`?

> “Vì một hóa đơn có thể thu nhiều lần, nhất là thu từng phần; nhiều phiếu cùng trỏ về một hóa đơn. Đặt `UNIQUE` sẽ chặn phiếu thu thứ hai. Cột này cũng cho phép trống vì phiếu chi, thu cọc, hoàn cọc có thể không gắn hóa đơn nào.”

### 13. Web kết nối với cơ sở dữ liệu thế nào? Firebase và Supabase khác nhau ra sao?

> “Firebase Authentication quản lý đăng nhập Google. Dữ liệu nghiệp vụ 11 bảng nằm trên PostgreSQL của Supabase. Tầng truy xuất của web đọc các bảng liên quan bằng Supabase client rồi nhóm/ghép ở tầng ứng dụng để hiển thị. Hiện các tài khoản đang thao tác trên cùng một không gian dữ liệu; hướng phát triển cho nhiều chủ trọ là thêm `user_id` và Row Level Security để tách dữ liệu theo chủ.”

### 14. Con số C1 và việc sửa giá P101 lấy từ đâu để khẳng định?

> “Số 80% trên slide 15 là số mẫu ghi rõ trên slide để minh họa cách tính. Khi chạy C1 thật, em đọc đúng kết quả vừa chạy. Với P101, em chỉ nói đã cập nhật sau khi lưu và mở lại đọc được giá mới; chưa đọc lại thì chỉ nêu giá đang hiển thị.”

### 15. Làm sao biết không có hóa đơn mồ côi?

> “Khóa ngoại buộc hóa đơn phải trỏ tới hợp đồng có thật ngay khi lưu. Kiểm tra lại bằng G1: `LEFT JOIN` hóa đơn sang hợp đồng rồi lọc phía hợp đồng bị trống. Kết quả rỗng nghĩa là không có hóa đơn mồ côi.”

### 16. Có cần tạo chỉ mục riêng không?

> “`schema.sql` chưa khai báo chỉ mục riêng. PostgreSQL tự tạo chỉ mục cho khóa chính và `UNIQUE` nên đủ với quy mô hiện tại. Nếu dữ liệu lớn hay truy vấn thường xuyên theo kỳ tháng/trạng thái, nhóm em sẽ cân nhắc thêm chỉ mục theo câu truy vấn thực tế.”

---

## Danh sách chuẩn bị trước khi trình bày

- [ ] Chạy thử bằng đồng hồ; mốc kiểm tra: slide 07 khoảng 5 phút, slide 11 khoảng 9 phút, slide 14 khoảng 12–13 phút, slide 16 khoảng 14 phút.
- [ ] Thống nhất slide 15: giữ số mẫu 80% và nói rõ là số mẫu, hoặc thay bằng ảnh kết quả thật; không để lời nói và hình ảnh mâu thuẫn.
- [ ] Dán sẵn câu B3 và C1 trong Supabase SQL Editor; chỉ chạy từng câu `SELECT`. Không chạy nhóm F trong `truy_van.sql`.
- [ ] Không chạy toàn bộ `schema.sql` trên database thật vì file có `DROP TABLE ... CASCADE`.
- [ ] Chỉ chạy `CREATE VIEW` khi được phép đổi cấu trúc database; nếu view đã có, chỉ `SELECT` từ view.
- [ ] Mở sẵn web, đăng nhập, tìm P101 và ghi giá đang hiển thị. Nếu sửa thật trong demo, cân nhắc đưa giá về như cũ khi đó là dữ liệu dùng chung.
- [ ] Chuẩn bị ảnh dự phòng P101/C1, che thông tin cá nhân không cần thiết.
- [ ] Demo lỗi thì chuyển sang ảnh trong 30 giây, tiếp tục luồng đọc → thao tác minh họa → report; không khẳng định đã lưu khi chưa đọc lại.
- [ ] Ôn theo neo ý, không thuộc từng câu.

## Bản đồ neo ý 10 giây mỗi slide

| Slide | Ba từ khóa để nhớ |
|---|---|
| 01 | Nhà Trọ Xanh · hành trình dữ liệu · P101 |
| 02 | ba câu hỏi cuối tháng · sổ sách rời rạc · ER trước |
| 03 | 8 thực thể · 7 liên kết · dòng nghiệp vụ |
| 04 | thực thể/thuộc tính/liên kết · bản số · UQ |
| 05 | phòng · khách–hợp đồng · tiền · vận hành |
| 06 | 1–N · N–M · thu từng phần |
| 07 | đa trị · dẫn xuất · thuộc tính liên kết |
| 08 | một dòng phòng · nhiều dòng tiện nghi · khóa ghép |
| 09 | hợp đồng · khóa ngoại · theo thời gian |
| 10 | là ai · thuộc về đâu · UNIQUE/CHECK |
| 11 | không mồ côi · 8 + 1 + 2 = 11 |
| 12 | khách → thamgia → hợp đồng → phòng |
| 13 | Firebase · React · Supabase/PostgreSQL |
| 14 | sửa · lưu · đọc lại |
| 15 | đếm theo trạng thái · tỉ lệ lấp đầy · số mẫu |
| 16 | doanh thu · công nợ · thu chi · bảo trì · view |
| 17 | ba câu hỏi đầu bài · năm lớp hệ thống · cảm ơn |
| 18 | phân công 60/40 · hỏi đáp |

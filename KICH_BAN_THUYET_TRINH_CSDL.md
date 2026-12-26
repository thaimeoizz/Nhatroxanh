# KỊCH BẢN THUYẾT TRÌNH: NHÀ TRỌ XANH

- **Môn:** Hệ quản trị cơ sở dữ liệu
- **Nhóm:** Nguyễn Quang Thái · Nguyễn Thị Mỹ Linh
- **Thời lượng:** khoảng **15 phút trình bày + 5 phút hỏi đáp = 20 phút**
- **Luồng truyện của cả bài:** bài toán của chủ nhà trọ → sơ đồ ER → bảng quan hệ → khóa và ràng buộc → SQL → web/Supabase → report. Phòng **P101** là ví dụ xuyên suốt để người nghe dễ đối chiếu.

> **Câu hỏi dẫn cả bài:** Từ bài toán quản lý nhà trọ, dữ liệu được mô hình hóa bằng ER, chuyển thành bảng quan hệ, truy vấn bằng SQL và thao tác trên web như thế nào?

> **Thông điệp chốt:** ER cho biết dữ liệu gồm những đối tượng nào và liên hệ ra sao; bảng quan hệ tổ chức dữ liệu để lưu trữ; khóa và ràng buộc giữ dữ liệu đúng, nhất quán; SQL tra cứu và tạo report; web/Supabase giúp người dùng nhìn thấy, thao tác trên dữ liệu đó.

---

## Cách dùng bản kịch bản này để nói tự nhiên, không học thuộc từng chữ

Phần trong dấu ngoặc kép là **lời gợi ý**, không cần đọc nguyên văn. Mỗi slide chỉ cần nhớ **ý chính ở dòng “Neo ý”**, nhìn vào hình và chỉ đúng vị trí đang nói. Câu cuối mỗi đoạn là cầu nối sang slide tiếp theo. Khi demo có chỗ ghi `[đọc số đang hiển thị]` hay `[đọc kết quả vừa chạy]`: hãy chèn số thật vừa nhìn thấy vào câu nói, không thuộc sẵn một con số.

Ba nguyên tắc nhỏ:

1. **Đừng đọc lại chữ trên slide.** Phần nói dùng để giải thích *vì sao* và *để làm gì*.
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

**Neo ý:** Nhà Trọ Xanh · hành trình của dữ liệu · P101 xuyên suốt

**Lời nói gợi ý:**

> “Kính thưa thầy, em chào thầy và cả lớp. Nhóm em gồm Nguyễn Quang Thái và Nguyễn Thị Mỹ Linh, xin trình bày đề tài **Nhà Trọ Xanh** trong môn Hệ quản trị cơ sở dữ liệu.”
>
> “Thay vì đi qua từng kỹ thuật rời rạc, nhóm em xin kể lại hành trình của dữ liệu: từ bài toán quản lý nhà trọ, chúng em mô hình hóa bằng ER, chuyển thành bảng quan hệ trên PostgreSQL, rồi dùng SQL và web để tra cứu, thống kê. Một phòng cụ thể là **P101** sẽ xuất hiện gần như xuyên suốt để thầy và các bạn dễ đối chiếu.”

## SLIDE 02 — Dự án, lý do và giải pháp

**Neo ý:** ba câu hỏi cuối tháng · sổ sách rời rạc · ER trước, bảng sau

**Lời nói gợi ý:**

> “Trước khi nói về bảng hay câu lệnh, em xin đặt mình vào vị trí của chủ nhà trọ vào cuối tháng: phòng nào trống hay đang bảo trì? Khách nào còn nợ? Tháng này tổng thu – chi và doanh thu là bao nhiêu?”
>
> “Nếu phòng, hợp đồng và điện nước nằm ở sổ giấy hay các file Excel riêng, sửa một chỗ mà quên chỗ kia là dữ liệu lệch nhau; tra cứu chậm và tổng hợp báo cáo dễ sai.”
>
> “Vì vậy nhóm em mô tả đối tượng, liên hệ bằng ER trước, rồi mới cài đặt trên PostgreSQL qua Supabase với 11 bảng, khóa và ràng buộc. Web là nơi thao tác; SQL giúp tra cứu và tạo report từ chính dữ liệu đã lưu.”
>
> “Mục tiêu là tra cứu nhanh, hạn chế sai sót và có báo cáo đáng tin cậy — và để làm được điều đó, trước hết ta cần một bản đồ của bài toán: sơ đồ ER.”

## SLIDE 03 — Sơ đồ ER tổng quan

**Neo ý:** 8 thực thể · 7 mối liên kết · đọc theo dòng nghiệp vụ

**Cho xem:** `hinh/so_do_ER.jpg`. Chỉ vào tổng thể, chưa đọc từng thuộc tính.

**Lời nói gợi ý:**

> “Đây là sơ đồ ER tổng thể. Thoạt nhìn khá dày, nhưng nếu đọc theo dòng nghiệp vụ sẽ dễ hơn: phòng và khách, hợp đồng nối hai bên; hóa đơn, dịch vụ và phiếu thu chi ghi nhận tiền; sự cố và lịch sử giá phục vụ vận hành.”
>
> “Sơ đồ có **8 thực thể** và **7 mối liên kết**. Em không đọc hết mọi chữ trên hình, chỉ đi qua thực thể chính, liên kết quan trọng và hai thuộc tính đặc biệt — vì đó là phần quyết định cách chuyển sang bảng.”
>
> “Trước hết, cả lớp cùng em thống nhất cách đọc ký hiệu.”

## SLIDE 04 — Quy ước trên sơ đồ ER

**Neo ý:** chữ nhật/oval/hình thoi · gạch chân · nét kép · bản số · (UQ)

**Lời nói gợi ý:**

> “Cách đọc là: bắt đầu từ thực thể, đi ra thuộc tính, rồi theo mối liên kết sang thực thể bên kia. Hình chữ nhật là **thực thể** như `PhongTro`, `HopDong`; oval là **thuộc tính** như `ten_phong`, `gia_thue`; hình thoi là **mối liên kết** giữa hai thực thể.”
>
> “Thuộc tính gạch chân là thuộc tính khóa dùng để định danh. Oval nét kép là thuộc tính đa trị, một thực thể có nhiều giá trị, điển hình là `tien_nghi`. Các chữ 1, N, M là **bản số**: 1–N là một–nhiều, N–M là nhiều–nhiều.”
>
> “`(UQ)` nghĩa là giá trị không được trùng như `ten_phong`, `cccd`; lưu ý `UNIQUE` không nhất thiết là khóa chính.”
>
> “Khi đã đọc được ký hiệu, bây giờ em đi vào từng thực thể.”

## SLIDE 05 — Các thực thể của hệ thống

**Neo ý:** phòng · khách – hợp đồng · tiền · vận hành

**Lời nói gợi ý:**

> “Tám thực thể này kể đúng một câu chuyện quản lý nhà trọ.”
>
> “Ở trung tâm là `PhongTro` gồm mã, tên, giá, tầng, diện tích, trạng thái. `KhachThue` lưu họ tên, số điện thoại, CCCD…; `HopDong` lưu số hợp đồng, ngày bắt đầu – kết thúc và tiền cọc.”
>
> “Thứ ba là dòng tiền: `HoaDon` ghi chỉ số điện nước, kỳ tháng, tổng tiền, trạng thái thu; `DichVu` là danh mục dịch vụ với đơn giá và cách tính; `PhieuThuChi` ghi thu, chi, thu/hoàn cọc.”
>
> “Cuối cùng, `SuCoBaoTri` lưu sự cố, chi phí, trạng thái xử lý; `LichSuGia` lưu mỗi lần đơn giá thay đổi. Trên sơ đồ viết `PhongTro`, trong SQL thường viết thường là `phongtro`.”
>
> “Nhưng thực thể không tồn tại độc lập. Cách chúng liên kết với nhau nằm ở bảy mối liên kết sau.”

## SLIDE 06 — Bản số và bảy mối liên kết

**Neo ý:** 5 quan hệ 1–N · 2 quan hệ N–M · quy tắc nghiệp vụ

**Lời nói gợi ý:**

> “Bảy mối liên kết gồm năm quan hệ một–nhiều và hai quan hệ nhiều–nhiều.”
>
> “Một phòng có nhiều hợp đồng, nhiều sự cố; một hợp đồng có nhiều hóa đơn; một dịch vụ có nhiều lần đổi giá. `Ghi sổ` cũng là một–nhiều: một hóa đơn thu nhiều lần từng phần, còn phiếu chi/cọc có thể không gắn hóa đơn nên `ma_hoa_don` được để trống, không đặt `UNIQUE`.”
>
> “Hai quan hệ nhiều–nhiều là `Tham gia` giữa hợp đồng và khách thuê — một hợp đồng nhiều người ở chung, một khách có thể tham gia nhiều hợp đồng; và `Sử dụng` giữa hóa đơn và dịch vụ — một hóa đơn dùng nhiều dịch vụ, một dịch vụ xuất hiện trong nhiều hóa đơn.”
>
> “Chính hai quan hệ này, cộng thuộc tính đa trị của phòng, sẽ khiến tám thực thể không dừng ở tám bảng.”

## SLIDE 07 — Thuộc tính đặc biệt và thuộc tính của mối liên kết

**Neo ý:** `tien_nghi` đa trị · `thoi_han_con_lai` dẫn xuất · `vai_tro` · `don_gia_chot`

**Lời nói gợi ý:**

> “Có bốn thuộc tính cần dừng lại vì mỗi thuộc tính xử lý một cách khác.”
>
> “`tien_nghi` là thuộc tính **đa trị**: một phòng có máy lạnh, wifi, bình nóng lạnh cùng lúc. Nếu nhét chung một ô ‘Máy lạnh, Wifi…’, máy tính rất khó tìm ‘phòng nào có wifi’, nên phải tách thành bảng riêng, mỗi tiện nghi một dòng.”
>
> “`thoi_han_con_lai` là thuộc tính **dẫn xuất**, không cần lưu cột vì tính được từ ngày kết thúc và ngày hiện tại. Câu E5 tính bằng `ngay_ket_thuc - CURRENT_DATE`, đồng thời cảnh báo sắp hết hạn khi còn ≤30 ngày.”
>
> “Hai thuộc tính còn lại thuộc về mối liên kết: `vai_tro` là khách chính/người ở cùng *trong một hợp đồng*; `don_gia_chot` là giá tại thời điểm lập hóa đơn, để hóa đơn cũ giữ giá đã chốt khi giá tăng về sau.”
>
> “Bây giờ em lấy phòng P101 để xem các quyết định này biến thành bảng như thế nào.”

---

# PHẦN B — TỪ ER ĐẾN BẢNG, KHÓA VÀ RÀNG BUỘC (6–9:30 phút)

## SLIDE 08 — Phòng P101: thông tin và tiện nghi

**Neo ý:** một dòng phòng · nhiều dòng tiện nghi · khóa ghép

**Lời nói gợi ý:**

> “Với P101 trên slide, thông tin cơ bản — giá 3.000.000 đồng/tháng, tầng 1, 25 m², đang thuê — được gom thành **một dòng** trong `phongtro`, với `ma_phong = P101` là khóa chính.”
>
> “Các tiện nghi như Máy lạnh, Bình nóng lạnh, Wifi lại thành từng dòng riêng trong `tiennghiphong`, kèm `ma_phong` để biết thuộc phòng nào. Khóa chính là cặp `(ma_phong, tien_nghi)`, vừa định danh, vừa ngăn lưu trùng một tiện nghi.”
>
> “Nhờ tách ra, ta truy vấn được ‘phòng nào có wifi’ thay vì đọc một chuỗi chữ. Khi hiển thị trên web, các dòng này được nhóm lại thành danh sách dễ nhìn.”
>
> “Tiếp theo, phòng P101 cần được nối với hợp đồng thuê nó.”

## SLIDE 09 — Phòng P101: hợp đồng và khóa ngoại

**Neo ý:** `hopdong.ma_phong → phongtro.ma_phong` · 1–N theo thời gian

**Lời nói gợi ý:**

> “Hợp đồng ví dụ HDT-101 trên slide có `ma_phong = P101`. Đây là **khóa ngoại** trong `hopdong`, trỏ tới khóa chính của `phongtro`.”
>
> “Quan hệ là một–nhiều theo thời gian: một phòng có thể có nhiều hợp đồng nối tiếp, nhưng mỗi hợp đồng luôn thuộc một phòng cụ thể. Nhờ khóa ngoại, ta không cần sao chép toàn bộ thông tin phòng vào bảng hợp đồng.”
>
> “Khi xem trên web, các bảng được ghép lại thành hồ sơ P101 đầy đủ; ở tầng lưu trữ, phòng, tiện nghi và hợp đồng vẫn giữ riêng.”
>
> “Vậy khóa nào định danh, khóa nào dùng để nối bảng?”

## SLIDE 10 — Khóa chính, khóa ngoại và ràng buộc

**Neo ý:** “là ai” · “thuộc về đâu” · khóa ghép · UNIQUE/CHECK

**Lời nói gợi ý:**

> “Khóa chính trả lời ‘dòng này là ai’: xác định duy nhất một dòng, không trống, không trùng, ví dụ `ma_phong`, `ma_hoa_don`. Khóa ngoại trả lời ‘dòng này thuộc về đâu’: `hopdong.ma_phong` trỏ tới `phongtro.ma_phong`, bảo đảm hợp đồng gắn với phòng có thật.”
>
> “`tiennghiphong`, `thamgia`, `sudung` dùng khóa chính ghép hai cột để định danh cặp liên kết và chống trùng cặp.”
>
> “**[Nhấn mạnh thêm nếu còn thời gian]** Ngoài khóa, `UNIQUE` chống trùng `ten_phong`, `cccd`, `ten_dich_vu` và cặp `(so_hop_dong, ky_thang)` — mỗi hợp đồng một hóa đơn mỗi tháng. `CHECK` chặn giá/tiền âm, ngày kết thúc phải sau ngày bắt đầu, trạng thái phải thuộc danh sách cho phép.”
>
> “Như vậy quan hệ giữa phòng và hợp đồng không chỉ vẽ trên sơ đồ mà được cơ sở dữ liệu kiểm soát.”

## SLIDE 11 — Vì sao dữ liệu không bị “mồ côi”

**Neo ý:** khóa ngoại là người gác cổng · 8 + 1 + 2 = 11 bảng

**Lời nói gợi ý:**

> “Nếu nối bằng mã tự gõ mà không có khóa ngoại, ta có thể tạo hợp đồng trỏ tới phòng không tồn tại — đó là dữ liệu ‘mồ côi’. Khóa ngoại như người gác cổng: khi thêm dòng ở bảng con, PostgreSQL kiểm tra mã đó có tồn tại ở bảng cha không.”
>
> “Khi xóa, có quan hệ xóa kèm con, chặn xóa cha còn liên kết, hoặc đặt khóa ngoại về trống như phiếu thu chi.”
>
> “Chốt phép chuyển đổi: 8 thực thể thành 8 bảng; thuộc tính đa trị thêm `tiennghiphong`; hai quan hệ nhiều–nhiều thêm `thamgia` và `sudung`. Tổng là **11 bảng**.”
>
> “Khi dữ liệu đã có cấu trúc, bước tiếp theo là khai thác: câu hỏi ‘khách này ở phòng nào’ không nằm trong một bảng mà phải ghép bằng SQL.”

---

# PHẦN C — SQL, WEB VÀ REPORT (9:30–14:30 phút)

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

> “Câu B3 trả lời: khách này tham gia hợp đồng nào, ở phòng nào, vai trò gì? Đọc từ trái sang phải: bắt đầu từ khách thuê `k`, qua bảng trung gian `thamgia` để tìm hợp đồng khách tham gia, rồi nối sang hợp đồng `h` và phòng `p`. Mỗi điều kiện `ON` chính là quan hệ khóa ngoại – khóa chính.”
>
> “`JOIN` không tạo dữ liệu mới, chỉ ghép tạm thời các dòng khớp mã liên kết. Cách đi qua `thamgia` cũng cho thấy vì sao quan hệ nhiều–nhiều phải có bảng riêng.”
>
> “**[Đọc kết quả vừa chạy]** Đây là một dòng kết quả thật: **[đọc bốn thông tin trên]**.”
>
> “Người quản trị có thể dùng SQL Editor như vậy, nhưng người dùng cuối ít khi gõ SQL — họ thao tác trên web.”

## SLIDE 13 — Web: đăng nhập và đọc dữ liệu

**Neo ý:** Firebase đăng nhập · React giao diện · Supabase/PostgreSQL lưu dữ liệu

**Demo:** đăng nhập, mở Phòng trọ, tìm P101, đọc giá/trạng thái/tiện nghi **[đọc số đang hiển thị]**.

**Lời nói gợi ý:**

> “Ba thành phần trên slide cần phân biệt: **Firebase Authentication** quản lý đăng nhập Google; **React** là giao diện người dùng nhìn và thao tác; **Supabase/PostgreSQL** lưu 11 bảng nghiệp vụ.”
>
> “Khi mở màn hình Phòng trọ, web đọc dữ liệu từ Supabase rồi nhóm/ghép ở tầng ứng dụng: thông tin phòng, tiện nghi, khách trong hợp đồng — ý tưởng giống JOIN nhưng người dùng không cần viết SQL.”
>
> “Em mở P101 **[đọc giá, trạng thái, tiện nghi đang hiện]**. Cùng dữ liệu từng nằm ở nhiều bảng giờ hiện thành một hồ sơ phòng hoàn chỉnh.”
>
> “Tiếp theo là chiều ngược lại: sửa dữ liệu trên web thì dữ liệu đi xuống cơ sở dữ liệu thế nào.”

## SLIDE 14 — Web: sửa P101 và đọc lại kết quả

**Neo ý:** sửa trên giao diện · lưu vào `phongtro` · đọc lại mới khẳng định

**Demo chỉ khi được phép và đã chuẩn bị:** ghi giá cũ, sửa thử 3.000.000 → 3.500.000, Lưu, mở lại/tải lại để đọc giá mới. Lỗi hoặc chưa được phép → dùng ảnh, không sửa thật.

**Lời nói gợi ý:**

> “Khi sửa giá P101 trên giao diện, web gửi yêu cầu xuống Supabase và dòng `ma_phong = P101` trong `phongtro` được cập nhật; nếu sửa tiện nghi thì ghi vào `tiennghiphong`.”
>
> “**[Nếu sửa thật thành công]** Em lưu xong và đọc lại P101, giá hiện là **[giá mới vừa đọc]**, nên có thể khẳng định đã cập nhật.”
>
> “**[Dự phòng nếu không sửa/đọc lại được]** Ở đây em chỉ minh họa luồng và giá đang hiển thị hiện tại; vì chưa đọc lại sau khi lưu nên em chưa khẳng định giá mới đã ghi vào Supabase.”
>
> “Web là lớp thao tác và trình bày, PostgreSQL trên Supabase vẫn là nơi giữ dữ liệu gốc.”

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

> “C1 tổng hợp thay vì hiển thị chi tiết: có bao nhiêu phòng đang thuê, trống, bảo trì, từ đó tính tỉ lệ lấp đầy. `COUNT(*)` đếm tổng; `COUNT(*) FILTER (WHERE ...)` đếm có điều kiện theo trạng thái. Tỉ lệ là phòng đang thuê chia tổng phòng nhân 100, làm tròn hai chữ số; `NULLIF` tránh chia cho 0 khi chưa có phòng.”
>
> “Số **80% trên slide là dữ liệu mẫu**: 20 phòng, 16 đang thuê, 4 trống, 0 bảo trì — ghi rõ trên slide để minh họa cách tính.”
>
> “**[Nếu chạy thật]** Chạy lại trên dữ liệu hiện tại em được **[đọc kết quả vừa chạy]**; cách đọc vẫn vậy, giá trị khác vì dữ liệu thật thay đổi theo thời điểm.”
>
> “Tỉ lệ lấp đầy giúp chủ trọ quyết định nên tìm khách, giảm giá hay sửa phòng. Và cùng kho dữ liệu đó còn trả lời nhiều câu hỏi quản lý khác.”

## SLIDE 16 — Ý nghĩa report và các report khác

**Neo ý:** dữ liệu thô → thông tin quản lý · tiền/bảo trì · view dùng lại

**Lời nói gợi ý:**

> “Report là biến dữ liệu thô thành thông tin để quyết định, không nhập số tay. C3 từ `hoadon` cho doanh thu, đã thu và còn nợ theo kỳ; C5 tổng hợp thu – chi theo loại phiếu; C6 tính quỹ cọc đang giữ bằng thu cọc trừ hoàn cọc; C8 đếm sự cố và chi phí bảo trì theo trạng thái.”
>
> “**[Nếu còn thời gian]** E2 tính doanh thu tháng và lũy kế, E3 dùng `LAG` so tháng trước, E5 là cách tính `thoi_han_con_lai` ở slide 07. Hai view `v_doanh_thu_theo_thang` và `v_phong_khach_chinh` lưu sẵn câu truy vấn để dùng lại, không phải viết lặp.”
>
> “Một dữ liệu tổ chức tốt phục vụ nhiều báo cáo mà không cần nhiều bản sao số liệu. Em quay lại ba câu hỏi đầu bài để kết luận.”

---

# PHẦN D — KẾT LUẬN VÀ HỎI ĐÁP (14:30–20:00 phút)

## SLIDE 17 — Kết luận tổng quát

**Neo ý:** quay lại ba câu hỏi đầu bài · P101 qua năm lớp · cảm ơn

**Lời nói gợi ý:**

> “Quay lại ba câu hỏi đầu bài: phòng trống hay tỉ lệ lấp đầy xem ở `trang_thai` và C1; công nợ xem ở hóa đơn và phiếu thu chi; thu – chi xem ở sổ `phieuthuchi` và các report.”
>
> “Lần theo P101 là đủ năm lớp: ER mô tả phòng/tiện nghi; bảng lưu phòng một dòng, tiện nghi nhiều dòng; khóa nối hợp đồng; SQL ghép/tổng hợp; web hiển thị lại thành hồ sơ phòng.”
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

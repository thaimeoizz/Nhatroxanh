# HƯỚNG DẪN CHẠY THỬ VÀ ĐỐI CHIẾU VỚI GIAO DIỆN WEB

Tài liệu này hướng dẫn cách chạy thử bộ câu lệnh trong `truy_van.sql` trên chính cơ sở dữ liệu của hệ thống, và cách đối chiếu kết quả thu được với số liệu đang hiển thị trên ứng dụng web.

File `schema.sql` chỉ tạo **cấu trúc** 11 bảng, không chèn dữ liệu mẫu. Vì vậy mọi con số nhận được khi chạy truy vấn đều là số liệu thật của nhà trọ, và sẽ khác nhau tùy theo dữ liệu đang có.

---

## 1. Chuẩn bị

1. Mở dự án trên **Supabase**.
2. Vào **SQL Editor** → **New query**.
3. Muốn chạy câu nào thì copy đúng câu đó trong file `truy_van.sql`, dán vào rồi bấm **Run**.

Các nhóm **A, B, C, D, E, G** chỉ đọc dữ liệu nên chạy bao nhiêu lần cũng không sao. Nhóm **F** đã được vô hiệu hóa bằng dấu `--`, không bỏ dấu đó ra.

---

## 2. Cách đối chiếu: chạy một câu, mở một màn hình

Điểm quan trọng nhất khi trình bày là **mỗi câu lệnh đều tương ứng với một màn hình cụ thể trên web**. Bảng dưới đây liệt kê các cặp dễ đối chiếu nhất.

| Câu lệnh | Chạy xong được gì | Mở màn hình nào để so |
|---|---|---|
| A1 | Danh sách phòng và giá thuê | Phòng trọ |
| A5 | Số phòng theo từng trạng thái | Tổng quan |
| B1 | Phòng kèm tiện nghi | Phòng trọ |
| B3 | Khách thuê và hợp đồng của họ | Khách thuê |
| B4 | Hóa đơn kèm tên phòng và khách chính | Hóa đơn & Điện nước |
| C1 | Tổng số phòng, số đang thuê, tỉ lệ lấp đầy | Tổng quan |
| C3 | Doanh thu, đã thu, còn nợ từng kỳ tháng | Hóa đơn & Điện nước |
| C5 | Tổng thu và tổng chi theo loại phiếu | Thu chi |
| C6 | Quỹ tiền cọc đang giữ | Thu chi |
| C7 | Số điện và số nước tiêu thụ kỳ gần nhất | Hóa đơn & Điện nước |
| C8 | Số sự cố và chi phí bảo trì theo trạng thái | Bảo trì & Sự cố |
| D4 | Các phòng còn nợ cần thu | Tổng quan |
| E2 | Doanh thu từng tháng và lũy kế | Báo cáo |
| E5 | Hợp đồng còn bao nhiêu ngày, sắp hết hạn hay chưa | Hợp đồng |
| E6 | Lịch sử thay đổi đơn giá dịch vụ | Dịch vụ |

**Ví dụ cách trình bày câu C1:**

> "Thưa thầy, câu C1 đếm tổng số phòng và số phòng đang thuê rồi tính tỉ lệ lấp đầy. Em chạy câu này thì ra tổng cộng bao nhiêu phòng, trong đó đang thuê bao nhiêu, tỉ lệ bao nhiêu phần trăm. Con số này đúng bằng con số đang hiển thị ở trang Tổng quan của ứng dụng."

---

## 3. Những câu có thể trả về ít dòng hoặc trống

Không phải lỗi, chỉ do dữ liệu chưa rơi vào điều kiện lọc:

| Câu | Khi nào có thể trống |
|---|---|
| A2 | Không còn phòng nào đang trống |
| D1 | Phòng nào cũng đã từng có hóa đơn |
| D2 | Khách nào cũng đã có hợp đồng |
| D4 | Không còn hóa đơn nào chưa thu |
| G1, G2 | Dữ liệu không có lỗi — **trống là kết quả tốt** |

Nếu thầy hỏi vì sao câu nào đó ra bảng trống, trả lời theo mẫu:

> "Thưa thầy, câu này lọc theo điều kiện … Hiện dữ liệu của em chưa có bản ghi nào thỏa điều kiện đó nên kết quả rỗng. Câu lệnh vẫn chạy đúng ạ."

---

## 4. Kiểm tra nhanh xem cấu trúc có đúng không

Chạy câu sau để xem cơ sở dữ liệu có đủ 11 bảng:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

Và chạy câu G3 trong `truy_van.sql` để biết mỗi bảng đang có bao nhiêu bản ghi.

---

## 5. Ba câu nên thuộc để trình bày

Nếu được yêu cầu chạy thử tại chỗ, ba câu dưới đây dễ giải thích và chắc chắn có kết quả:

| Câu | Tác dụng | Vì sao nên chọn |
|---|---|---|
| C1 | Tính tỉ lệ lấp đầy phòng | Con số hiện ngay ở trang Tổng quan, dễ đối chiếu |
| C3 | Doanh thu, đã thu, còn nợ từng tháng | Cho thấy nghiệp vụ cốt lõi của nhà trọ |
| E5 | Hợp đồng còn bao nhiêu ngày | Liên hệ trực tiếp với sơ đồ ER ở thuộc tính dẫn xuất |

# Nhà Trọ Xanh — Hệ thống quản lý nhà trọ

> Đồ án môn **Hệ quản trị cơ sở dữ liệu** — báo cáo mô hình thực thể – liên kết và cài đặt cơ sở dữ liệu
> Hệ thống quản lý phòng trọ: theo dõi người thuê, hợp đồng, điện nước, hóa đơn, thu chi, bảo trì và báo cáo doanh thu.

---

## 1. Giới thiệu

**Nhà Trọ Xanh** là ứng dụng web hỗ trợ chủ nhà trọ quản lý toàn bộ hoạt động kinh doanh trên một giao diện duy nhất. Hệ thống cho phép quản lý phòng trọ, người thuê, hợp đồng thuê phòng; tự động chốt chỉ số điện nước và tính hóa đơn hàng tháng; theo dõi thu chi, tiền cọc, công nợ; quản lý sự cố bảo trì; và thống kê doanh thu, tỉ lệ lấp đầy phòng.

Dữ liệu được lưu trữ tập trung trên **Supabase (PostgreSQL)**. Người dùng đăng nhập bằng tài khoản **Google** thông qua **Firebase Authentication**.

---

## 2. Tính năng chính

| Module | Chức năng |
|---|---|
| **Phòng trọ** | Quản lý danh sách phòng theo trạng thái (đã thuê / trống / bảo trì), thêm – sửa – xóa phòng, gán khách thuê vào phòng |
| **Người thuê** | Lưu trữ thông tin khách thuê (họ tên, CCCD, số điện thoại, quê quán, phương tiện), hỗ trợ nhiều người ở chung một phòng |
| **Hợp đồng** | Tạo và quản lý hợp đồng thuê phòng, theo dõi thời hạn, cảnh báo hợp đồng sắp hết hạn, quyết toán và hoàn cọc khi trả phòng |
| **Hóa đơn & Điện nước** | Chốt chỉ số điện/nước theo kỳ, tính tiền theo đồng hồ / theo người / theo phòng, tính tiền phòng theo ngày (pro-rata), các khoản dịch vụ (wifi, rác, gửi xe), thanh toán từng phần, tạo mã VietQR |
| **Thu chi** | Sổ quỹ thu – chi, tự động ghi nhận từ hóa đơn và phiếu bảo trì |
| **Bảo trì & Sự cố** | Tiếp nhận và xử lý phiếu sự cố, phân bổ chi phí giữa chủ nhà và khách thuê |
| **Dịch vụ** | Quản lý danh mục dịch vụ, đơn giá và lịch sử thay đổi giá |
| **Báo cáo** | Thống kê doanh thu theo tháng, tỉ lệ lấp đầy phòng, tiền cọc đang giữ, danh sách công nợ cần thu |
| **Cài đặt** | Cấu hình đơn giá điện/nước, thông tin ngân hàng nhận thanh toán VietQR, sao lưu và khôi phục dữ liệu |

---

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Giao diện | React 19, TypeScript, Vite |
| Giao diện người dùng | Tailwind CSS 4, Lucide React, Motion |
| Xác thực | Firebase Authentication (đăng nhập Google) |
| Cơ sở dữ liệu | Supabase (PostgreSQL) |
| Máy chủ ứng dụng | Express |

---

## 4. Cấu trúc thư mục

```
src/
├── App.tsx                    # Điều hướng và bố cục chính của ứng dụng
├── main.tsx                   # Điểm khởi chạy
├── types.ts                   # Định nghĩa các kiểu dữ liệu của hệ thống
├── supabase.ts                # Khởi tạo kết nối Supabase
├── firebase.ts                # Khởi tạo kết nối Firebase Authentication
├── mockData.ts                # Dữ liệu mẫu
├── context/
│   └── RentalContext.tsx      # Quản lý trạng thái toàn cục và xử lý nghiệp vụ
├── services/
│   └── supabaseRepository.ts  # Tầng truy xuất dữ liệu, ánh xạ giữa giao diện và PostgreSQL
├── components/                # Thành phần giao diện dùng chung (Header, Sidebar, các hộp thoại)
├── views/                     # Các màn hình chức năng (9 màn hình)
└── utils/                     # Xử lý tính tiền, báo cáo, VietQR, xuất dữ liệu, kiểm tra dữ liệu
```

---

## 5. Thiết kế cơ sở dữ liệu

Hệ thống sử dụng **PostgreSQL** trên nền tảng **Supabase**, gồm **11 bảng**:

| STT | Bảng | Mô tả |
|---|---|---|
| 1 | `phongtro` | Thông tin phòng trọ: mã phòng, tên phòng, giá thuê, tầng, diện tích, trạng thái |
| 2 | `tiennghiphong` | Tiện nghi của từng phòng |
| 3 | `khachthue` | Thông tin khách thuê: họ tên, số điện thoại, CCCD, quê quán, biển số xe |
| 4 | `hopdong` | Hợp đồng thuê phòng: số hợp đồng, phòng, thời hạn, tiền cọc |
| 5 | `thamgia` | Bảng liên kết giữa hợp đồng và khách thuê, kèm vai trò (đại diện / thành viên) |
| 6 | `hoadon` | Hóa đơn tiền phòng và điện nước theo kỳ: chỉ số cũ – mới, thành tiền, trạng thái thanh toán |
| 7 | `dichvu` | Danh mục dịch vụ: tên dịch vụ, đơn giá, hình thức tính |
| 8 | `sudung` | Bảng liên kết giữa hóa đơn và dịch vụ, lưu đơn giá tại thời điểm lập hóa đơn |
| 9 | `lichsugia` | Lịch sử thay đổi giá dịch vụ theo thời gian |
| 10 | `phieuthuchi` | Phiếu thu và phiếu chi |
| 11 | `sucobaotri` | Phiếu sự cố bảo trì: nội dung, chi phí, bên chịu trách nhiệm, trạng thái xử lý |

Quan hệ chính giữa các bảng:

- Một phòng (`phongtro`) có nhiều tiện nghi (`tiennghiphong`) và có thể phát sinh nhiều hợp đồng (`hopdong`).
- Một hợp đồng (`hopdong`) có nhiều khách thuê (`khachthue`) thông qua bảng trung gian `thamgia`.
- Một hóa đơn (`hoadon`) thuộc về một phòng, sử dụng nhiều dịch vụ (`dichvu`) thông qua bảng trung gian `sudung`.
- `lichsugia` lưu lịch sử biến động giá của từng dịch vụ.

Một số thông tin cấu hình của người dùng (thông tin nhà trọ, tài khoản ngân hàng nhận thanh toán, thông báo) được lưu cục bộ trên trình duyệt.

---

## 6. Hướng dẫn cài đặt và chạy ứng dụng

### Yêu cầu hệ thống

- Node.js phiên bản 18 trở lên (hoặc Bun)
- Trình duyệt hiện đại (Chrome, Edge, Safari)
- Tài khoản Google
- Một project trên Supabase và một project trên Firebase

### Cài đặt

```bash
# Tải mã nguồn về máy
git clone https://github.com/thaimeoizz/Nhatroxanh.git
cd Nhatroxanh

# Cài đặt các thư viện phụ thuộc
npm install
```

### Cấu hình

Tạo file `.env` tại thư mục gốc của dự án với nội dung sau:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Trong đó `<project-ref>` và `<anon-key>` lấy tại **Supabase Dashboard → Project Settings → API**.

Thông tin cấu hình Firebase được khai báo trong file `firebase-applet-config.json`.

> **Lưu ý:** Cơ sở dữ liệu cần được khởi tạo đủ 11 bảng như mô tả tại mục 5 (xem file `schema.sql`). Trong Firebase Console, bật phương thức đăng nhập **Google** tại **Authentication → Sign-in method**.

### Chạy ứng dụng

```bash
npm run dev
```

Truy cập **http://localhost:3000**, đăng nhập bằng tài khoản Google để sử dụng.

### Các lệnh khác

| Lệnh | Chức năng |
|---|---|
| `npm run dev` | Chạy ứng dụng ở chế độ phát triển |
| `npm run build` | Đóng gói ứng dụng cho môi trường production |
| `npm run preview` | Xem trước bản đóng gói |
| `npm run lint` | Kiểm tra lỗi kiểu dữ liệu TypeScript |

---

## 7. Kiến trúc hệ thống

```
┌─────────────────────────────┐
│   Giao diện (React + Vite)  │
└──────────┬──────────┬───────┘
           │          │
 Đăng nhập │          │ Đọc / ghi dữ liệu
           ▼          ▼
┌──────────────┐   ┌─────────────────────┐
│ Firebase Auth│   │ Supabase PostgreSQL │
│  (Google)    │   │     (11 bảng)       │
└──────────────┘   └─────────────────────┘
```

Ứng dụng cập nhật giao diện ngay khi người dùng thao tác, sau đó đồng bộ thay đổi lên Supabase. Dữ liệu được nạp lại từ Supabase mỗi khi mở ứng dụng.

---

## 8. Ghi chú

- Hệ thống phục vụ quản lý một khu nhà trọ; mọi tài khoản đăng nhập thao tác trên cùng một không gian dữ liệu. Hướng phát triển: bổ sung cột `user_id` và áp dụng Row Level Security (RLS) để phân tách dữ liệu theo từng chủ nhà.

---

## 9. Thông tin đồ án

- **Tên đề tài:** Xây dựng hệ thống quản lý nhà trọ Nhà Trọ Xanh
- **Môn học:** Hệ quản trị cơ sở dữ liệu
- **Sinh viên thực hiện:** Nguyễn Quang Thái — 22001351; Nguyễn Thị Mỹ Linh — 22001327
- **Báo cáo:** `BAO_CAO_CSDL.pdf` (bản Markdown: `BAO_CAO_CSDL.md`)

### Các file chính

| File | Nội dung |
|---|---|
| `schema.sql` | Cấu trúc 11 bảng PostgreSQL: khóa chính, khóa ngoại, ràng buộc, chỉ mục và dữ liệu mẫu |
| `truy_van.sql` | 48 câu lệnh SQL chia 7 nhóm: truy vấn, kết hợp, thống kê, truy vấn lồng, nâng cao, thay đổi dữ liệu, kiểm tra toàn vẹn |
| `BAO_CAO_CSDL.pdf` | Báo cáo đề tài: mô hình ER, thiết kế cơ sở dữ liệu, các câu lệnh SQL và báo cáo khả dĩ |
| `KET_QUA_MONG_DOI.md` | Kết quả đúng của từng câu lệnh khi chạy trên bộ dữ liệu mẫu |
| `hinh/so_do_ER.jpg` | Sơ đồ thực thể – liên kết của hệ thống |

Nội dung mô hình thực thể – liên kết (sơ đồ, mô tả 8 thực thể, 7 mối liên kết và các ràng buộc) nằm ở Chương 3 của báo cáo. Phần cài đặt trên PostgreSQL và giao diện web trình bày ở các chương tiếp theo.

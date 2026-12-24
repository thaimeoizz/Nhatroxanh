-- ============================================================================
-- NHÀ TRỌ XANH — CÁC CÂU LỆNH SQL TRUY VẤN
-- ============================================================================
-- Môn học        : Hệ quản trị cơ sở dữ liệu
-- Cơ sở dữ liệu  : PostgreSQL
-- Danh mục       : A. Truy vấn cơ bản
--                  B. Truy vấn kết hợp
--                  C. Truy vấn thống kê
--                  D. Truy vấn lồng
--                  E. Truy vấn nâng cao
--                  F. Thay đổi dữ liệu   (CHỈ dùng trên dữ liệu mẫu)
--                  G. Kiểm tra toàn vẹn và view
--
-- GHI CHÚ QUAN TRỌNG
-- ----------------------------------------------------------------------------
-- Các câu trong file này viết theo hướng KHÔNG gắn cứng dữ liệu mẫu, nên chạy
-- được trên mọi cơ sở dữ liệu nhà trọ đã tạo đủ 11 bảng của schema.sql.
--
--   * Không cố định năm, không cố định mã phòng, không cố định kỳ tháng.
--     Câu lệnh tự lấy theo dữ liệu đang có trong bảng.
--   * Các nhóm A, B, C, D, E, G chỉ ĐỌC dữ liệu, chạy bao nhiêu lần cũng được.
--   * Nhóm F làm THAY ĐỔI hoặc XÓA dữ liệu. Toàn bộ nhóm này đã được vô hiệu
--     hóa bằng dấu "--" ở đầu dòng, chỉ dùng khi thử trên dữ liệu mẫu. Nếu bạn
--     đang dùng cơ sở dữ liệu thật thì KHÔNG bỏ dấu "--" ở nhóm F.
-- ============================================================================

-- ============================================================================
-- A. TRUY VẤN CƠ BẢN (SELECT, WHERE, ORDER BY, LIKE, BETWEEN)
-- ============================================================================

-- A1. Liệt kê toàn bộ phòng trọ, sắp xếp theo giá thuê tăng dần
SELECT ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai
FROM phongtro
ORDER BY gia_thue ASC;

-- A2. Các phòng đang trống, giá thuê dưới mức giá trung bình của khu trọ
--     (tự tính theo dữ liệu thật, không gắn cứng một con số)
SELECT ma_phong, ten_phong, gia_thue, trang_thai
FROM phongtro
WHERE trang_thai = 'Trống'
  AND gia_thue < (SELECT AVG(gia_thue) FROM phongtro)
ORDER BY gia_thue;

-- A3. Tìm khách thuê theo tên (khớp một phần, không phân biệt hoa thường)
--     Đổi chữ 'an' thành tên cần tìm
SELECT ma_khach, ho_ten, so_dien_thoai, que_quan
FROM khachthue
WHERE lower(ho_ten) LIKE '%an%'
ORDER BY ho_ten;

-- A4. Các hợp đồng có thời hạn trong năm gần nhất đang có dữ liệu
SELECT so_hop_dong, ma_phong, ngay_bat_dau, ngay_ket_thuc, tien_coc
FROM hopdong
WHERE ngay_bat_dau >= date_trunc('year', CURRENT_DATE)::date - INTERVAL '1 year'
  AND ngay_bat_dau <  date_trunc('year', CURRENT_DATE)::date + INTERVAL '1 year'
ORDER BY ngay_bat_dau;

-- A5. Đếm số phòng theo từng trạng thái
SELECT trang_thai, COUNT(*) AS so_phong
FROM phongtro
GROUP BY trang_thai
ORDER BY so_phong DESC;

-- ============================================================================
-- B. TRUY VẤN KẾT HỢP (JOIN)
-- ============================================================================

-- B1. Danh sách phòng kèm tiện nghi (gộp thành một chuỗi)
SELECT p.ma_phong,
       p.ten_phong,
       p.gia_thue,
       string_agg(t.tien_nghi, ', ' ORDER BY t.tien_nghi) AS tien_nghi
FROM phongtro p
LEFT JOIN tiennghiphong t ON t.ma_phong = p.ma_phong
GROUP BY p.ma_phong, p.ten_phong, p.gia_thue
ORDER BY p.ma_phong;

-- B2. Hợp đồng kèm thông tin phòng
SELECT h.so_hop_dong,
       p.ten_phong,
       p.gia_thue,
       h.ngay_bat_dau,
       h.ngay_ket_thuc,
       h.tien_coc
FROM hopdong h
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY h.ngay_bat_dau;

-- B3. Khách thuê và hợp đồng họ đang tham gia
SELECT k.ma_khach,
       k.ho_ten,
       k.so_dien_thoai,
       h.so_hop_dong,
       p.ten_phong,
       tg.vai_tro
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
JOIN hopdong h  ON h.so_hop_dong = tg.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY k.ho_ten;

-- B4. Hóa đơn kèm thông tin phòng và khách chính
SELECT hd.ma_hoa_don,
       hd.ky_thang,
       p.ten_phong,
       k.ho_ten AS khach_chinh,
       hd.tong_tien,
       hd.trang_thai_thu
FROM hoadon hd
JOIN hopdong h  ON h.so_hop_dong = hd.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
LEFT JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
LEFT JOIN khachthue k ON k.ma_khach = tg.ma_khach
ORDER BY hd.ky_thang DESC, hd.ma_hoa_don;

-- B5. Chi tiết hóa đơn: các dịch vụ và đơn giá đã chốt
SELECT hd.ma_hoa_don,
       dv.ten_dich_vu,
       sd.don_gia_chot,
       dv.cach_tinh
FROM sudung sd
JOIN hoadon hd ON hd.ma_hoa_don = sd.ma_hoa_don
JOIN dichvu dv ON dv.ma_dich_vu = sd.ma_dich_vu
ORDER BY hd.ma_hoa_don, dv.ten_dich_vu;

-- B6. Phiếu thu chi kèm nội dung hóa đơn (nếu có)
SELECT pc.ma_phieu,
       pc.loai_phieu,
       pc.so_tien,
       pc.ngay_giao_dich,
       COALESCE(hd.ma_hoa_don, '(thu/chi tay)') AS hoa_don
FROM phieuthuchi pc
LEFT JOIN hoadon hd ON hd.ma_hoa_don = pc.ma_hoa_don
ORDER BY pc.ngay_giao_dich DESC;

-- B7. Sự cố bảo trì kèm phòng
SELECT sc.ma_su_co, p.ten_phong, sc.tieu_de, sc.chi_phi, sc.ben_chiu_chi_phi, sc.trang_thai
FROM sucobaotri sc
JOIN phongtro p ON p.ma_phong = sc.ma_phong
ORDER BY sc.trang_thai, sc.chi_phi DESC;

-- ============================================================================
-- C. TRUY VẤN THỐNG KÊ (GROUP BY, HAVING, CÁC HÀM GỘP)
-- ============================================================================

-- C1. Doanh thu theo từng kỳ tháng (tất cả các kỳ đang có dữ liệu)
SELECT hd.ky_thang,
       COUNT(*)                  AS so_hoa_don,
       SUM(hd.tong_tien)         AS tong_tien_hoa_don,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang
ORDER BY hd.ky_thang;

-- C2. Doanh thu theo từng phòng trong năm gần nhất đang có hóa đơn
--     (tự lấy năm lớn nhất trong bảng hoadon, không gắn cứng 2026)
SELECT p.ma_phong,
       p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_ky,
       SUM(hd.tong_tien)    AS doanh_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
WHERE hd.ky_thang LIKE (
        SELECT MAX(LEFT(ky_thang, 4)) FROM hoadon
      ) || '-%'
GROUP BY p.ma_phong, p.ten_phong
ORDER BY doanh_thu DESC;

-- C3. Tổng thu / tổng chi theo loại phiếu (tính trên toàn bộ sổ, mọi năm)
SELECT pc.loai_phieu,
       COUNT(*)          AS so_phieu,
       SUM(pc.so_tien)   AS tong_tien,
       AVG(pc.so_tien)   AS trung_binh
FROM phieuthuchi pc
GROUP BY pc.loai_phieu
ORDER BY pc.loai_phieu;

-- C4. Tổng số điện / nước đã tiêu thụ trong kỳ tháng gần nhất có hóa đơn
--     (tự lấy kỳ lớn nhất trong bảng hoadon)
SELECT (SELECT MAX(ky_thang) FROM hoadon)  AS ky_gan_nhat,
       SUM(hd.dien_moi - hd.dien_cu)       AS tong_dien_kwh,
       SUM(hd.nuoc_moi - hd.nuoc_cu)       AS tong_nuoc_m3
FROM hoadon hd
WHERE hd.ky_thang = (SELECT MAX(ky_thang) FROM hoadon);

-- C5. Phòng tiêu thụ điện nhiều nhất từng kỳ
SELECT hd.ky_thang,
       p.ten_phong,
       (hd.dien_moi - hd.dien_cu) AS dien_tieu_thu
FROM hoadon hd
JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
WHERE (hd.dien_moi - hd.dien_cu) = (
    SELECT MAX(h2.dien_moi - h2.dien_cu)
    FROM hoadon h2
    WHERE h2.ky_thang = hd.ky_thang
)
ORDER BY hd.ky_thang;

-- C6. Các dịch vụ có tổng giá trị cao nhất (theo đơn giá chốt)
SELECT dv.ten_dich_vu,
       COUNT(*)             AS so_lan_dung,
       SUM(sd.don_gia_chot) AS tong_gia_tri
FROM sudung sd
JOIN dichvu dv ON dv.ma_dich_vu = sd.ma_dich_vu
GROUP BY dv.ten_dich_vu
ORDER BY tong_gia_tri DESC;

-- C7. Tỷ lệ lấp đầy phòng (số phòng đang thuê / tổng số phòng)
SELECT COUNT(*)                                                          AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')                   AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống')                       AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì')                     AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê') / NULLIF(COUNT(*), 0), 2)
                                                                           AS ty_le_lap_day_pct
FROM phongtro;

-- C8. Các phòng còn nợ, sắp theo số tiền nợ giảm dần
--     (lấy mọi phòng còn nợ, không đặt ngưỡng cứng nên luôn có kết quả nếu có nợ)
SELECT p.ten_phong,
       SUM(hd.tong_tien) AS tong_no
FROM hoadon hd
JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
JOIN phongtro p ON p.ma_phong = h.ma_phong
WHERE hd.trang_thai_thu IN ('Chưa thu', 'Thu 1 phần', 'Quá hạn')
GROUP BY p.ten_phong
HAVING SUM(hd.tong_tien) > 0
ORDER BY tong_no DESC;

-- ============================================================================
-- D. TRUY VẤN LỒNG (SUBQUERY) & TOÁN TỬ TẬP HỢP
-- ============================================================================

-- D1. Khách thuê chưa từng tham gia hợp đồng nào
SELECT ma_khach, ho_ten, so_dien_thoai
FROM khachthue
WHERE ma_khach NOT IN (SELECT ma_khach FROM thamgia WHERE ma_khach IS NOT NULL);

-- D2. Phòng chưa từng phát sinh hóa đơn
SELECT p.ma_phong, p.ten_phong, p.trang_thai
FROM phongtro p
WHERE p.ma_phong NOT IN (
    SELECT DISTINCT h.ma_phong
    FROM hopdong h
    JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
);

-- D3. Khách chính của phòng đang thuê
SELECT p.ten_phong, k.ho_ten, k.so_dien_thoai
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
JOIN khachthue k ON k.ma_khach = tg.ma_khach
WHERE p.trang_thai = 'Đang thuê'
ORDER BY p.ten_phong;

-- D4. Hóa đơn có tổng tiền cao hơn trung bình toàn hệ thống
SELECT ma_hoa_don, ky_thang, tong_tien
FROM hoadon
WHERE tong_tien > (SELECT AVG(tong_tien) FROM hoadon)
ORDER BY tong_tien DESC;

-- D5. Kỳ tháng có doanh thu cao nhất
SELECT ky_thang, SUM(tong_tien) AS doanh_thu
FROM hoadon
GROUP BY ky_thang
HAVING SUM(tong_tien) >= ALL (SELECT SUM(tong_tien) FROM hoadon GROUP BY ky_thang);

-- D6. Ba khách thuê tham gia nhiều hợp đồng nhất
SELECT k.ho_ten, COUNT(*) AS so_hop_dong
FROM khachthue k
JOIN thamgia tg ON tg.ma_khach = k.ma_khach
GROUP BY k.ho_ten
ORDER BY so_hop_dong DESC, k.ho_ten
LIMIT 3;

-- ============================================================================
-- E. TRUY VẤN NÂNG CAO (HÀM CỬA SỔ, CTE, CASE)
-- ============================================================================

-- E1. Xếp hạng phòng theo doanh thu (RANK)
SELECT p.ten_phong,
       SUM(hd.tong_tien) AS doanh_thu,
       RANK() OVER (ORDER BY SUM(hd.tong_tien) DESC) AS xep_hang
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
GROUP BY p.ten_phong
ORDER BY xep_hang;

-- E2. Tổng lũy kế doanh thu theo tháng (hàm cửa sổ)
SELECT ky_thang,
       SUM(tong_tien)                             AS doanh_thu_thang,
       SUM(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS luy_ke
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;

-- E3. So sánh doanh thu tháng sau với tháng trước (LAG)
SELECT ky_thang,
       SUM(tong_tien) AS doanh_thu,
       LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS thang_truoc,
       SUM(tong_tien) - LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS chenh_lech
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;

-- E4. Phân loại hóa đơn theo mức giá trị, chia theo trung bình thực tế
--     (tự tính ngưỡng theo dữ liệu thật thay vì một con số cố định)
SELECT ma_hoa_don,
       tong_tien,
       CASE
           WHEN tong_tien >= (SELECT AVG(tong_tien) FROM hoadon) * 1.2 THEN 'Cao'
           WHEN tong_tien >= (SELECT AVG(tong_tien) FROM hoadon) * 0.8 THEN 'Trung bình'
           ELSE 'Thấp'
       END AS nhom_gia_tri
FROM hoadon
ORDER BY tong_tien DESC;

-- E5. Danh sách khách thuê và số hợp đồng từng người đã tham gia (CTE)
WITH khach_hopdong AS (
    SELECT tg.ma_khach, COUNT(*) AS so_hop_dong
    FROM thamgia tg
    GROUP BY tg.ma_khach
)
SELECT k.ho_ten, COALESCE(kd.so_hop_dong, 0) AS so_hop_dong
FROM khachthue k
LEFT JOIN khach_hopdong kd ON kd.ma_khach = k.ma_khach
ORDER BY so_hop_dong DESC, k.ho_ten;

-- E6. Doanh thu theo nguồn: tiền điện và tiền nước
SELECT 'Tiền điện' AS nguon,
       COALESCE(SUM((hd.dien_moi - hd.dien_cu) * COALESCE(sd.don_gia_chot, 0)), 0) AS so_tien
FROM hoadon hd
LEFT JOIN sudung sd ON sd.ma_hoa_don = hd.ma_hoa_don
     AND sd.ma_dich_vu = (SELECT ma_dich_vu FROM dichvu WHERE ten_dich_vu = 'Tiền điện' LIMIT 1)
UNION ALL
SELECT 'Tiền nước',
       COALESCE(SUM((hd.nuoc_moi - hd.nuoc_cu) * COALESCE(sd.don_gia_chot, 0)), 0)
FROM hoadon hd
LEFT JOIN sudung sd ON sd.ma_hoa_don = hd.ma_hoa_don
     AND sd.ma_dich_vu = (SELECT ma_dich_vu FROM dichvu WHERE ten_dich_vu = 'Tiền nước' LIMIT 1)
ORDER BY so_tien DESC;

-- E7. Tính thuộc tính dẫn xuất thoi_han_con_lai của hợp đồng
--     Thuộc tính này có trong sơ đồ ER nhưng KHÔNG lưu thành cột trong bảng,
--     vì giá trị của nó tính ra được từ ngay_ket_thuc. Đây là cách tính.
SELECT h.so_hop_dong,
       p.ten_phong,
       h.ngay_bat_dau,
       h.ngay_ket_thuc,
       (h.ngay_ket_thuc - CURRENT_DATE) AS thoi_han_con_lai_ngay,
       CASE
           WHEN h.ngay_ket_thuc < CURRENT_DATE          THEN 'Đã hết hạn'
           WHEN h.ngay_ket_thuc - CURRENT_DATE <= 30    THEN 'Sắp hết hạn'
           ELSE 'Còn hiệu lực'
       END AS tinh_trang
FROM hopdong h
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY h.ngay_ket_thuc;

-- ============================================================================
-- F. CÁC CÂU LỆNH THAY ĐỔI DỮ LIỆU (INSERT / UPDATE / DELETE)
-- ============================================================================
-- *** CẢNH BÁO: nhóm này LÀM THAY ĐỔI và XÓA dữ liệu. ***
-- *** Toàn bộ đã được vô hiệu hóa bằng dấu "--". Chỉ dùng trên dữ liệu mẫu. ***
-- *** Nếu bạn đang chạy trên cơ sở dữ liệu thật thì KHÔNG bỏ dấu "--".      ***
-- ============================================================================

-- F1. Thêm phòng mới
-- INSERT INTO phongtro (ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai)
-- VALUES ('P999', 'Phòng thử nghiệm', 3500000, 3, 26, 'Trống');

-- F2. Thêm tiện nghi cho phòng vừa thêm
-- INSERT INTO tiennghiphong (ma_phong, tien_nghi)
-- VALUES ('P999', 'Máy lạnh'), ('P999', 'Wifi');

-- F3. Cập nhật giá thuê của một phòng trống bất kỳ
-- UPDATE phongtro SET gia_thue = gia_thue + 100000
-- WHERE ma_phong = (SELECT ma_phong FROM phongtro WHERE trang_thai = 'Trống' LIMIT 1);

-- F4. Chuyển trạng thái một phòng trống sang "Đang thuê"
-- UPDATE phongtro SET trang_thai = 'Đang thuê'
-- WHERE ma_phong = (SELECT ma_phong FROM phongtro WHERE trang_thai = 'Trống' LIMIT 1);

-- F5. Ghi nhận phiếu thu cho một hóa đơn chưa thu
-- INSERT INTO phieuthuchi (ma_phieu, ma_hoa_don, loai_phieu, so_tien, ngay_giao_dich)
-- SELECT 'PTC-TEST', ma_hoa_don, 'Thu', tong_tien, CURRENT_DATE
-- FROM hoadon WHERE trang_thai_thu <> 'Đã thu' ORDER BY ma_hoa_don LIMIT 1;

-- F6. Cập nhật trạng thái hóa đơn vừa thu thành "Đã thu"
-- UPDATE hoadon SET trang_thai_thu = 'Đã thu'
-- WHERE ma_hoa_don = (SELECT ma_hoa_don FROM phieuthuchi WHERE ma_phieu = 'PTC-TEST');

-- F7. Xóa phiếu thu vừa tạo
-- DELETE FROM phieuthuchi WHERE ma_phieu = 'PTC-TEST';

-- F8. Xóa một hợp đồng cùng toàn bộ dữ liệu con của nó
--     Vì khóa ngoại hoadon.so_hop_dong là RESTRICT, phải xóa theo đúng thứ tự:
--     phieuthuchi -> sudung -> hoadon -> thamgia -> hopdong
-- DELETE FROM phieuthuchi WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD-TEST');
-- DELETE FROM sudung      WHERE ma_hoa_don IN (SELECT ma_hoa_don FROM hoadon WHERE so_hop_dong = 'HD-TEST');
-- DELETE FROM hoadon      WHERE so_hop_dong = 'HD-TEST';
-- DELETE FROM thamgia     WHERE so_hop_dong = 'HD-TEST';
-- DELETE FROM hopdong     WHERE so_hop_dong = 'HD-TEST';

-- F9. Xóa một phòng đang trống cùng các tiện nghi của nó
-- DELETE FROM tiennghiphong WHERE ma_phong = (SELECT ma_phong FROM phongtro WHERE trang_thai = 'Trống' LIMIT 1);
-- DELETE FROM phongtro      WHERE ma_phong = (SELECT ma_phong FROM phongtro WHERE trang_thai = 'Trống' LIMIT 1);

-- ============================================================================
-- G. BẢO TRÌ DỮ LIỆU & KIỂM TRA TOÀN VẸN (chỉ đọc, an toàn)
-- ============================================================================

-- G1. Kiểm tra hóa đơn bị thiếu khóa ngoại (không khớp hợp đồng nào)
--     Kết quả trống nghĩa là dữ liệu tốt
SELECT hd.ma_hoa_don, hd.so_hop_dong
FROM hoadon hd
LEFT JOIN hopdong h ON h.so_hop_dong = hd.so_hop_dong
WHERE h.so_hop_dong IS NULL;

-- G2. Kiểm tra khách tham gia hợp đồng không tồn tại
--     Kết quả trống nghĩa là dữ liệu tốt
SELECT tg.so_hop_dong, tg.ma_khach
FROM thamgia tg
LEFT JOIN hopdong h ON h.so_hop_dong = tg.so_hop_dong
WHERE h.so_hop_dong IS NULL;

-- G3. Thống kê số bản ghi toàn bộ 11 bảng
SELECT 'phongtro' AS bang, COUNT(*) AS so_dong FROM phongtro
UNION ALL SELECT 'tiennghiphong', COUNT(*) FROM tiennghiphong
UNION ALL SELECT 'khachthue', COUNT(*) FROM khachthue
UNION ALL SELECT 'hopdong', COUNT(*) FROM hopdong
UNION ALL SELECT 'thamgia', COUNT(*) FROM thamgia
UNION ALL SELECT 'sucobaotri', COUNT(*) FROM sucobaotri
UNION ALL SELECT 'hoadon', COUNT(*) FROM hoadon
UNION ALL SELECT 'dichvu', COUNT(*) FROM dichvu
UNION ALL SELECT 'sudung', COUNT(*) FROM sudung
UNION ALL SELECT 'lichsugia', COUNT(*) FROM lichsugia
UNION ALL SELECT 'phieuthuchi', COUNT(*) FROM phieuthuchi;

-- G4. Tạo view tổng hợp doanh thu theo tháng (tiện dùng cho báo cáo)
CREATE OR REPLACE VIEW v_doanh_thu_theo_thang AS
SELECT hd.ky_thang,
       COUNT(*)            AS so_hoa_don,
       SUM(hd.tong_tien)   AS doanh_thu,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang;

-- G5. Tạo view danh sách phòng kèm khách chính
CREATE OR REPLACE VIEW v_phong_khach_chinh AS
SELECT p.ma_phong,
       p.ten_phong,
       p.gia_thue,
       p.trang_thai,
       k.ho_ten AS khach_chinh,
       k.so_dien_thoai
FROM phongtro p
LEFT JOIN hopdong h ON h.ma_phong = p.ma_phong
LEFT JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
LEFT JOIN khachthue k ON k.ma_khach = tg.ma_khach;

-- G6. Thử hai view vừa tạo (bỏ dấu "--" ở đầu dòng rồi chạy)
-- SELECT * FROM v_doanh_thu_theo_thang ORDER BY ky_thang;
-- SELECT * FROM v_phong_khach_chinh ORDER BY ma_phong;

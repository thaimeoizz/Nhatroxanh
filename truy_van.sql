-- ============================================================================
-- NHÀ TRỌ XANH — CÁC CÂU LỆNH SQL TRUY VẤN
-- ============================================================================
-- Môn học        : Hệ quản trị cơ sở dữ liệu
-- Cơ sở dữ liệu  : PostgreSQL (Supabase)
-- Danh mục       : A. Truy vấn cơ bản
--                  B. Truy vấn kết hợp
--                  C. Truy vấn thống kê
--                  D. Truy vấn lồng
--                  E. Truy vấn nâng cao
--                  F. Thay đổi dữ liệu   (đã vô hiệu hóa)
--                  G. Kiểm tra toàn vẹn và view
--
-- CÁCH ĐỌC FILE NÀY
-- ----------------------------------------------------------------------------
-- Mỗi câu đều ghi rõ nó phục vụ màn hình nào của ứng dụng web Nhà Trọ Xanh.
-- Nhờ vậy có thể đối chiếu trực tiếp: chạy câu lệnh rồi mở màn hình tương ứng
-- để so số liệu.
--
--   * Không câu nào gắn cứng năm, mã phòng hay kỳ tháng. Tất cả tự lấy theo
--     dữ liệu đang có trong cơ sở dữ liệu.
--   * Các nhóm A, B, C, D, E, G chỉ ĐỌC dữ liệu, chạy bao nhiêu lần cũng được.
--   * Nhóm F làm THAY ĐỔI dữ liệu nên đã được vô hiệu hóa bằng dấu "--".
-- ============================================================================

-- ============================================================================
-- A. TRUY VẤN CƠ BẢN
-- ============================================================================

-- A1. Danh sách toàn bộ phòng trọ, sắp theo giá thuê tăng dần
--     [Web] Trang Phòng trọ
SELECT ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai
FROM phongtro
ORDER BY gia_thue ASC;

-- A2. Các phòng đang trống, sắp theo giá thuê
--     [Web] Trang Phòng trọ — bộ lọc trạng thái "Trống"
SELECT ma_phong, ten_phong, gia_thue, tang, dien_tich
FROM phongtro
WHERE trang_thai = 'Trống'
ORDER BY gia_thue;

-- A3. Tìm khách thuê theo tên hoặc số điện thoại
--     [Web] Trang Khách thuê — ô tìm kiếm. Đổi chữ 'an' thành từ khóa cần tìm
SELECT ma_khach, ho_ten, so_dien_thoai, cccd, que_quan, bien_so_xe
FROM khachthue
WHERE lower(ho_ten) LIKE '%an%' OR so_dien_thoai LIKE '%an%'
ORDER BY ho_ten;

-- A4. Danh sách hợp đồng kèm thời hạn và tiền cọc
--     [Web] Trang Hợp đồng
SELECT so_hop_dong, ma_phong, ngay_bat_dau, ngay_ket_thuc, tien_coc
FROM hopdong
ORDER BY ngay_ket_thuc DESC;

-- A5. Đếm số phòng theo từng trạng thái
--     [Web] Trang Tổng quan
SELECT trang_thai, COUNT(*) AS so_phong
FROM phongtro
GROUP BY trang_thai
ORDER BY so_phong DESC;

-- ============================================================================
-- B. TRUY VẤN KẾT HỢP (JOIN)
-- ============================================================================

-- B1. Danh sách phòng kèm tiện nghi, gộp thành một chuỗi
--     [Web] Trang Phòng trọ
SELECT p.ma_phong,
       p.ten_phong,
       p.gia_thue,
       p.trang_thai,
       string_agg(t.tien_nghi, ', ' ORDER BY t.tien_nghi) AS tien_nghi
FROM phongtro p
LEFT JOIN tiennghiphong t ON t.ma_phong = p.ma_phong
GROUP BY p.ma_phong, p.ten_phong, p.gia_thue, p.trang_thai
ORDER BY p.ma_phong;

-- B2. Hợp đồng kèm tên phòng và giá thuê
--     [Web] Trang Hợp đồng
SELECT h.so_hop_dong,
       p.ten_phong,
       p.gia_thue,
       h.ngay_bat_dau,
       h.ngay_ket_thuc,
       h.tien_coc
FROM hopdong h
JOIN phongtro p ON p.ma_phong = h.ma_phong
ORDER BY h.ngay_ket_thuc DESC;

-- B3. Khách thuê và hợp đồng mà họ đang tham gia
--     [Web] Trang Khách thuê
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

-- B4. Hóa đơn kèm tên phòng và khách chính
--     [Web] Trang Hóa đơn & Điện nước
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

-- B5. Chi tiết các dịch vụ đã dùng trong từng hóa đơn
--     [Web] Trang Hóa đơn & Điện nước
SELECT hd.ma_hoa_don,
       dv.ten_dich_vu,
       sd.don_gia_chot,
       dv.cach_tinh
FROM sudung sd
JOIN hoadon hd ON hd.ma_hoa_don = sd.ma_hoa_don
JOIN dichvu dv ON dv.ma_dich_vu = sd.ma_dich_vu
ORDER BY hd.ma_hoa_don, dv.ten_dich_vu;

-- B6. Sự cố bảo trì kèm tên phòng
--     [Web] Trang Bảo trì & Sự cố
SELECT sc.ma_su_co,
       p.ten_phong,
       sc.tieu_de,
       sc.chi_phi,
       sc.ben_chiu_chi_phi,
       sc.trang_thai
FROM sucobaotri sc
JOIN phongtro p ON p.ma_phong = sc.ma_phong
ORDER BY sc.trang_thai, sc.chi_phi DESC;

-- ============================================================================
-- C. TRUY VẤN THỐNG KÊ
-- ============================================================================

-- C1. Tỉ lệ lấp đầy phòng
--     [Web] Trang Tổng quan và trang Báo cáo
SELECT COUNT(*)                                                        AS tong_phong,
       COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')                 AS dang_thue,
       COUNT(*) FILTER (WHERE trang_thai = 'Trống')                     AS trong,
       COUNT(*) FILTER (WHERE trang_thai = 'Bảo trì')                   AS bao_tri,
       ROUND(100.0 * COUNT(*) FILTER (WHERE trang_thai = 'Đang thuê')
             / NULLIF(COUNT(*), 0), 2)                                  AS ty_le_lap_day_pct
FROM phongtro;

-- C2. Số phòng theo trạng thái và giá thuê trung bình
--     [Web] Trang Báo cáo — tỉ lệ lấp đầy và giá trung bình
SELECT trang_thai,
       COUNT(*)      AS so_phong,
       AVG(gia_thue) AS gia_thue_trung_binh
FROM phongtro
GROUP BY trang_thai
ORDER BY so_phong DESC;

-- C3. Doanh thu, số đã thu và số còn nợ theo từng kỳ tháng
--     [Web] Trang Hóa đơn & Điện nước
SELECT ky_thang,
       COUNT(*)                   AS so_hoa_don,
       SUM(tong_tien)             AS doanh_thu,
       SUM(CASE WHEN trang_thai_thu = 'Đã thu'  THEN tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN trang_thai_thu <> 'Đã thu' THEN tong_tien ELSE 0 END) AS con_no
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang DESC;

-- C4. Doanh thu theo từng phòng
--     [Web] Trang Báo cáo
SELECT p.ma_phong,
       p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_ky,
       SUM(hd.tong_tien)    AS doanh_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
GROUP BY p.ma_phong, p.ten_phong
ORDER BY doanh_thu DESC;

-- C5. Tổng thu và tổng chi theo loại phiếu
--     [Web] Trang Thu chi
SELECT loai_phieu,
       COUNT(*)        AS so_phieu,
       SUM(so_tien)    AS tong_tien
FROM phieuthuchi
GROUP BY loai_phieu
ORDER BY loai_phieu;

-- C6. Quỹ tiền cọc đang giữ và số đã hoàn
--     [Web] Trang Thu chi — quỹ tiền cọc
SELECT SUM(CASE WHEN loai_phieu = 'Thu cọc'   THEN so_tien ELSE 0 END) AS tien_coc_da_thu,
       SUM(CASE WHEN loai_phieu = 'Hoàn cọc'  THEN so_tien ELSE 0 END) AS tien_coc_da_hoan,
       SUM(CASE WHEN loai_phieu = 'Thu cọc'   THEN so_tien ELSE 0 END)
     - SUM(CASE WHEN loai_phieu = 'Hoàn cọc'  THEN so_tien ELSE 0 END) AS quy_coc_dang_giu
FROM phieuthuchi;

-- C7. Điện nước đã tiêu thụ trong kỳ gần nhất có hóa đơn
--     [Web] Trang Hóa đơn & Điện nước và trang Báo cáo
SELECT (SELECT MAX(ky_thang) FROM hoadon) AS ky_gan_nhat,
       SUM(dien_moi - dien_cu)            AS tong_dien_kwh,
       SUM(nuoc_moi - nuoc_cu)            AS tong_nuoc_m3
FROM hoadon
WHERE ky_thang = (SELECT MAX(ky_thang) FROM hoadon);

-- C8. Sự cố theo trạng thái và tổng chi phí bảo trì
--     [Web] Trang Bảo trì & Sự cố
SELECT trang_thai,
       COUNT(*)    AS so_su_co,
       SUM(chi_phi) AS tong_chi_phi
FROM sucobaotri
GROUP BY trang_thai
ORDER BY tong_chi_phi DESC;

-- ============================================================================
-- D. TRUY VẤN LỒNG
-- ============================================================================

-- D1. Các phòng chưa từng phát sinh hóa đơn
--     [Web] Trang Phòng trọ
SELECT p.ma_phong, p.ten_phong, p.trang_thai
FROM phongtro p
WHERE p.ma_phong NOT IN (
    SELECT DISTINCT h.ma_phong
    FROM hopdong h
    JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
);

-- D2. Khách thuê chưa từng tham gia hợp đồng nào
--     [Web] Trang Khách thuê
SELECT ma_khach, ho_ten, so_dien_thoai
FROM khachthue
WHERE ma_khach NOT IN (SELECT ma_khach FROM thamgia WHERE ma_khach IS NOT NULL);

-- D3. Hóa đơn có tổng tiền cao hơn mức trung bình
--     [Web] Trang Hóa đơn & Điện nước
SELECT ma_hoa_don, ky_thang, tong_tien, trang_thai_thu
FROM hoadon
WHERE tong_tien > (SELECT AVG(tong_tien) FROM hoadon)
ORDER BY tong_tien DESC;

-- D4. Các phòng còn nợ cần thu tiền
--     [Web] Trang Tổng quan — danh sách hóa đơn chưa thu
SELECT p.ten_phong,
       COUNT(hd.ma_hoa_don) AS so_hoa_don_chua_thu,
       SUM(hd.tong_tien)    AS so_tien_can_thu
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
WHERE hd.trang_thai_thu <> 'Đã thu'
GROUP BY p.ten_phong
ORDER BY so_tien_can_thu DESC;

-- ============================================================================
-- E. TRUY VẤN NÂNG CAO
-- ============================================================================

-- E1. Xếp hạng các phòng theo doanh thu (hàm cửa sổ RANK)
--     [Web] Trang Báo cáo
SELECT p.ten_phong,
       SUM(hd.tong_tien) AS doanh_thu,
       RANK() OVER (ORDER BY SUM(hd.tong_tien) DESC) AS xep_hang
FROM phongtro p
JOIN hopdong h ON h.ma_phong = p.ma_phong
JOIN hoadon hd ON hd.so_hop_dong = h.so_hop_dong
GROUP BY p.ten_phong
ORDER BY xep_hang;

-- E2. Doanh thu từng tháng và tổng lũy kế
--     [Web] Trang Báo cáo — doanh thu theo tháng
SELECT ky_thang,
       SUM(tong_tien)                                AS doanh_thu_thang,
       SUM(SUM(tong_tien)) OVER (ORDER BY ky_thang)  AS luy_ke
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;

-- E3. So sánh doanh thu tháng sau với tháng trước (hàm LAG)
--     [Web] Trang Báo cáo
SELECT ky_thang,
       SUM(tong_tien) AS doanh_thu,
       LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang)               AS thang_truoc,
       SUM(tong_tien) - LAG(SUM(tong_tien)) OVER (ORDER BY ky_thang) AS chenh_lech
FROM hoadon
GROUP BY ky_thang
ORDER BY ky_thang;

-- E4. Cơ cấu doanh thu theo nguồn: tiền điện và tiền nước
--     [Web] Trang Báo cáo — cơ cấu doanh thu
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

-- E5. Hợp đồng kèm số ngày còn lại và tình trạng
--     [Web] Trang Hợp đồng — cảnh báo hợp đồng sắp hết hạn
--     Đây cũng là cách tính thuộc tính dẫn xuất thoi_han_con_lai trong sơ đồ ER
SELECT h.so_hop_dong,
       p.ten_phong,
       k.ho_ten AS khach_chinh,
       h.ngay_bat_dau,
       h.ngay_ket_thuc,
       (h.ngay_ket_thuc - CURRENT_DATE) AS so_ngay_con_lai,
       CASE
           WHEN h.ngay_ket_thuc < CURRENT_DATE       THEN 'Đã hết hạn'
           WHEN h.ngay_ket_thuc - CURRENT_DATE <= 30 THEN 'Sắp hết hạn'
           ELSE 'Còn hiệu lực'
       END AS tinh_trang
FROM hopdong h
JOIN phongtro p ON p.ma_phong = h.ma_phong
LEFT JOIN thamgia tg ON tg.so_hop_dong = h.so_hop_dong AND tg.vai_tro = 'Khách chính'
LEFT JOIN khachthue k ON k.ma_khach = tg.ma_khach
ORDER BY h.ngay_ket_thuc;

-- E6. Lịch sử thay đổi đơn giá của từng dịch vụ
--     [Web] Trang Dịch vụ
SELECT dv.ten_dich_vu,
       lsg.gia_cu,
       lsg.gia_moi,
       lsg.ngay_ap_dung,
       (lsg.gia_moi - lsg.gia_cu) AS chenh_lech
FROM lichsugia lsg
JOIN dichvu dv ON dv.ma_dich_vu = lsg.ma_dich_vu
ORDER BY lsg.ngay_ap_dung DESC;

-- ============================================================================
-- F. CÁC CÂU LỆNH THAY ĐỔI DỮ LIỆU (INSERT / UPDATE)
-- ============================================================================
-- *** CẢNH BÁO: nhóm này LÀM THAY ĐỔI dữ liệu thật. ***
-- *** Toàn bộ đã được vô hiệu hóa bằng dấu "--" ở đầu dòng. ***
-- ============================================================================

-- F1. Thêm một phòng trọ mới
--     [Web] Trang Phòng trọ — nút Thêm phòng
-- INSERT INTO phongtro (ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai)
-- VALUES ('P999', 'Phòng 999', 3000000, 3, 25, 'Trống');

-- F2. Cập nhật giá thuê của một phòng
--     [Web] Trang Phòng trọ — nút Sửa
-- UPDATE phongtro SET gia_thue = gia_thue + 100000 WHERE ma_phong = 'P999';

-- F3. Ghi nhận một phiếu thu cho hóa đơn
--     [Web] Trang Thu chi — lập phiếu thu
-- INSERT INTO phieuthuchi (ma_phieu, ma_hoa_don, loai_phieu, so_tien, ngay_giao_dich)
-- SELECT 'PTC-TEST', ma_hoa_don, 'Thu', tong_tien, CURRENT_DATE
-- FROM hoadon WHERE trang_thai_thu <> 'Đã thu' ORDER BY ma_hoa_don LIMIT 1;

-- F4. Cập nhật trạng thái hóa đơn sau khi đã thu đủ
--     [Web] Trang Hóa đơn & Điện nước
-- UPDATE hoadon SET trang_thai_thu = 'Đã thu'
-- WHERE ma_hoa_don = (SELECT ma_hoa_don FROM phieuthuchi WHERE ma_phieu = 'PTC-TEST');

-- ============================================================================
-- G. KIỂM TRA TOÀN VẸN VÀ VIEW
-- ============================================================================

-- G1. Kiểm tra hóa đơn không khớp hợp đồng nào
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

-- G3. Đếm số bản ghi hiện có của toàn bộ 11 bảng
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

-- G4. View doanh thu theo tháng, dùng cho trang Báo cáo
CREATE OR REPLACE VIEW v_doanh_thu_theo_thang AS
SELECT hd.ky_thang,
       COUNT(*)            AS so_hoa_don,
       SUM(hd.tong_tien)   AS doanh_thu,
       SUM(CASE WHEN hd.trang_thai_thu = 'Đã thu'  THEN hd.tong_tien ELSE 0 END) AS da_thu,
       SUM(CASE WHEN hd.trang_thai_thu <> 'Đã thu' THEN hd.tong_tien ELSE 0 END) AS con_no
FROM hoadon hd
GROUP BY hd.ky_thang;

-- G5. View danh sách phòng kèm khách chính, dùng cho trang Phòng trọ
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

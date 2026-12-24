-- ============================================================================
-- NHÀ TRỌ XANH — Hệ thống quản lý nhà trọ
-- Script khởi tạo cơ sở dữ liệu PostgreSQL (Supabase)
-- Đồ án môn: Hệ quản trị cơ sở dữ liệu
-- ----------------------------------------------------------------------------
-- Cách sử dụng:
--   Supabase Dashboard → SQL Editor → New query → dán toàn bộ file này → Run
--   (hoặc chạy bằng psql:  psql -f schema.sql)
-- ============================================================================

-- Xóa bảng cũ (theo đúng thứ tự con -> cha để không vi phạm khóa ngoại)
DROP TABLE IF EXISTS phieuthuchi CASCADE;
DROP TABLE IF EXISTS sudung CASCADE;
DROP TABLE IF EXISTS lichsugia CASCADE;
DROP TABLE IF EXISTS dichvu CASCADE;
DROP TABLE IF EXISTS hoadon CASCADE;
DROP TABLE IF EXISTS thamgia CASCADE;
DROP TABLE IF EXISTS hopdong CASCADE;
DROP TABLE IF EXISTS sucobaotri CASCADE;
DROP TABLE IF EXISTS khachthue CASCADE;
DROP TABLE IF EXISTS tiennghiphong CASCADE;
DROP TABLE IF EXISTS phongtro CASCADE;

-- ============================================================================
-- 1. PHONGTRO — Danh mục phòng trọ
-- ============================================================================
CREATE TABLE phongtro (
    ma_phong   VARCHAR(10)  NOT NULL,
    ten_phong  VARCHAR(100) NOT NULL,
    gia_thue   NUMERIC(12,0) NOT NULL DEFAULT 0,
    tang       INTEGER      NOT NULL DEFAULT 1,
    dien_tich  NUMERIC(8,2) NOT NULL DEFAULT 20,
    trang_thai VARCHAR(20)  NOT NULL DEFAULT 'Trống',
    CONSTRAINT pk_phongtro PRIMARY KEY (ma_phong),
    CONSTRAINT uq_phongtro_ten UNIQUE (ten_phong),
    CONSTRAINT ck_phongtro_gia_thue   CHECK (gia_thue >= 0),
    CONSTRAINT ck_phongtro_tang       CHECK (tang >= 1),
    CONSTRAINT ck_phongtro_dien_tich  CHECK (dien_tich > 0),
    CONSTRAINT ck_phongtro_trang_thai CHECK (trang_thai IN ('Trống', 'Đang thuê', 'Bảo trì'))
);

-- ============================================================================
-- 2. TIENNGHIPHONG — Tiện nghi của từng phòng (1 phòng - nhiều tiện nghi)
-- ============================================================================
CREATE TABLE tiennghiphong (
    ma_phong  VARCHAR(10)  NOT NULL,
    tien_nghi VARCHAR(100) NOT NULL,
    CONSTRAINT pk_tiennghiphong PRIMARY KEY (ma_phong, tien_nghi),
    CONSTRAINT fk_tiennghiphong_phong FOREIGN KEY (ma_phong)
        REFERENCES phongtro (ma_phong) ON DELETE CASCADE
);

-- ============================================================================
-- 3. KHACHTHUE — Hồ sơ khách thuê
-- ============================================================================
CREATE TABLE khachthue (
    ma_khach      VARCHAR(10)  NOT NULL,
    ho_ten        VARCHAR(120) NOT NULL,
    so_dien_thoai VARCHAR(20)  NULL,
    cccd          VARCHAR(20)  NULL,
    que_quan      VARCHAR(200) NULL,
    bien_so_xe    VARCHAR(20)  NULL,
    CONSTRAINT pk_khachthue PRIMARY KEY (ma_khach),
    CONSTRAINT uq_khachthue_cccd UNIQUE (cccd),
    CONSTRAINT ck_khachthue_bien_so CHECK (bien_so_xe IS NULL OR length(bien_so_xe) <= 20)
);

-- ============================================================================
-- 4. HOPDONG — Hợp đồng thuê phòng
-- ============================================================================
CREATE TABLE hopdong (
    so_hop_dong  VARCHAR(20)   NOT NULL,
    ma_phong     VARCHAR(10)   NOT NULL,
    ngay_bat_dau DATE          NOT NULL,
    ngay_ket_thuc DATE         NOT NULL,
    tien_coc     NUMERIC(12,0) NOT NULL DEFAULT 0,
    CONSTRAINT pk_hopdong PRIMARY KEY (so_hop_dong),
    CONSTRAINT fk_hopdong_phong FOREIGN KEY (ma_phong)
        REFERENCES phongtro (ma_phong) ON DELETE CASCADE,
    CONSTRAINT ck_hopdong_tien_coc CHECK (tien_coc >= 0),
    CONSTRAINT ck_hopdong_thoi_han CHECK (ngay_ket_thuc > ngay_bat_dau)
);

-- ============================================================================
-- 5. THAMGIA — Bảng trung gian: hợp đồng - khách thuê (nhiều - nhiều)
-- ============================================================================
CREATE TABLE thamgia (
    so_hop_dong VARCHAR(20) NOT NULL,
    ma_khach    VARCHAR(10) NOT NULL,
    vai_tro     VARCHAR(20) NOT NULL DEFAULT 'Người ở cùng',
    CONSTRAINT pk_thamgia PRIMARY KEY (so_hop_dong, ma_khach),
    CONSTRAINT fk_thamgia_hopdong FOREIGN KEY (so_hop_dong)
        REFERENCES hopdong (so_hop_dong) ON DELETE CASCADE,
    CONSTRAINT fk_thamgia_khach FOREIGN KEY (ma_khach)
        REFERENCES khachthue (ma_khach) ON DELETE CASCADE,
    CONSTRAINT ck_thamgia_vai_tro CHECK (vai_tro IN ('Khách chính', 'Người ở cùng'))
);

-- ============================================================================
-- 6. SUCOBAOTRI — Phiếu sự cố, bảo trì
-- ============================================================================
CREATE TABLE sucobaotri (
    ma_su_co         VARCHAR(10)   NOT NULL,
    ma_phong         VARCHAR(10)   NOT NULL,
    tieu_de          VARCHAR(200)  NOT NULL,
    chi_phi          NUMERIC(12,0) NOT NULL DEFAULT 0,
    ben_chiu_chi_phi VARCHAR(20)   NOT NULL DEFAULT 'Chủ trọ',
    trang_thai       VARCHAR(20)   NOT NULL DEFAULT 'Mới báo',
    CONSTRAINT pk_sucobaotri PRIMARY KEY (ma_su_co),
    CONSTRAINT fk_sucobaotri_phong FOREIGN KEY (ma_phong)
        REFERENCES phongtro (ma_phong) ON DELETE CASCADE,
    CONSTRAINT ck_sucobaotri_chi_phi  CHECK (chi_phi >= 0),
    CONSTRAINT ck_sucobaotri_ben_chiu CHECK (ben_chiu_chi_phi IN ('Chủ trọ', 'Khách thuê')),
    CONSTRAINT ck_sucobaotri_trang_thai CHECK (trang_thai IN ('Mới báo', 'Đang xử lý', 'Hoàn tất'))
);

-- ============================================================================
-- 7. HOADON — Hóa đơn tiền phòng & điện nước theo kỳ tháng
-- ============================================================================
CREATE TABLE hoadon (
    ma_hoa_don     VARCHAR(20)   NOT NULL,
    so_hop_dong    VARCHAR(20)   NOT NULL,
    ky_thang       VARCHAR(7)    NOT NULL,          -- định dạng YYYY-MM
    dien_cu        NUMERIC(10,2) NOT NULL DEFAULT 0,
    dien_moi       NUMERIC(10,2) NOT NULL DEFAULT 0,
    nuoc_cu        NUMERIC(10,2) NOT NULL DEFAULT 0,
    nuoc_moi       NUMERIC(10,2) NOT NULL DEFAULT 0,
    tong_tien      NUMERIC(12,0) NOT NULL DEFAULT 0,
    trang_thai_thu VARCHAR(20)   NOT NULL DEFAULT 'Chưa thu',
    CONSTRAINT pk_hoadon PRIMARY KEY (ma_hoa_don),
    CONSTRAINT fk_hoadon_hopdong FOREIGN KEY (so_hop_dong)
        REFERENCES hopdong (so_hop_dong) ON DELETE CASCADE,
    CONSTRAINT uq_hoadon_ky UNIQUE (so_hop_dong, ky_thang),
    CONSTRAINT ck_hoadon_ky_thang CHECK (ky_thang ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
    CONSTRAINT ck_hoadon_dien_cu CHECK (dien_cu >= 0),
    CONSTRAINT ck_hoadon_dien_moi CHECK (dien_moi >= 0),
    CONSTRAINT ck_hoadon_nuoc_cu CHECK (nuoc_cu >= 0),
    CONSTRAINT ck_hoadon_nuoc_moi CHECK (nuoc_moi >= 0),
    CONSTRAINT ck_hoadon_tong_tien CHECK (tong_tien >= 0),
    CONSTRAINT ck_hoadon_trang_thai CHECK (trang_thai_thu IN ('Chưa thu', 'Thu 1 phần', 'Quá hạn', 'Đã thu'))
);

-- ============================================================================
-- 8. DICHVU — Danh mục dịch vụ & đơn giá
-- ============================================================================
CREATE TABLE dichvu (
    ma_dich_vu  VARCHAR(10)   NOT NULL,
    ten_dich_vu VARCHAR(100)  NOT NULL,
    don_gia     NUMERIC(12,0) NOT NULL DEFAULT 0,
    cach_tinh   VARCHAR(20)   NOT NULL DEFAULT 'Theo phòng',
    CONSTRAINT pk_dichvu PRIMARY KEY (ma_dich_vu),
    CONSTRAINT uq_dichvu_ten UNIQUE (ten_dich_vu),
    CONSTRAINT ck_dichvu_don_gia CHECK (don_gia >= 0),
    CONSTRAINT ck_dichvu_cach_tinh CHECK (cach_tinh IN ('Công tơ', 'Đầu người', 'Theo phòng'))
);

-- ============================================================================
-- 9. SUDUNG — Bảng trung gian: hóa đơn - dịch vụ, lưu đơn giá chốt tại thời điểm lập
-- ============================================================================
CREATE TABLE sudung (
    ma_hoa_don  VARCHAR(20)   NOT NULL,
    ma_dich_vu  VARCHAR(10)   NOT NULL,
    don_gia_chot NUMERIC(12,0) NOT NULL DEFAULT 0,
    CONSTRAINT pk_sudung PRIMARY KEY (ma_hoa_don, ma_dich_vu),
    CONSTRAINT fk_sudung_hoadon FOREIGN KEY (ma_hoa_don)
        REFERENCES hoadon (ma_hoa_don) ON DELETE CASCADE,
    CONSTRAINT fk_sudung_dichvu FOREIGN KEY (ma_dich_vu)
        REFERENCES dichvu (ma_dich_vu) ON DELETE RESTRICT,
    CONSTRAINT ck_sudung_don_gia_chot CHECK (don_gia_chot >= 0)
);

-- ============================================================================
-- 10. LICHSUGIA — Lịch sử thay đổi giá dịch vụ
-- ============================================================================
CREATE TABLE lichsugia (
    ma_lich_su  VARCHAR(10)   NOT NULL,
    ma_dich_vu  VARCHAR(10)   NOT NULL,
    gia_cu      NUMERIC(12,0) NOT NULL DEFAULT 0,
    gia_moi     NUMERIC(12,0) NOT NULL DEFAULT 0,
    ngay_ap_dung DATE         NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT pk_lichsugia PRIMARY KEY (ma_lich_su),
    CONSTRAINT fk_lichsugia_dichvu FOREIGN KEY (ma_dich_vu)
        REFERENCES dichvu (ma_dich_vu) ON DELETE CASCADE,
    CONSTRAINT ck_lichsugia_gia_cu CHECK (gia_cu >= 0),
    CONSTRAINT ck_lichsugia_gia_moi CHECK (gia_moi >= 0)
);

-- ============================================================================
-- 11. PHIEUTHUCHI — Phiếu thu / phiếu chi
-- ============================================================================
CREATE TABLE phieuthuchi (
    ma_phieu      VARCHAR(15)   NOT NULL,
    ma_hoa_don    VARCHAR(20)   NULL,               -- trống với phiếu thu/chi tay
    loai_phieu    VARCHAR(10)   NOT NULL,
    so_tien       NUMERIC(12,0) NOT NULL,
    ngay_giao_dich DATE         NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT pk_phieuthuchi PRIMARY KEY (ma_phieu),
    CONSTRAINT fk_phieuthuchi_hoadon FOREIGN KEY (ma_hoa_don)
        REFERENCES hoadon (ma_hoa_don) ON DELETE SET NULL,
    CONSTRAINT ck_phieuthuchi_loai CHECK (loai_phieu IN ('Thu', 'Chi')),
    CONSTRAINT ck_phieuthuchi_so_tien CHECK (so_tien > 0)
);

-- ============================================================================
-- CHỈ MỤC (INDEX) — tăng tốc tra cứu
-- ============================================================================
CREATE INDEX idx_hopdong_ma_phong      ON hopdong (ma_phong);
CREATE INDEX idx_hoadon_so_hop_dong    ON hoadon (so_hop_dong);
CREATE INDEX idx_hoadon_ky_thang       ON hoadon (ky_thang);
CREATE INDEX idx_thamgia_ma_khach      ON thamgia (ma_khach);
CREATE INDEX idx_sucobaotri_ma_phong   ON sucobaotri (ma_phong);
CREATE INDEX idx_sucobaotri_trang_thai ON sucobaotri (trang_thai);
CREATE INDEX idx_sudung_ma_dich_vu     ON sudung (ma_dich_vu);
CREATE INDEX idx_lichsugia_ma_dich_vu  ON lichsugia (ma_dich_vu);
CREATE INDEX idx_phieuthuchi_hoa_don   ON phieuthuchi (ma_hoa_don);
CREATE INDEX idx_phieuthuchi_loai      ON phieuthuchi (loai_phieu);
CREATE INDEX idx_phieuthuchi_ngay      ON phieuthuchi (ngay_giao_dich);

-- ============================================================================
-- DỮ LIỆU MẪU (để chạy thử / demo)
-- ============================================================================

-- Phòng trọ
INSERT INTO phongtro (ma_phong, ten_phong, gia_thue, tang, dien_tich, trang_thai) VALUES
('P101', 'Phòng 101', 2500000, 1, 20, 'Đang thuê'),
('P102', 'Phòng 102', 2800000, 1, 24, 'Đang thuê'),
('P103', 'Phòng 103', 2300000, 1, 18, 'Trống'),
('P201', 'Phòng 201', 3200000, 2, 30, 'Đang thuê'),
('P202', 'Phòng 202', 3000000, 2, 28, 'Bảo trì'),
('P203', 'Phòng 203', 2600000, 2, 22, 'Trống');

-- Tiện nghi
INSERT INTO tiennghiphong (ma_phong, tien_nghi) VALUES
('P101', 'Máy lạnh'), ('P101', 'Nóng lạnh'), ('P101', 'Wifi'),
('P102', 'Máy lạnh'), ('P102', 'Wifi'), ('P102', 'Tủ lạnh'),
('P103', 'Quạt'), ('P103', 'Wifi'),
('P201', 'Máy lạnh'), ('P201', 'Nóng lạnh'), ('P201', 'Wifi'), ('P201', 'Gác lửng'),
('P202', 'Máy lạnh'), ('P202', 'Wifi'),
('P203', 'Quạt'), ('P203', 'Wifi');

-- Khách thuê
INSERT INTO khachthue (ma_khach, ho_ten, so_dien_thoai, cccd, que_quan, bien_so_xe) VALUES
('KH01', 'Nguyễn Văn An',   '0901234567', '012345001234', 'Hà Nội',        '29A1-12345'),
('KH02', 'Trần Thị Bích',   '0902345678', '012345002345', 'Hải Phòng',     NULL),
('KH03', 'Lê Hoàng Cường',  '0903456789', '012345003456', 'Nam Định',      '30B2-67890'),
('KH04', 'Phạm Thu Dung',   '0904567890', '012345004567', 'Hưng Yên',      NULL),
('KH05', 'Vũ Đức Hải',      '0905678901', '012345005678', 'Bắc Ninh',      '29C3-45678');

-- Hợp đồng
INSERT INTO hopdong (so_hop_dong, ma_phong, ngay_bat_dau, ngay_ket_thuc, tien_coc) VALUES
('HD01', 'P101', '2026-01-01', '2026-12-31', 2500000),
('HD02', 'P102', '2026-02-01', '2027-01-31', 2800000),
('HD03', 'P201', '2026-03-01', '2027-02-28', 3200000);

-- Khách thuê tham gia hợp đồng
INSERT INTO thamgia (so_hop_dong, ma_khach, vai_tro) VALUES
('HD01', 'KH01', 'Khách chính'),
('HD01', 'KH02', 'Người ở cùng'),
('HD02', 'KH03', 'Khách chính'),
('HD02', 'KH04', 'Người ở cùng'),
('HD03', 'KH05', 'Khách chính');

-- Dịch vụ
INSERT INTO dichvu (ma_dich_vu, ten_dich_vu, don_gia, cach_tinh) VALUES
('DV01', 'Tiền điện',    3500, 'Công tơ'),
('DV02', 'Tiền nước',    15000, 'Công tơ'),
('DV03', 'Rác sinh hoạt', 20000, 'Theo phòng'),
('DV04', 'Wifi',         100000, 'Theo phòng'),
('DV05', 'Gửi xe máy',    100000, 'Theo phòng');

-- Lịch sử giá
INSERT INTO lichsugia (ma_lich_su, ma_dich_vu, gia_cu, gia_moi, ngay_ap_dung) VALUES
('LS01', 'DV01', 3300, 3500, '2026-01-01'),
('LS02', 'DV02', 14000, 15000, '2026-01-01'),
('LS03', 'DV04', 90000, 100000, '2026-06-01');

-- Hóa đơn
INSERT INTO hoadon (ma_hoa_don, so_hop_dong, ky_thang, dien_cu, dien_moi, nuoc_cu, nuoc_moi, tong_tien, trang_thai_thu) VALUES
('HDN-202611-P101', 'HD01', '2026-11', 100, 130, 8, 10, 3650000, 'Đã thu'),
('HDN-202612-P101', 'HD01', '2026-12', 130, 165, 10, 12, 4300000, 'Chưa thu'),
('HDN-202611-P102', 'HD02', '2026-11', 200, 225, 12, 14, 4500000, 'Đã thu'),
('HDN-202612-P102', 'HD02', '2026-12', 225, 260, 14, 16, 4700000, 'Thu 1 phần'),
('HDN-202611-P201', 'HD03', '2026-11', 50, 80, 5, 7, 4200000, 'Đã thu'),
('HDN-202612-P201', 'HD03', '2026-12', 80, 115, 7, 9, 4700000, 'Quá hạn');

-- Sử dụng dịch vụ trong hóa đơn
INSERT INTO sudung (ma_hoa_don, ma_dich_vu, don_gia_chot) VALUES
('HDN-202612-P101', 'DV01', 3500), ('HDN-202612-P101', 'DV02', 15000),
('HDN-202612-P101', 'DV03', 20000), ('HDN-202612-P101', 'DV04', 100000),
('HDN-202612-P102', 'DV01', 3500), ('HDN-202612-P102', 'DV02', 15000),
('HDN-202612-P102', 'DV03', 20000), ('HDN-202612-P102', 'DV04', 100000),
('HDN-202612-P102', 'DV05', 100000),
('HDN-202612-P201', 'DV01', 3500), ('HDN-202612-P201', 'DV02', 15000),
('HDN-202612-P201', 'DV03', 20000), ('HDN-202612-P201', 'DV04', 100000);

-- Sự cố bảo trì
INSERT INTO sucobaotri (ma_su_co, ma_phong, tieu_de, chi_phi, ben_chiu_chi_phi, trang_thai) VALUES
('SC01', 'P202', 'Hỏng vòi nước phòng tắm', 300000, 'Chủ trọ', 'Đang xử lý'),
('SC02', 'P102', 'Máy lạnh không lạnh',   500000, 'Khách thuê', 'Hoàn tất'),
('SC03', 'P101', 'Thay ổ khóa cửa',        150000, 'Chủ trọ', 'Mới báo');

-- Phiếu thu / chi
INSERT INTO phieuthuchi (ma_phieu, ma_hoa_don, loai_phieu, so_tien, ngay_giao_dich) VALUES
('PTC01', 'HDN-202611-P101', 'Thu', 3650000, '2026-11-20'),
('PTC02', 'HDN-202611-P102', 'Thu', 4500000, '2026-11-21'),
('PTC03', 'HDN-202611-P201', 'Thu', 4200000, '2026-11-22'),
('PTC04', 'HDN-202612-P102', 'Thu', 2000000, '2026-12-10'),
('PTC05', NULL,              'Thu', 2500000, '2026-01-01'),   -- thu tiền cọc
('PTC06', NULL,              'Chi', 300000,  '2026-12-05');   -- chi bảo trì

-- ============================================================================
-- KIỂM TRA: đếm số bản ghi sau khi tạo
-- ============================================================================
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

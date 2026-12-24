-- ============================================================================
-- CƠ SỞ DỮ LIỆU QUẢN LÝ NHÀ TRỌ XANH
-- ============================================================================
-- Môn học          : Hệ quản trị cơ sở dữ liệu
-- Hệ quản trị CSDL  : PostgreSQL
-- Danh sách bảng    : phongtro, tiennghiphong, khachthue, hopdong, thamgia,
--                     sucobaotri, hoadon, dichvu, sudung, lichsugia,
--                     phieuthuchi
-- Nội dung          : chỉ tạo cấu trúc bảng và các ràng buộc;
--                     không chèn dữ liệu mẫu.
-- ============================================================================

-- Xóa bảng cũ nếu đã tồn tại (thứ tự con -> cha, tránh vi phạm khóa ngoại)
-- Nhờ có khối này mà chạy lại file nhiều lần vẫn không báo lỗi.
DROP TABLE IF EXISTS PhieuThuChi   CASCADE;
DROP TABLE IF EXISTS SuDung        CASCADE;
DROP TABLE IF EXISTS LichSuGia     CASCADE;
DROP TABLE IF EXISTS DichVu        CASCADE;
DROP TABLE IF EXISTS HoaDon        CASCADE;
DROP TABLE IF EXISTS ThamGia       CASCADE;
DROP TABLE IF EXISTS HopDong       CASCADE;
DROP TABLE IF EXISTS SuCoBaoTri    CASCADE;
DROP TABLE IF EXISTS KhachThue     CASCADE;
DROP TABLE IF EXISTS TienNghiPhong CASCADE;
DROP TABLE IF EXISTS PhongTro      CASCADE;

-- 1. Bảng PhongTro
CREATE TABLE PhongTro (
    ma_phong   VARCHAR(10)  PRIMARY KEY,
    ten_phong  VARCHAR(50)  NOT NULL UNIQUE,
    gia_thue   INT          NOT NULL CHECK (gia_thue >= 0),
    tang       INT          NOT NULL CHECK (tang >= 1),
    dien_tich  FLOAT        NOT NULL CHECK (dien_tich > 0),
    trang_thai VARCHAR(30)  NOT NULL DEFAULT 'Trống'
                            CHECK (trang_thai IN ('Trống', 'Đang thuê', 'Bảo trì'))
);

-- 1b. Bảng tách thuộc tính đa trị tien_nghi của PhongTro
CREATE TABLE TienNghiPhong (
    ma_phong  VARCHAR(10)  NOT NULL,
    tien_nghi VARCHAR(100) NOT NULL,
    PRIMARY KEY (ma_phong, tien_nghi),
    FOREIGN KEY (ma_phong) REFERENCES PhongTro(ma_phong)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- 2. Bảng KhachThue
CREATE TABLE KhachThue (
    ma_khach      VARCHAR(10)  PRIMARY KEY,
    ho_ten        VARCHAR(50)  NOT NULL,
    so_dien_thoai VARCHAR(15),
    cccd          VARCHAR(12)  UNIQUE,
    que_quan      VARCHAR(100),
    bien_so_xe    VARCHAR(20)
);

-- 3. Bảng HopDong
CREATE TABLE HopDong (
    so_hop_dong   VARCHAR(20) PRIMARY KEY,
    ma_phong      VARCHAR(10) NOT NULL,
    ngay_bat_dau  DATE        NOT NULL,
    ngay_ket_thuc DATE        NOT NULL,
    tien_coc      INT         NOT NULL DEFAULT 0 CHECK (tien_coc >= 0),
    CHECK (ngay_ket_thuc > ngay_bat_dau),
    FOREIGN KEY (ma_phong) REFERENCES PhongTro(ma_phong)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 4. Bảng trung gian ThamGia
CREATE TABLE ThamGia (
    so_hop_dong VARCHAR(20) NOT NULL,
    ma_khach    VARCHAR(10) NOT NULL,
    vai_tro     VARCHAR(20) NOT NULL CHECK (vai_tro IN ('Khách chính', 'Người ở cùng')),
    PRIMARY KEY (so_hop_dong, ma_khach),
    FOREIGN KEY (so_hop_dong) REFERENCES HopDong(so_hop_dong)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (ma_khach) REFERENCES KhachThue(ma_khach)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 5. Bảng SuCoBaoTri
CREATE TABLE SuCoBaoTri (
    ma_su_co         VARCHAR(10)  PRIMARY KEY,
    ma_phong         VARCHAR(10)  NOT NULL,
    tieu_de          VARCHAR(100) NOT NULL,
    chi_phi          INT          NOT NULL DEFAULT 0 CHECK (chi_phi >= 0),
    ben_chiu_chi_phi VARCHAR(20)  NOT NULL CHECK (ben_chiu_chi_phi IN ('Chủ trọ', 'Khách thuê')),
    trang_thai       VARCHAR(30)  NOT NULL DEFAULT 'Mới báo'
                                 CHECK (trang_thai IN ('Mới báo', 'Đang xử lý', 'Hoàn tất')),
    FOREIGN KEY (ma_phong) REFERENCES PhongTro(ma_phong)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 6. Bảng HoaDon
CREATE TABLE HoaDon (
    ma_hoa_don     VARCHAR(20) PRIMARY KEY,
    so_hop_dong    VARCHAR(20) NOT NULL,
    ky_thang       VARCHAR(7)  NOT NULL,
    dien_cu        INT         NOT NULL DEFAULT 0 CHECK (dien_cu >= 0),
    dien_moi       INT         NOT NULL DEFAULT 0 CHECK (dien_moi >= 0),
    nuoc_cu        INT         NOT NULL DEFAULT 0 CHECK (nuoc_cu >= 0),
    nuoc_moi       INT         NOT NULL DEFAULT 0 CHECK (nuoc_moi >= 0),
    tong_tien      INT         NOT NULL DEFAULT 0 CHECK (tong_tien >= 0),
    trang_thai_thu VARCHAR(20) NOT NULL DEFAULT 'Chưa thu'
                               CHECK (trang_thai_thu IN ('Chưa thu', 'Thu 1 phần', 'Quá hạn', 'Đã thu')),
    UNIQUE (so_hop_dong, ky_thang),
    FOREIGN KEY (so_hop_dong) REFERENCES HopDong(so_hop_dong)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 7. Bảng DichVu
CREATE TABLE DichVu (
    ma_dich_vu  VARCHAR(10) PRIMARY KEY,
    ten_dich_vu VARCHAR(50) NOT NULL UNIQUE,
    don_gia     INT         NOT NULL CHECK (don_gia >= 0),
    cach_tinh   VARCHAR(30) NOT NULL CHECK (cach_tinh IN ('Công tơ', 'Đầu người', 'Theo phòng'))
);

-- 8. Bảng trung gian SuDung
CREATE TABLE SuDung (
    ma_hoa_don   VARCHAR(20) NOT NULL,
    ma_dich_vu   VARCHAR(10) NOT NULL,
    don_gia_chot INT         NOT NULL CHECK (don_gia_chot >= 0),
    PRIMARY KEY (ma_hoa_don, ma_dich_vu),
    FOREIGN KEY (ma_hoa_don) REFERENCES HoaDon(ma_hoa_don)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (ma_dich_vu) REFERENCES DichVu(ma_dich_vu)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 9. Bảng LichSuGia
CREATE TABLE LichSuGia (
    ma_lich_su   VARCHAR(10) PRIMARY KEY,
    ma_dich_vu   VARCHAR(10) NOT NULL,
    gia_cu       INT         NOT NULL CHECK (gia_cu >= 0),
    gia_moi      INT         NOT NULL CHECK (gia_moi >= 0),
    ngay_ap_dung DATE        NOT NULL,
    FOREIGN KEY (ma_dich_vu) REFERENCES DichVu(ma_dich_vu)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- 10. Bảng PhieuThuChi
--     Không đặt UNIQUE cho ma_hoa_don, vì một hóa đơn có thể được thu làm
--     nhiều lần (thu từng phần), mỗi lần thu là một phiếu riêng.
CREATE TABLE PhieuThuChi (
    ma_phieu       VARCHAR(15) PRIMARY KEY,
    ma_hoa_don     VARCHAR(20),
    loai_phieu     VARCHAR(20) NOT NULL CHECK (loai_phieu IN ('Thu', 'Chi', 'Thu cọc', 'Hoàn cọc')),
    so_tien        INT         NOT NULL CHECK (so_tien > 0),
    ngay_giao_dich DATE        NOT NULL,
    FOREIGN KEY (ma_hoa_don) REFERENCES HoaDon(ma_hoa_don)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- ============================================================================
-- KIỂM TRA SAU KHI TẠO
-- ============================================================================

-- 1) Liệt kê các bảng vừa tạo trong cơ sở dữ liệu
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 2) Đếm số bản ghi hiện có của từng bảng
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

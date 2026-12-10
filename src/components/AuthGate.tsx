import React, { useState, useEffect } from 'react';
import { signInWithPopup } from 'firebase/auth';
import {
  Home,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Building2,
  Zap,
  BadgeDollarSign,
  ShieldCheck,
  Cloud,
  Loader2,
  X
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import heroBg from '../assets/images/modern_apartment_hero_1790182902358.jpg';

interface AuthGateProps {
  justLoggedOut?: boolean;
  onDismissLogoutBanner?: () => void;
}

type AuthStage = 'welcome' | 'login';

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.76-2.11-6.7-4.95H1.3v3.09A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l4-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l4 3.09c.94-2.84 3.58-4.95 6.7-4.95Z"
    />
  </svg>
);

export const AuthGate: React.FC<AuthGateProps> = ({
  justLoggedOut = false,
  onDismissLogoutBanner
}) => {
  const [stage, setStage] = useState<AuthStage>('welcome');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showLogoutBanner, setShowLogoutBanner] = useState(justLoggedOut);

  useEffect(() => {
    setShowLogoutBanner(justLoggedOut);
  }, [justLoggedOut]);

  const handleOpenLogin = () => {
    setErrorMessage(null);
    setStage('login');
  };

  const handleBackToWelcome = () => {
    setErrorMessage(null);
    setStage('welcome');
  };

  const handleDismissBanner = () => {
    setShowLogoutBanner(false);
    if (onDismissLogoutBanner) onDismissLogoutBanner();
  };

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMessage('Bạn đã đóng cửa sổ đăng nhập Google. Vui lòng thử lại để vào hệ thống.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage(
          'Trình duyệt đang chặn cửa sổ bật lên (Popup). Vui lòng cho phép mở popup rồi bấm Đăng nhập lại.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMessage(
          'Tên miền hiện tại chưa được cấp phép trên Firebase Auth. Vui lòng kiểm tra cấu hình Authorized Domains.'
        );
      } else {
        setErrorMessage(
          err?.message || 'Không thể đăng nhập bằng Google lúc này. Vui lòng thử lại.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // =========================================================================
  // STAGE 2: MÀN HÌNH ĐĂNG NHẬP GOOGLE & ĐỒNG BỘ ĐÁM MÂY
  // =========================================================================
  if (stage === 'login') {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col lg:flex-row">
        {/* Left Architectural Brand Panel (Desktop) */}
        <div className="relative hidden lg:flex lg:w-[46%] xl:w-[48%] bg-[#131c28] text-white flex-col justify-between p-10 xl:p-14 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a]/92 via-[#131c28]/82 to-emerald-950/75" />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-950/50">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base tracking-tight text-white">Nhà Trọ Xanh</div>
                <div className="text-xs text-slate-300">Quản lý dễ dàng - Cuộc sống tốt hơn</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBackToWelcome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Màn hình chờ</span>
            </button>
          </div>

          {/* Middle Copy */}
          <div className="relative z-10 max-w-md space-y-5">
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white">
              Vận hành khu trọ đồng bộ, bảo toàn dữ liệu trên đám mây.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Đăng nhập bằng tài khoản Google để đồng bộ thời gian thực phòng trọ, hợp đồng, hóa đơn điện nước, bảo trì và báo cáo tài chính trên mọi thiết bị.
            </p>

            <div className="pt-2 space-y-2.5 text-xs text-slate-200">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Đăng nhập Google an toàn, đồng bộ cơ sở dữ liệu Supabase (PostgreSQL)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Tự động kế thừa chỉ số cũ, hỗ trợ thu từng phần & tính lẻ ngày</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Tách riêng Quỹ tiền cọc, đối chiếu điện nước tổng & xuất Excel/PNG</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-slate-400">
            Hệ thống quản trị đám mây Nhà Trọ Xanh
          </div>
        </div>

        {/* Right Focused Google Sign-In Card */}
        <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
          <div className="flex items-center justify-between lg:justify-end">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <Home className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 text-sm">Nhà Trọ Xanh</span>
            </div>

            <button
              type="button"
              onClick={handleBackToWelcome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại màn hình chờ</span>
            </button>
          </div>

          <div className="w-full max-w-md mx-auto my-auto py-8">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-7 sm:p-9 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1.5">
                  Đồng bộ đám mây Supabase
                </p>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Đăng nhập quản trị
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Sử dụng tài khoản Google của bạn để truy cập và đồng bộ dữ liệu khu trọ an toàn trên điện thoại và máy tính.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 border border-slate-300 text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSigningIn ? (
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                ) : (
                  <GoogleMark className="w-5 h-5" />
                )}
                <span>
                  {isSigningIn ? 'Đang kết nối Google...' : 'Tiếp tục với tài khoản Google'}
                </span>
              </button>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <Cloud className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>An tâm chuyển đổi dữ liệu</span>
                </div>
                <p className="leading-relaxed">
                  Nếu trình duyệt này từng có dữ liệu cũ ở phiên bản trước, hệ thống sẽ tự động gợi ý đồng bộ toàn bộ lên tài khoản đám mây ngay sau khi bạn đăng nhập lần đầu.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Nhà Trọ Xanh · Hệ thống quản lý phòng trọ
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 1: MÀN HÌNH CHỜ GIỚI THIỆU NHÀ TRỌ XANH
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-base tracking-tight leading-none">
                Nhà Trọ Xanh
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
                Quản lý dễ dàng - Cuộc sống tốt hơn
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('welcome-hero')}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              Tổng quan
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('welcome-features')}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              Tính năng chính
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('welcome-workflow')}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              Quy trình vận hành
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenLogin}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Đăng nhập</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {showLogoutBanner && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Bạn đã đăng xuất thành công khỏi hệ thống quản trị Nhà Trọ Xanh.</span>
              </div>
              <button
                type="button"
                onClick={handleDismissBanner}
                className="p-1 text-emerald-700 hover:text-emerald-900 cursor-pointer"
                aria-label="Đóng thông báo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <section
          id="welcome-hero"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Hệ thống quản lý phòng trọ đám mây
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Quản lý phòng trọ chuẩn xác, đồng bộ mọi thiết bị.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Nền tảng quản trị toàn diện cho <strong>Nhà Trọ Xanh</strong> — chốt điện nước kế thừa số cũ tự động, linh hoạt giá nước & tiền phòng lẻ ngày, thu công nợ từng phần, gửi phiếu thu Zalo/PNG có mã VietQR và tách bạch Quỹ đặt cọc.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleOpenLogin}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  <span>Đăng nhập với Google</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('welcome-features')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <span>Tìm hiểu tính năng</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-xl bg-slate-900 aspect-[16/10]">
                <img
                  src={heroBg}
                  alt="Khu căn hộ dịch vụ Nhà Trọ Xanh"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                  <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                    Nhà Trọ Xanh
                  </p>
                  <p className="text-sm sm:text-base font-semibold mt-1 text-white">
                    “Một nơi ở tốt là khởi đầu cho những điều tốt đẹp hơn.”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="welcome-features"
          className="bg-white border-y border-slate-200/70 py-14 sm:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 mb-2">
                Tính năng trọng tâm
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Chuẩn hóa toàn bộ quy trình vận hành & kế toán khu trọ
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Điều hành phòng, hợp đồng & bảo trì
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ghi nhận chỉ số bàn giao điện nước ngay khi vào ở, quản lý người ở cùng, biển số xe, in hợp đồng chuẩn và theo dõi phiếu sửa chữa sự cố theo phòng.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Chốt điện nước thông minh & linh hoạt
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tự điền số cũ từ kỳ trước, chọn tháng chốt tùy ý, hỗ trợ thay công tơ, tính nước theo m³/đầu người/phòng, lẻ ngày, phụ thu & thu từng phần.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <BadgeDollarSign className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Tách Quỹ cọc & đối chiếu điện nước tổng
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tách riêng Quỹ tiền cọc khỏi doanh thu thực, đối soát chênh lệch điện nước tổng tòa nhà, xuất Excel/CSV và sao lưu JSON trên Supabase (PostgreSQL).
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="welcome-workflow"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 mb-2">
                Quy trình hàng tháng
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Ba bước gọn nhẹ cho chủ trọ
              </h2>
            </div>
            <button
              type="button"
              onClick={handleOpenLogin}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer self-start md:self-auto"
            >
              <span>Vào bảng điều khiển ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Cho thuê & chốt chỉ số bàn giao',
                desc: 'Nhập thông tin khách thuê, người ở cùng, xe cộ và chỉ số điện nước bàn giao ban đầu ngay trên phòng trống.'
              },
              {
                step: '02',
                title: 'Chốt sổ & gửi phiếu thu Zalo/PNG',
                desc: 'Số cũ tự động kế thừa từ tháng trước. Bấm chốt sổ, copy tin nhắn Zalo hoặc tải ảnh hóa đơn kèm mã VietQR gửi khách.'
              },
              {
                step: '03',
                title: 'Thu tiền từng phần & đối soát lợi nhuận',
                desc: 'Ghi nhận thanh toán đủ hoặc theo đợt, đối chiếu điện nước tổng tòa nhà và theo dõi lợi nhuận thuần tách riêng tiền cọc.'
              }
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col gap-3"
              >
                <span className="font-mono text-2xl font-extrabold text-blue-600/90 tabular-nums">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Nhà Trọ Xanh — Hệ thống quản lý phòng trọ</span>
          <button
            type="button"
            onClick={handleOpenLogin}
            className="font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
          >
            Đăng nhập quản trị →
          </button>
        </div>
      </footer>
    </div>
  );
};

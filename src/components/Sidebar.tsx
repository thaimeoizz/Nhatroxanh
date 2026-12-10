import React, { useMemo, useState } from 'react';
import {
  Home,
  Users,
  FileText,
  Receipt,
  BadgeDollarSign,
  LayoutGrid,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  User,
  Wrench
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { isMaintenanceTicketArchived } from '../utils/maintenanceUtils';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  displayName?: string;
  email?: string;
  photoURL?: string;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  isOpenMobile,
  onCloseMobile,
  displayName = 'Quản trị viên',
  email,
  photoURL,
  onLogout
}) => {
  const { activeTab, setActiveTab, settings, maintenance, overdueInvoicesCount } = useRental();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const openMaintenanceCount = useMemo(
    () => maintenance.filter((m) => !isMaintenanceTicketArchived(m)).length,
    [maintenance]
  );

  const navItems = [
    { id: 'dashboard', label: 'Trang chủ', icon: Home },
    { id: 'tenants', label: 'Người thuê', icon: Users },
    { id: 'contracts', label: 'Hợp đồng', icon: FileText },
    {
      id: 'invoices',
      label: 'Hóa đơn & Điện nước',
      icon: Receipt,
      badge: overdueInvoicesCount > 0 ? overdueInvoicesCount : undefined,
      badgeColor: 'bg-rose-500/90 text-white'
    },
    { id: 'finance', label: 'Thu chi', icon: BadgeDollarSign },
    {
      id: 'maintenance',
      label: 'Bảo trì & Sự cố',
      icon: Wrench,
      badge: openMaintenanceCount > 0 ? openMaintenanceCount : undefined,
      badgeColor: 'bg-amber-500/90 text-white'
    },
    { id: 'services', label: 'Dịch vụ', icon: LayoutGrid },
    { id: 'reports', label: 'Báo cáo', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt', icon: Settings }
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#1b2533] text-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 pb-4 border-b border-slate-700/50">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => handleNavClick('dashboard')}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-900/40 shrink-0">
                <Home className="w-5 h-5 fill-white/20" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h1 className="text-white font-bold text-base tracking-tight truncate">
                    {settings.buildingName || 'Nhà Trọ Xanh'}
                  </h1>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-400 font-normal leading-tight mt-0.5 truncate">
                  {settings.tagline || 'Quản lý dễ dàng - Cuộc sống tốt hơn'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (item.id === 'dashboard' && activeTab === 'rooms') ||
              (item.id === 'invoices' && activeTab === 'utilities');
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#2563eb] text-white shadow-sm shadow-blue-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User profile & Logout footer */}
        <div className="p-4 border-t border-slate-700/50 bg-[#16202c]">
          <div className="flex items-center gap-3 mb-3">
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-600 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm shadow-inner shrink-0">
                <User className="w-5 h-5 text-slate-700" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate leading-tight">
                {displayName}
              </p>
              <p className="text-slate-400 text-[11px] truncate">
                {email || 'Tài khoản Google'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {showLogoutConfirm && (
        <DeleteConfirmModal
          isOpen={showLogoutConfirm}
          title="Đăng xuất tài khoản Google?"
          message="Dữ liệu của bạn đã được đồng bộ an toàn trên Supabase (PostgreSQL). Bạn có chắc muốn đăng xuất phiên làm việc này không?"
          confirmLabel="Đăng xuất"
          variant="warning"
          onClose={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false);
            if (onCloseMobile) onCloseMobile();
            onLogout();
          }}
        />
      )}
    </>
  );
});

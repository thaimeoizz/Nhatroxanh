import React, { useState, useMemo, useDeferredValue } from 'react';
import {
  Search,
  Phone,
  CreditCard,
  MapPin,
  Car,
  Crown,
  ArrowUpRight,
  Info,
  Download,
  Users,
  Archive,
  Clock,
  Trash2,
  Calendar
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { Tenant } from '../types';
import {
  formatTenantVehicle,
  resolveTenantVehicleType
} from '../utils/vehicleUtils';
import { formatDateVN } from '../utils/contractUtils';
import {
  getTenantArchiveRetentionInfo,
  sortArchivedTenantsDesc,
  TENANT_ARCHIVE_RETENTION_DAYS
} from '../utils/ledgerUtils';
import { exportTenantsToCsv } from '../utils/exportUtils';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

interface TenantsViewProps {
  onOpenRoomForEdit: (roomId: string) => void;
}

type TenantDirectoryTab = 'active' | 'archived';

export const TenantsView: React.FC<TenantsViewProps> = ({ onOpenRoomForEdit }) => {
  const { tenants, rooms, searchQuery, deleteTenant } = useRental();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSection, setActiveSection] = useState<TenantDirectoryTab>('active');
  const [deletingTenant, setDeletingTenant] = useState<Tenant | null>(null);

  const { activeTenants, archivedTenants } = useMemo(() => {
    const active: Tenant[] = [];
    const archived: Tenant[] = [];
    const now = new Date();
    for (const t of tenants) {
      if (t.status === 'ended') {
        const retention = getTenantArchiveRetentionInfo(t, now);
        if (!retention.isExpired) {
          archived.push(t);
        }
      } else {
        active.push(t);
      }
    }
    archived.sort(sortArchivedTenantsDesc);
    return { activeTenants: active, archivedTenants: archived };
  }, [tenants]);

  const roomById = useMemo(() => {
    const map = new Map<string, (typeof rooms)[number]>();
    for (const r of rooms) map.set(r.id, r);
    return map;
  }, [rooms]);

  const effectiveQuery = useDeferredValue((searchTerm || searchQuery).trim().toLowerCase());

  const displayedTenants = useMemo(() => {
    const source = activeSection === 'active' ? activeTenants : archivedTenants;
    if (!effectiveQuery) return source;
    return source.filter((t) => {
      const vehicleText = formatTenantVehicle(t).toLowerCase();
      return (
        t.name.toLowerCase().includes(effectiveQuery) ||
        t.phone.toLowerCase().includes(effectiveQuery) ||
        t.idCard.toLowerCase().includes(effectiveQuery) ||
        (t.roomCode && t.roomCode.toLowerCase().includes(effectiveQuery)) ||
        (t.lastRoomCode && t.lastRoomCode.toLowerCase().includes(effectiveQuery)) ||
        (t.plateNumber && t.plateNumber.toLowerCase().includes(effectiveQuery)) ||
        (t.vehicleName && t.vehicleName.toLowerCase().includes(effectiveQuery)) ||
        vehicleText.includes(effectiveQuery)
      );
    });
  }, [activeSection, activeTenants, archivedTenants, effectiveQuery]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {activeSection === 'active' ? 'Danh bạ người đang thuê' : 'Lưu trữ khách đã trả phòng'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {activeSection === 'active'
              ? 'Chỉ hiển thị cư dân hiện đang lưu trú tại nhà trọ, đồng bộ trực tiếp theo từng phòng'
              : `Mục riêng lưu trữ lịch sử người đã từng thuê hoặc đã trả phòng — tối đa 1 năm (${TENANT_ARCHIVE_RETENTION_DAYS} ngày)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Two Completely Separate Top-Level Sections */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'active'}
              onClick={() => setActiveSection('active')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSection === 'active'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Người đang thuê ({activeTenants.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'archived'}
              onClick={() => setActiveSection('archived')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSection === 'archived'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Đã trả phòng ({archivedTenants.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => exportTenantsToCsv(displayedTenants, activeSection)}
            disabled={displayedTenants.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>
              {activeSection === 'active'
                ? `Xuất Excel tạm trú (${displayedTenants.length})`
                : `Xuất Excel lưu trữ (${displayedTenants.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Contextual Notice Strip */}
      {activeSection === 'active' ? (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-800">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span>
            Danh sách người đang thuê được đồng bộ tự động từ <strong>Trang chủ</strong> và tách biệt hoàn toàn với người đã trả phòng. Để thêm khách mới hoặc cập nhật thông tin phòng, hãy bấm <strong>Mở phòng tại Trang chủ</strong>.
          </span>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900">
          <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Chính sách lưu trữ tối đa 1 năm ({TENANT_ARCHIVE_RETENTION_DAYS} ngày):</strong> Mọi khách đã từng thuê hoặc đã trả phòng đều được chuyển riêng sang mục này. Hệ thống sẽ tự động dọn sạch các hồ sơ đã quá 365 ngày kể từ ngày trả phòng; bạn cũng có thể chủ động xóa sớm từng hồ sơ nếu không còn nhu cầu tra cứu.
          </span>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              activeSection === 'active'
                ? 'Tìm người đang thuê theo họ tên, SĐT, CCCD, phòng, biển số xe...'
                : 'Tìm khách đã trả phòng theo họ tên, SĐT, CCCD, phòng cũ...'
            }
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Hiển thị{' '}
          <strong className="font-mono tabular-nums text-slate-800">
            {displayedTenants.length}
          </strong>{' '}
          {activeSection === 'active' ? 'người đang thuê' : 'hồ sơ lưu trữ'}
        </div>
      </div>

      {/* Grid of Tenants */}
      {displayedTenants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {effectiveQuery
              ? 'Không tìm thấy hồ sơ nào khớp với từ khóa hiện tại.'
              : activeSection === 'active'
              ? 'Hiện chưa có người thuê nào đang ở.'
              : 'Chưa có khách đã trả phòng nào trong mục lưu trữ.'}
          </p>
          <p className="text-xs text-slate-500">
            {activeSection === 'archived' && !effectiveQuery
              ? 'Khi khách trả phòng hoặc kết thúc hợp đồng, hồ sơ sẽ tự động chuyển về đây và được lưu tối đa 1 năm.'
              : 'Thử nhập từ khóa khác hoặc kiểm tra ở mục còn lại.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedTenants.map((tenant) => {
            const vehicleType = resolveTenantVehicleType(tenant);
            const vehicleLabel = formatTenantVehicle(tenant);
            const isPrimary = tenant.isPrimary !== false;
            const isArchived = activeSection === 'archived';
            const linkedRoom = tenant.roomId ? roomById.get(tenant.roomId) : undefined;
            const retention = isArchived ? getTenantArchiveRetentionInfo(tenant) : null;
            const formerRoomCode = tenant.lastRoomCode || tenant.roomCode;

            return (
              <div
                key={tenant.id}
                className={`bg-white rounded-2xl border shadow-xs p-5 hover:shadow-md transition-shadow flex flex-col justify-between ${
                  isArchived ? 'border-slate-200/90' : 'border-slate-200/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm shadow-inner shrink-0 ${
                          isArchived
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {tenant.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-bold text-sm text-slate-900 truncate">
                            {tenant.name}
                          </h3>
                          {tenant.roomCode && !isArchived && (
                            <span
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                isPrimary
                                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {isPrimary && <Crown className="w-2.5 h-2.5" />}
                              {isPrimary ? 'Khách chính' : 'Ở cùng'}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {isArchived && retention
                            ? `${formatDateVN(tenant.startDate)} → ${retention.formattedEndDate}`
                            : `Từ ${formatDateVN(tenant.startDate)}`}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-md text-xs font-semibold shrink-0 ${
                        isArchived
                          ? 'bg-slate-100 text-slate-600'
                          : tenant.roomCode
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {isArchived
                        ? formerRoomCode
                          ? `Phòng cũ ${formerRoomCode}`
                          : 'Đã trả phòng'
                        : tenant.roomCode
                        ? `Phòng ${tenant.roomCode}`
                        : 'Chưa gán'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl mb-4">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>SĐT:</span>
                      <strong className="text-slate-800">{tenant.phone || '—'}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>CCCD:</span>
                      <span className="font-mono text-slate-700">{tenant.idCard || '—'}</span>
                    </div>
                    {tenant.hometown && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Quê quán:</span>
                        <span className="truncate">{tenant.hometown}</span>
                      </div>
                    )}
                    {isArchived && retention && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Ngày trả phòng:</span>
                        <strong className="text-slate-800 font-mono tabular-nums">
                          {retention.formattedEndDate}
                        </strong>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Phương tiện:</span>
                      <span
                        className={
                          vehicleType === 'none'
                            ? 'text-slate-400 italic'
                            : 'font-semibold text-slate-800 truncate'
                        }
                        title={vehicleLabel}
                      >
                        {vehicleLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {!isArchived ? (
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      Cọc:{' '}
                      <strong className="font-mono tabular-nums text-slate-700">
                        {tenant.deposit.toLocaleString('vi-VN')}đ
                      </strong>
                    </span>

                    {linkedRoom ? (
                      <button
                        type="button"
                        onClick={() => onOpenRoomForEdit(linkedRoom.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Mở phòng tại Trang chủ</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Chưa gắn phòng</span>
                    )}
                  </div>
                ) : (
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        retention?.isExpiringSoon ? 'text-amber-700' : 'text-slate-500'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Còn{' '}
                        <strong className="font-mono tabular-nums">
                          {retention?.daysRemaining ?? TENANT_ARCHIVE_RETENTION_DAYS}
                        </strong>{' '}
                        ngày lưu trữ
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setDeletingTenant(tenant)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa hồ sơ</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Early Archive Deletion Modal */}
      {deletingTenant && (
        <DeleteConfirmModal
          isOpen={true}
          onClose={() => setDeletingTenant(null)}
          onConfirm={() => {
            deleteTenant(deletingTenant.id);
          }}
          title="Xóa hồ sơ khách đã trả phòng"
          message={`Bạn có chắc muốn xóa vĩnh viễn hồ sơ lưu trữ của ${deletingTenant.name}${
            deletingTenant.lastRoomCode ? ` (từng thuê Phòng ${deletingTenant.lastRoomCode})` : ''
          }? Thao tác này không thể hoàn tác.`}
          confirmLabel="Xóa vĩnh viễn"
        />
      )}
    </div>
  );
};

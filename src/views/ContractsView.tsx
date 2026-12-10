import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import {
  Search,
  CalendarClock,
  Printer,
  X,
  CheckCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Info,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { Contract } from '../types';
import {
  findUnpaidInvoicesForRoom,
  formatDateVN,
  getContractRemainingInfo
} from '../utils/contractUtils';
import { sanitizeRoomCode } from '../utils/roomValidation';
import {
  buildDepositSettlementOptions,
  DepositSettlementPanel,
  DepositSettlementState
} from '../components/DepositSettlementPanel';

interface ContractsViewProps {
  onOpenRoomForEdit: (roomId: string) => void;
}

type ContractFilter = 'all' | 'expiring' | 'active' | 'expired';

export const ContractsView: React.FC<ContractsViewProps> = ({ onOpenRoomForEdit }) => {
  const { contracts, rooms, tenants, invoices, settings, searchQuery, deleteContract } = useRental();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractFilter>('all');
  const [previewContract, setPreviewContract] = useState<Contract | null>(null);
  const [deletingContract, setDeletingContract] = useState<Contract | null>(null);
  const [depositState, setDepositState] = useState<DepositSettlementState>({
    createRefundVoucher: true,
    damageDeductionText: '',
    deductionNote: ''
  });
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showFeedback = (message: string) => {
    setFeedbackMsg(message);
    setTimeout(() => {
      setFeedbackMsg((curr) => (curr === message ? null : curr));
    }, 5000);
  };

  const contractInfoById = useMemo(() => {
    const now = new Date();
    const map = new Map<string, ReturnType<typeof getContractRemainingInfo>>();
    for (const c of contracts) {
      map.set(c.id, getContractRemainingInfo(c, now));
    }
    return map;
  }, [contracts]);

  const roomLookup = useMemo(() => {
    const byId = new Map<string, (typeof rooms)[number]>();
    const byCode = new Map<string, (typeof rooms)[number]>();
    for (const r of rooms) {
      byId.set(r.id, r);
      byCode.set(sanitizeRoomCode(r.code), r);
    }
    return { byId, byCode };
  }, [rooms]);

  const contractCounts = useMemo(() => {
    let expiring = 0;
    let active = 0;
    let expired = 0;
    for (const c of contracts) {
      const info = contractInfoById.get(c.id)!;
      if (info.severity === 'ended') {
        expired++;
      } else if (
        info.severity === 'expiring' ||
        info.severity === 'today' ||
        info.severity === 'overdue'
      ) {
        expiring++;
      } else {
        active++;
      }
    }
    return { all: contracts.length, expiring, active, expired };
  }, [contracts, contractInfoById]);

  const effectiveQuery = useDeferredValue((searchTerm || searchQuery).trim().toLowerCase());

  const filteredContracts = useMemo(() => {
    return contracts.filter((c) => {
      const matchesSearch =
        !effectiveQuery ||
        c.contractCode.toLowerCase().includes(effectiveQuery) ||
        c.roomCode.toLowerCase().includes(effectiveQuery) ||
        c.tenantName.toLowerCase().includes(effectiveQuery);
      if (!matchesSearch) return false;

      if (statusFilter === 'all') return true;
      const info = contractInfoById.get(c.id)!;
      if (statusFilter === 'expired') return info.severity === 'ended';
      if (statusFilter === 'expiring') {
        return (
          info.severity === 'expiring' ||
          info.severity === 'today' ||
          info.severity === 'overdue'
        );
      }
      return info.severity === 'normal';
    });
  }, [contracts, contractInfoById, effectiveQuery, statusFilter]);

  // Compute context details for the delete confirmation modal
  const deleteDialogMeta = useMemo(() => {
    if (!deletingContract) return null;
    const cleanCode = sanitizeRoomCode(deletingContract.roomCode);
    const linkedRoom = rooms.find(
      (r) => r.id === deletingContract.roomId || sanitizeRoomCode(r.code) === cleanCode
    );
    const hasOtherActiveContract = linkedRoom
      ? contracts.some(
          (c) =>
            c.id !== deletingContract.id &&
            c.status !== 'expired' &&
            (c.roomId === linkedRoom.id ||
              sanitizeRoomCode(c.roomCode) === sanitizeRoomCode(linkedRoom.code))
        )
      : false;
    const willReleaseRoom = Boolean(
      linkedRoom && linkedRoom.status === 'rented' && !hasOtherActiveContract
    );
    const unpaidInvoices =
      linkedRoom && willReleaseRoom ? findUnpaidInvoicesForRoom(invoices, linkedRoom) : [];
    const unpaidTotal = unpaidInvoices.reduce((sum, inv) => sum + inv.total, 0);

    return {
      linkedRoom,
      willReleaseRoom,
      unpaidInvoices,
      unpaidTotal
    };
  }, [deletingContract, rooms, contracts, invoices]);

  const effectiveDeleteDeposit = useMemo(() => {
    if (!deletingContract || !deleteDialogMeta?.willReleaseRoom) return 0;
    return Math.max(0, deletingContract.deposit || deleteDialogMeta.linkedRoom?.deposit || 0);
  }, [deletingContract, deleteDialogMeta]);

  useEffect(() => {
    if (deletingContract) {
      setDepositState({
        createRefundVoucher: effectiveDeleteDeposit > 0,
        damageDeductionText: '',
        deductionNote: ''
      });
    }
  }, [deletingContract, effectiveDeleteDeposit]);

  const handleConfirmDeleteContract = () => {
    if (!deletingContract) return;
    const target = deletingContract;
    const depositSettlement =
      deleteDialogMeta?.willReleaseRoom && effectiveDeleteDeposit > 0
        ? buildDepositSettlementOptions(effectiveDeleteDeposit, target.tenantName, depositState)
        : undefined;

    const res = deleteContract(target.id, { depositSettlement });
    setDeletingContract(null);

    if (res.roomReleased && res.roomName) {
      const refundNote = res.refundCreated
        ? ` Đã tạo phiếu chi hoàn cọc ${(res.refundAmount || 0).toLocaleString('vi-VN')}đ trong mục Thu chi.`
        : '';
      showFeedback(
        `Đã xóa hợp đồng ${target.contractCode} và tự động trả ${res.roomName} về trạng thái Phòng trống.${refundNote}`
      );
    } else {
      showFeedback(`Đã xóa hợp đồng ${target.contractCode} (${target.roomCode}).`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Hợp đồng thuê phòng
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Theo dõi thời hạn hợp đồng, tiền đặt cọc, in biểu mẫu và giải phóng phòng khi xóa hợp đồng hết hạn
          </p>
        </div>
      </div>

      {/* Sync Info Strip */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-800">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <span>
          Hợp đồng mới được lập tự động khi bấm <strong>Cho thuê</strong> trên phòng trống tại <strong>Trang chủ</strong>. Với các hợp đồng <strong>Quá hạn / Hết hạn hôm nay / Đã kết thúc</strong>, bạn có thể bấm <strong>Xóa</strong> để tự động trả phòng về trạng thái <strong>Phòng trống</strong> mà không cần tạo lại phòng mới.
        </span>
      </div>

      {/* Inline Feedback Banner */}
      {feedbackMsg && (
        <div className="px-4 py-3 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Quick Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-md w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo số HĐ, phòng, người thuê..."
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {(
            [
              { id: 'all', label: `Tất cả (${contractCounts.all})` },
              { id: 'expiring', label: `Sắp hết hạn / Quá hạn (${contractCounts.expiring})` },
              { id: 'active', label: `Còn nhiều ngày (${contractCounts.active})` },
              { id: 'expired', label: `Đã kết thúc (${contractCounts.expired})` }
            ] as Array<{ id: ContractFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
              <tr>
                <th className="py-3 px-4">Số HĐ</th>
                <th className="py-3 px-4">Phòng</th>
                <th className="py-3 px-4">Người thuê</th>
                <th className="py-3 px-4">Ngày bắt đầu</th>
                <th className="py-3 px-4">Ngày kết thúc</th>
                <th className="py-3 px-4">Thời hạn còn lại</th>
                <th className="py-3 px-4">Giá thuê</th>
                <th className="py-3 px-4">Tiền cọc</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400 text-xs">
                    Không có hợp đồng nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredContracts.map((c) => {
                  const info = contractInfoById.get(c.id) || getContractRemainingInfo(c);
                  const isEnded = info.severity === 'ended';
                  const canDeleteExpired =
                    info.severity === 'overdue' ||
                    info.severity === 'today' ||
                    info.severity === 'ended';
                  const isWarn =
                    info.severity === 'expiring' ||
                    info.severity === 'today' ||
                    info.severity === 'overdue';
                  const linkedRoom =
                    roomLookup.byId.get(c.roomId) ||
                    roomLookup.byCode.get(sanitizeRoomCode(c.roomCode));

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">{c.contractCode}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{c.roomCode}</td>
                      <td className="py-3 px-4 text-slate-700">{c.tenantName}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono tabular-nums">{info.formattedStartDate}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono tabular-nums">{info.formattedEndDate}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${info.badgeClassName}`}
                        >
                          <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                          {info.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 font-mono tabular-nums">
                        {c.rentalPrice.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-mono tabular-nums">
                        {c.deposit.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                            isEnded
                              ? 'bg-slate-100 text-slate-600'
                              : isWarn
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {isEnded ? (
                            'Đã kết thúc'
                          ) : isWarn ? (
                            <>
                              <Clock className="w-3 h-3" />{' '}
                              {info.severity === 'overdue'
                                ? 'Quá hạn'
                                : info.severity === 'today'
                                ? 'Hết hạn hôm nay'
                                : 'Sắp hết hạn'}
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3 h-3" /> Còn hiệu lực
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewContract(c)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            In / Xem
                          </button>
                          {!isEnded && linkedRoom && (
                            <button
                              type="button"
                              onClick={() => onOpenRoomForEdit(linkedRoom.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                              title="Mở phòng tại Trang chủ để chỉnh sửa"
                            >
                              <span>Mở phòng</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          )}
                          {canDeleteExpired && (
                            <button
                              type="button"
                              onClick={() => setDeletingContract(c)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                              title="Xóa hợp đồng hết hạn và tự động trả phòng về trạng thái Trống"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Xóa</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contract Detail / Printable Preview Modal */}
      {previewContract &&
        (() => {
          const previewInfo = getContractRemainingInfo(previewContract);
          const linkedRoom = rooms.find(
            (r) =>
              r.id === previewContract.roomId ||
              sanitizeRoomCode(r.code) === sanitizeRoomCode(previewContract.roomCode)
          );
          const roomTenants = tenants.filter(
            (t) =>
              t.status !== 'ended' &&
              (t.roomId === previewContract.roomId ||
                sanitizeRoomCode(t.roomCode || '') === sanitizeRoomCode(previewContract.roomCode))
          );
          const primaryTenant =
            roomTenants.find((t) => t.id === previewContract.tenantId) ||
            roomTenants.find((t) => t.isPrimary !== false) ||
            roomTenants[0];
          const roommates = roomTenants.filter((t) => t.id !== primaryTenant?.id);
          const registeredVehicles = roomTenants
            .filter((t) => t.vehicleType && t.vehicleType !== 'none')
            .map((t) =>
              [
                t.vehicleType === 'motorbike'
                  ? 'Xe máy'
                  : t.vehicleType === 'electric_bike'
                  ? 'Xe điện'
                  : 'Xe đạp',
                t.vehicleName,
                t.plateNumber ? `(${t.plateNumber})` : ''
              ]
                .filter(Boolean)
                .join(' ')
            );

          const handoverElectric =
            previewContract.initialElectricReading ?? linkedRoom?.initialElectricReading;
          const handoverWater =
            previewContract.initialWaterReading ?? linkedRoom?.initialWaterReading;

          const waterTermsText =
            settings.waterBillingMode === 'per_person'
              ? `${(settings.waterPerPersonRate ?? 100000).toLocaleString('vi-VN')} đ/người/tháng`
              : settings.waterBillingMode === 'per_room'
              ? `${(settings.waterPerRoomRate ?? 150000).toLocaleString('vi-VN')} đ/phòng/tháng`
              : `${settings.waterRate.toLocaleString('vi-VN')} đ/m³`;
          const trashTermsText =
            settings.trashBillingMode === 'per_person'
              ? `${settings.trashRate.toLocaleString('vi-VN')} đ/người/tháng`
              : `${settings.trashRate.toLocaleString('vi-VN')} đ/phòng/tháng`;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-100 max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">
                      Hợp đồng thuê phòng {previewContract.roomCode} ({previewContract.contractCode})
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${previewInfo.badgeClassName}`}
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      {previewInfo.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewContract(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-8 space-y-4 text-xs leading-relaxed text-slate-800 print:p-0">
                  <div className="text-center space-y-1 mb-6">
                    <p className="font-bold uppercase text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                    <p className="font-semibold text-xs">Độc lập - Tự do - Hạnh phúc</p>
                    <div className="w-24 h-0.5 bg-slate-300 mx-auto my-2" />
                    <h4 className="font-bold text-base uppercase text-slate-900 pt-2">
                      HỢP ĐỒNG THUÊ PHÒNG TRỌ
                    </h4>
                    <p className="text-slate-500 italic">Số: {previewContract.contractCode}</p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold text-slate-900">BÊN CHO THUÊ (BÊN A):</p>
                    <p>Đại diện: {settings.bankOwner} (Chủ nhà)</p>
                    <p>Cơ sở trọ: {settings.buildingName}</p>
                    <p>Địa chỉ: {settings.address}</p>
                    <p>Điện thoại liên hệ: {settings.phone}</p>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <p className="font-bold text-slate-900">BÊN THUÊ (BÊN B):</p>
                    <p>
                      Ông/Bà: <strong>{previewContract.tenantName}</strong>
                      {primaryTenant?.idCard ? ` — CCCD: ${primaryTenant.idCard}` : ''}
                    </p>
                    {primaryTenant?.phone && <p>Điện thoại: {primaryTenant.phone}</p>}
                    {primaryTenant?.hometown && <p>Thường trú / Quê quán: {primaryTenant.hometown}</p>}
                    <p>
                      Thuê phòng: <strong>{previewContract.roomCode}</strong>
                      {linkedRoom ? ` (${linkedRoom.area}m², tối đa ${linkedRoom.maxOccupants} người)` : ''}
                    </p>
                    {roommates.length > 0 && (
                      <p>
                        Người ở cùng ({roommates.length}):{' '}
                        {roommates
                          .map((r) => `${r.name}${r.idCard ? ` (CCCD: ${r.idCard})` : ''}`)
                          .join('; ')}
                      </p>
                    )}
                    {registeredVehicles.length > 0 && (
                      <p>Phương tiện đăng ký gửi xe: {registeredVehicles.join(', ')}</p>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <p className="font-bold text-slate-900">ĐIỀU KHOẢN HỢP ĐỒNG:</p>
                    <p>
                      1. <strong>Thời hạn thuê:</strong> Từ ngày {formatDateVN(previewContract.startDate)}{' '}
                      đến ngày {formatDateVN(previewContract.endDate)} ({previewInfo.label}).
                    </p>
                    <p>
                      2. <strong>Giá thuê phòng:</strong>{' '}
                      {previewContract.rentalPrice.toLocaleString('vi-VN')} VNĐ/tháng (chưa bao gồm tiền
                      điện, nước và dịch vụ).
                    </p>
                    <p>
                      3. <strong>Tiền đặt cọc:</strong> {previewContract.deposit.toLocaleString('vi-VN')}{' '}
                      VNĐ (đã bàn giao đầy đủ cho Bên A, hoàn trả khi kết thúc hợp đồng sau khi quyết toán nghĩa vụ & tài sản).
                    </p>
                    <p>
                      4. <strong>Đơn giá tiện ích:</strong> Điện:{' '}
                      {settings.electricRate.toLocaleString('vi-VN')} đ/kWh; Nước: {waterTermsText};
                      Wifi: {settings.internetRate.toLocaleString('vi-VN')} đ/phòng; Vệ sinh & Rác:{' '}
                      {trashTermsText}.
                    </p>
                    {(typeof handoverElectric === 'number' || typeof handoverWater === 'number') && (
                      <p>
                        5. <strong>Chỉ số bàn giao phòng ban đầu:</strong> Điện:{' '}
                        <strong className="font-mono">{handoverElectric ?? 0} kWh</strong> · Nước:{' '}
                        <strong className="font-mono">{handoverWater ?? 0} m³</strong>.
                      </p>
                    )}
                    <p>
                      {typeof handoverElectric === 'number' || typeof handoverWater === 'number'
                        ? '6.'
                        : '5.'}{' '}
                      Bên B cam kết giữ gìn vệ sinh chung, tuân thủ quy định PCCC & an ninh trật tự, thanh toán tiền phòng đúng hạn trước ngày {settings.defaultDueDay ?? 28} hàng tháng.
                    </p>
                    {previewContract.note && (
                      <p className="text-slate-600 italic pt-1">
                        <strong>Ghi chú:</strong> {previewContract.note}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 text-center pt-8 font-semibold">
                    <div>
                      <p>ĐẠI DIỆN BÊN A</p>
                      <p className="text-[10px] text-slate-400 font-normal italic">
                        (Ký và ghi rõ họ tên)
                      </p>
                      <div className="h-16" />
                      <p className="text-slate-800">{settings.bankOwner}</p>
                    </div>
                    <div>
                      <p>ĐẠI DIỆN BÊN B</p>
                      <p className="text-[10px] text-slate-400 font-normal italic">
                        (Ký và ghi rõ họ tên)
                      </p>
                      <div className="h-16" />
                      <p className="text-slate-800">{previewContract.tenantName}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer shadow-xs"
                  >
                    <Printer className="w-4 h-4" />
                    <span>In bản hợp đồng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewContract(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Delete Expired Contract & Optional Deposit Settlement Modal */}
      {deletingContract && deleteDialogMeta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-rose-50/50">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Xóa hợp đồng hết hạn?</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Hợp đồng <strong>{deletingContract.contractCode}</strong> • Phòng{' '}
                    <strong>{deletingContract.roomCode}</strong> ({deletingContract.tenantName})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeletingContract(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[72vh] overflow-y-auto">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {deleteDialogMeta.willReleaseRoom && deleteDialogMeta.linkedRoom ? (
                  <>
                    <strong>{deleteDialogMeta.linkedRoom.name}</strong> sẽ tự động chuyển về trạng
                    thái <strong>Phòng trống</strong> (giữ nguyên toàn bộ thông tin phòng, không cần
                    tạo lại mới) và cập nhật khách thuê sang <em>Đã trả phòng</em>.
                  </>
                ) : (
                  'Thao tác này chỉ xóa bản ghi hợp đồng lịch sử mà không ảnh hưởng đến trạng thái hiện tại của phòng.'
                )}
              </p>

              {deleteDialogMeta.unpaidInvoices.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                  <strong>Cảnh báo hóa đơn chưa thu:</strong> Phòng hiện còn{' '}
                  <strong>{deleteDialogMeta.unpaidInvoices.length} hóa đơn</strong> chưa thanh toán
                  (tổng{' '}
                  <strong className="font-mono tabular-nums">
                    {deleteDialogMeta.unpaidTotal.toLocaleString('vi-VN')}đ
                  </strong>
                  ). Các hóa đơn này vẫn được giữ nguyên tại mục <em>Hóa đơn & Điện nước</em> để bạn
                  tiếp tục theo dõi.
                </div>
              )}

              {deleteDialogMeta.willReleaseRoom && effectiveDeleteDeposit > 0 && (
                <DepositSettlementPanel
                  depositAmount={effectiveDeleteDeposit}
                  tenantName={deletingContract.tenantName}
                  roomLabel={
                    deleteDialogMeta.linkedRoom
                      ? `${deleteDialogMeta.linkedRoom.name} (${deleteDialogMeta.linkedRoom.code})`
                      : deletingContract.roomCode
                  }
                  state={depositState}
                  onChange={setDepositState}
                />
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingContract(null)}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteContract}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {deleteDialogMeta.willReleaseRoom
                  ? 'Xóa HĐ & Trả phòng trống'
                  : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

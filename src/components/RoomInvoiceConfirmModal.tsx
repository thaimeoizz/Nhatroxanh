import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Receipt,
  Wallet,
  X
} from 'lucide-react';
import { Contract, DepositSettlementOptions, Invoice, Room } from '../types';
import { getContractRemainingInfo } from '../utils/contractUtils';
import {
  buildDepositSettlementOptions,
  DepositSettlementPanel,
  DepositSettlementState
} from './DepositSettlementPanel';

export type RoomInvoiceConfirmAction = 'delete' | 'vacate';

interface RoomInvoiceConfirmModalProps {
  isOpen: boolean;
  actionType: RoomInvoiceConfirmAction;
  room: Room | null;
  targetStatus?: Room['status'];
  unpaidInvoices: Invoice[];
  activeContract?: Contract;
  onClose: () => void;
  onConfirmPaid: (depositSettlement?: DepositSettlementOptions) => void;
  onNotPaidViewInvoice: (invoice: Invoice) => void;
}

export const RoomInvoiceConfirmModal: React.FC<RoomInvoiceConfirmModalProps> = ({
  isOpen,
  actionType,
  room,
  targetStatus,
  unpaidInvoices,
  activeContract,
  onClose,
  onConfirmPaid,
  onNotPaidViewInvoice
}) => {
  const effectiveDeposit = Math.max(0, activeContract?.deposit ?? room?.deposit ?? 0);
  const effectiveTenantName = activeContract?.tenantName || room?.tenantName;

  const [depositState, setDepositState] = useState<DepositSettlementState>({
    createRefundVoucher: true,
    damageDeductionText: '',
    deductionNote: ''
  });

  useEffect(() => {
    if (isOpen) {
      setDepositState({
        createRefundVoucher: effectiveDeposit > 0,
        damageDeductionText: '',
        deductionNote: ''
      });
    }
  }, [isOpen, room?.id, effectiveDeposit]);

  if (!isOpen || !room) return null;

  const isDelete = actionType === 'delete';
  const hasUnpaidInvoices = unpaidInvoices.length > 0;
  const totalUnpaidAmount = unpaidInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const contractInfo = activeContract ? getContractRemainingInfo(activeContract) : null;
  const targetStatusLabel = targetStatus === 'maintenance' ? 'Bảo trì' : 'Phòng trống';

  const handleConfirm = () => {
    const settlement = buildDepositSettlementOptions(
      effectiveDeposit,
      effectiveTenantName,
      depositState
    );
    onConfirmPaid(settlement);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/55">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-100 overflow-hidden">
        {/* Header */}
        <div
          className={`px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 ${
            hasUnpaidInvoices ? 'bg-amber-50/60' : 'bg-emerald-50/50'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                hasUnpaidInvoices
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {hasUnpaidInvoices ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Wallet className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isDelete
                  ? hasUnpaidInvoices
                    ? `Quyết toán hóa đơn & cọc trước khi xóa ${room.name}`
                    : `Quyết toán tiền cọc trước khi xóa ${room.name}`
                  : hasUnpaidInvoices
                  ? `Quyết toán hóa đơn & cọc khi chuyển ${room.name} sang ${targetStatusLabel}`
                  : `Quyết toán tiền cọc khi chuyển ${room.name} sang ${targetStatusLabel}`}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Phòng <strong>{room.code}</strong>
                {effectiveTenantName ? ` (${effectiveTenantName})` : ''}
                {hasUnpaidInvoices ? (
                  <>
                    {' '}
                    hiện đang có{' '}
                    <strong className="text-amber-700">{unpaidInvoices.length} hóa đơn</strong> chưa
                    thanh toán
                    {effectiveDeposit > 0 ? ' và tiền đặt cọc cần quyết toán.' : '.'}
                  </>
                ) : (
                  ' không còn hóa đơn nợ. Vui lòng kiểm tra tình trạng phòng và quyết toán tiền cọc.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white/80 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[72vh] overflow-y-auto">
          {/* Active contract early-termination notice */}
          {contractInfo && contractInfo.severity !== 'ended' && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-xs text-blue-900">
              <CalendarClock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  Hợp đồng {contractInfo.contract.contractCode} ({contractInfo.label} — đến{' '}
                  {contractInfo.formattedEndDate})
                </p>
                <p className="text-blue-700">
                  Khi hoàn tất thao tác này, hợp đồng hiện tại của phòng sẽ tự động chuyển sang trạng
                  thái <strong>Đã kết thúc</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Unpaid Invoices List (only when present) */}
          {hasUnpaidInvoices && (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-slate-500" />
                  Hóa đơn chưa thanh toán ({unpaidInvoices.length})
                </span>
                <span className="text-rose-600 font-bold font-mono tabular-nums">
                  Tổng: {totalUnpaidAmount.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {unpaidInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs bg-white"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">
                        {inv.invoiceCode} • Kỳ {inv.month}
                      </div>
                      <div className="text-[11px] text-slate-500">Hạn đóng: {inv.dueDate}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-rose-600 font-mono tabular-nums">
                        {inv.total.toLocaleString('vi-VN')}đ
                      </div>
                      <button
                        type="button"
                        onClick={() => onNotPaidViewInvoice(inv)}
                        className="text-[11px] text-blue-600 hover:underline font-medium cursor-pointer"
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deposit Settlement & Damage Deduction Section */}
          {effectiveDeposit > 0 && (
            <DepositSettlementPanel
              depositAmount={effectiveDeposit}
              tenantName={effectiveTenantName}
              roomLabel={`${room.name} (${room.code})`}
              state={depositState}
              onChange={setDepositState}
            />
          )}

          {/* Direct Confirmation Prompt */}
          {hasUnpaidInvoices && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <p className="text-sm font-bold text-slate-900">
                Khách thuê phòng này đã thanh toán hóa đơn chưa?
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Nếu xác nhận, hệ thống sẽ chuyển các hóa đơn trên sang <em>Đã thanh toán</em>, tự
                động ghi nhận vào sổ <em>Thu chi</em>, đồng thời hoàn tất quyết toán tiền cọc và{' '}
                {isDelete ? 'xóa phòng' : `chuyển phòng sang trạng thái ${targetStatusLabel}`}.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {hasUnpaidInvoices && (
              <button
                type="button"
                onClick={() => onNotPaidViewInvoice(unpaidInvoices[0])}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200/80 border border-amber-200 rounded-xl transition-colors cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Chưa thanh toán (Mở hóa đơn)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleConfirm}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-xl shadow-xs transition-colors cursor-pointer ${
                isDelete
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isDelete
                  ? hasUnpaidInvoices
                    ? 'Đã thanh toán & Xóa phòng'
                    : 'Xác nhận quyết toán & Xóa phòng'
                  : hasUnpaidInvoices
                  ? 'Đã thanh toán & Trả phòng'
                  : 'Xác nhận quyết toán & Trả phòng'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

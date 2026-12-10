import React from 'react';
import { Wallet, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { DepositSettlementOptions } from '../types';

export interface DepositSettlementState {
  createRefundVoucher: boolean;
  damageDeductionText: string;
  deductionNote: string;
}

interface DepositSettlementPanelProps {
  depositAmount: number;
  tenantName?: string;
  roomLabel: string;
  state: DepositSettlementState;
  onChange: (next: DepositSettlementState) => void;
}

export function parseDamageDeduction(text: string): number {
  const digits = text.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const val = Number(digits);
  return Number.isFinite(val) ? Math.max(0, val) : 0;
}

export function buildDepositSettlementOptions(
  depositAmount: number,
  tenantName: string | undefined,
  state: DepositSettlementState
): DepositSettlementOptions | undefined {
  if (depositAmount <= 0) return undefined;
  return {
    createRefundVoucher: state.createRefundVoucher,
    depositAmount,
    damageDeduction: parseDamageDeduction(state.damageDeductionText),
    deductionNote: state.deductionNote.trim() || undefined,
    tenantName
  };
}

export const DepositSettlementPanel: React.FC<DepositSettlementPanelProps> = ({
  depositAmount,
  tenantName,
  roomLabel,
  state,
  onChange
}) => {
  if (depositAmount <= 0) return null;

  const damageDeduction = parseDamageDeduction(state.damageDeductionText);
  const refundAmount = Math.max(0, depositAmount - damageDeduction);
  const excessDamage = Math.max(0, damageDeduction - depositAmount);

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900">
              Quyết toán tiền cọc & Đền bù hư hỏng
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {roomLabel}
              {tenantName ? ` • Khách thuê: ${tenantName}` : ''}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
            Tiền cọc đang giữ
          </div>
          <div className="text-sm font-extrabold text-emerald-700 font-mono tabular-nums">
            {depositAmount.toLocaleString('vi-VN')}đ
          </div>
        </div>
      </div>

      {/* Toggle Checkbox */}
      <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-emerald-200/70 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={state.createRefundVoucher}
          onChange={(e) =>
            onChange({
              ...state,
              createRefundVoucher: e.target.checked
            })
          }
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
        />
        <div className="text-xs leading-snug">
          <span className="font-semibold text-slate-800 block">
            Tự động tạo phiếu chi hoàn trả tiền cọc trong mục Thu chi
          </span>
          <span className="text-[11px] text-slate-500">
            Phiếu thu cọc ban đầu vẫn được giữ nguyên làm lịch sử sổ sách.
          </span>
        </div>
      </label>

      {state.createRefundVoucher && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Khấu trừ hư hỏng / đền bù (VNĐ)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={state.damageDeductionText}
                onChange={(e) =>
                  onChange({
                    ...state,
                    damageDeductionText: e.target.value.replace(/[^\d]/g, '')
                  })
                }
                placeholder="0 (nếu phòng nguyên vẹn)"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-mono tabular-nums font-semibold text-slate-900 focus:outline-hidden focus:border-emerald-500"
              />
              <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                {damageDeduction > 0
                  ? `Khấu trừ: -${damageDeduction.toLocaleString('vi-VN')} VNĐ`
                  : 'Không khấu trừ (hoàn 100% cọc)'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Lý do khấu trừ / Ghi chú hư hỏng
              </label>
              <input
                type="text"
                value={state.deductionNote}
                onChange={(e) =>
                  onChange({
                    ...state,
                    deductionNote: e.target.value
                  })
                }
                placeholder="VD: Vỡ gương, hỏng khóa cửa..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-emerald-500"
              />
              <div className="text-[11px] text-slate-400 mt-1">
                Ghi rõ vào diễn giải phiếu chi hoàn cọc
              </div>
            </div>
          </div>

          {/* Live Calculation Summary */}
          <div className="rounded-lg bg-white border border-slate-200/80 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Tiền cọc ban đầu</span>
              <span className="font-mono tabular-nums font-semibold text-slate-800">
                {depositAmount.toLocaleString('vi-VN')}đ
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Khấu trừ hư hỏng / đền bù</span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  damageDeduction > 0 ? 'text-rose-600' : 'text-slate-400'
                }`}
              >
                {damageDeduction > 0
                  ? `-${damageDeduction.toLocaleString('vi-VN')}đ`
                  : '0đ'}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
              <span className="font-bold text-slate-900">Số tiền hoàn trả khách (Phiếu chi)</span>
              <span
                className={`text-sm font-extrabold font-mono tabular-nums ${
                  refundAmount > 0 ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {refundAmount.toLocaleString('vi-VN')}đ
              </span>
            </div>

            {refundAmount === 0 && damageDeduction === depositAmount && (
              <div className="flex items-start gap-1.5 pt-1 text-[11px] text-amber-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Khấu trừ toàn bộ tiền cọc — hệ thống sẽ không phát sinh phiếu chi hoàn trả.
                </span>
              </div>
            )}

            {excessDamage > 0 && (
              <div className="flex items-start gap-1.5 pt-1 text-[11px] text-rose-700">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Tiền đền bù vượt tiền cọc{' '}
                  <strong className="font-mono tabular-nums">
                    {excessDamage.toLocaleString('vi-VN')}đ
                  </strong>{' '}
                  — không tạo phiếu chi hoàn cọc; bạn có thể ghi nhận thêm phiếu Thu bồi thường tại
                  mục Thu chi.
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Printer,
  CheckCircle2,
  QrCode,
  Building2,
  Calendar,
  User,
  DollarSign,
  Lock,
  AlertCircle,
  Banknote,
  ArrowRightLeft,
  Copy,
  Check,
  ImageDown,
  Loader2
} from 'lucide-react';
import { Invoice, BuildingSettings } from '../types';
import {
  getEffectiveInvoiceStatus,
  getInvoicePaidAmount,
  getInvoiceRemainingAmount
} from '../utils/contractUtils';
import { buildVietQrUrl } from '../utils/vietqrBanks';
import { buildZaloInvoiceMessage, exportInvoiceAsPng } from '../utils/exportUtils';

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  settings: BuildingSettings;
  isOpen: boolean;
  onClose: () => void;
  onPay?: (id: string, method: 'cash' | 'transfer', amount?: number, note?: string) => void;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  settings,
  isOpen,
  onClose,
  onPay
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedMethod, setSelectedMethod] = useState<'transfer' | 'cash'>('transfer');
  const [payAmountInput, setPayAmountInput] = useState<string>('');
  const [payNoteInput, setPayNoteInput] = useState<string>('');
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);

  const remainingAmount = invoice ? getInvoiceRemainingAmount(invoice) : 0;

  useEffect(() => {
    if (isOpen && invoice) {
      setPayAmountInput(String(getInvoiceRemainingAmount(invoice)));
      setPayNoteInput('');
      setCopiedZalo(false);
    }
  }, [isOpen, invoice?.id, remainingAmount]);

  if (!isOpen || !invoice) return null;

  const isMeterPending = Boolean(invoice.isMeterPending) && invoice.status !== 'paid';
  const effectiveStatus = getEffectiveInvoiceStatus(invoice);
  const paidAmount = getInvoicePaidAmount(invoice);
  const remaining = getInvoiceRemainingAmount(invoice);

  const waterMode = invoice.waterBillingMode || 'meter';
  const trashMode = invoice.trashBillingMode || 'per_room';

  const appliedElectricRate = isMeterPending
    ? settings.electricRate
    : invoice.electricRate ??
      (invoice.electricUsage > 0
        ? Math.round(invoice.electricCost / invoice.electricUsage)
        : settings.electricRate);
  const appliedWaterRate = isMeterPending
    ? settings.waterRate
    : invoice.waterRate ??
      (invoice.waterUsage > 0
        ? Math.round(invoice.waterCost / invoice.waterUsage)
        : settings.waterRate);

  const usesHistoricalRate =
    !isMeterPending &&
    waterMode === 'meter' &&
    (appliedElectricRate !== settings.electricRate || appliedWaterRate !== settings.waterRate);

  const vietQrUrl = buildVietQrUrl({
    bankBin: settings.bankBin,
    bankName: settings.bankName,
    bankAccount: settings.bankAccount,
    bankOwner: settings.bankOwner,
    amount: remaining > 0 ? remaining : invoice.total,
    addInfo: `${invoice.invoiceCode} ${invoice.roomCode}`
  });

  const handlePrint = () => {
    window.print();
  };

  const handleCopyZalo = async () => {
    const msg = buildZaloInvoiceMessage(invoice, settings);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedZalo(true);
      setTimeout(() => setCopiedZalo(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = msg;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedZalo(true);
      setTimeout(() => setCopiedZalo(false), 2500);
    }
  };

  const handleDownloadPng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    try {
      await exportInvoiceAsPng(invoice, settings);
    } finally {
      setIsExportingPng(false);
    }
  };

  const parsedPayAmount = Math.max(
    0,
    Math.min(remaining, Math.round(Number(payAmountInput) || 0))
  );

  const statusBadge =
    effectiveStatus === 'paid'
      ? { label: 'Đã thanh toán', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' }
      : isMeterPending
      ? { label: 'Chờ điền điện nước', cls: 'bg-amber-50 text-amber-700 border-amber-200/80' }
      : effectiveStatus === 'overdue'
      ? { label: 'Quá hạn', cls: 'bg-rose-50 text-rose-700 border-rose-200/80' }
      : effectiveStatus === 'partial'
      ? { label: 'Thu một phần', cls: 'bg-blue-50 text-blue-700 border-blue-200/80' }
      : { label: 'Chưa thanh toán', cls: 'bg-rose-50 text-rose-700 border-rose-200/80' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[95vh] overflow-y-auto border border-slate-100">
        {/* Header */}
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800">
              Chi tiết hóa đơn {invoice.invoiceCode}
            </h2>
            <span className={`text-xs px-2.5 py-0.5 rounded-md font-semibold border ${statusBadge.cls}`}>
              {statusBadge.label}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Invoice Container */}
        <div ref={printRef} className="p-6 space-y-5 print:p-8">
          {isMeterPending && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold">Hóa đơn đang chờ chốt chỉ số điện nước cuối tháng</p>
                <p className="text-amber-800">
                  Tiền phòng và dịch vụ cố định đã được tạo sẵn. Vui lòng nhập chỉ số tại bảng Chốt Điện & Nước và bấm <strong>Chốt</strong> để mở khóa thanh toán.
                </p>
              </div>
            </div>
          )}

          {/* Brand Header */}
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-lg text-emerald-700">{settings.buildingName}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{settings.address}</p>
              <p className="text-xs text-slate-500">Hotline: {settings.phone}</p>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                PHIẾU THU TIỀN PHÒNG
              </span>
              <p className="text-base font-bold text-slate-900 mt-0.5">{invoice.invoiceCode}</p>
              <p className="text-xs text-slate-500">Kỳ tháng: {invoice.month}</p>
            </div>
          </div>

          {/* Info Summary */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Phòng:</span>
                <strong className="text-slate-900">{invoice.roomCode}</strong>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Người thuê:</span>
                <strong className="text-slate-900">{invoice.tenantName}</strong>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Hạn thanh toán:</span>
                <strong className="text-rose-600 font-mono tabular-nums">{invoice.dueDate}</strong>
              </div>
              {invoice.status === 'paid' && invoice.paidDate && (
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Đã nộp:</span>
                  <strong className="text-emerald-700 font-mono tabular-nums">
                    {invoice.paidDate} ·{' '}
                    {invoice.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                  </strong>
                </div>
              )}
              {!isMeterPending && invoice.pricedAt && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Chốt đơn giá:</span>
                  <span className="font-mono tabular-nums">{invoice.pricedAt}</span>
                </div>
              )}
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Khoản mục</th>
                  <th className="py-2.5 px-3 text-right">Số lượng</th>
                  <th className="py-2.5 px-3 text-right">Đơn giá</th>
                  <th className="py-2.5 px-3 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    <div>Tiền phòng</div>
                    {invoice.proRataDays && invoice.proRataTotalDays && (
                      <div className="text-[10px] text-blue-600 font-normal">
                        Tính lẻ ngày ({invoice.proRataDays}/{invoice.proRataTotalDays} ngày · Giá gốc{' '}
                        {(invoice.fullMonthRoomPrice || invoice.roomPrice).toLocaleString('vi-VN')}đ)
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                    {invoice.proRataDays && invoice.proRataTotalDays
                      ? `${invoice.proRataDays}/${invoice.proRataTotalDays} ngày`
                      : '1 tháng'}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                    {(invoice.fullMonthRoomPrice || invoice.roomPrice).toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                    {invoice.roomPrice.toLocaleString('vi-VN')}đ
                  </td>
                </tr>

                <tr className={isMeterPending ? 'bg-amber-50/40' : ''}>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    <div>Tiền điện sinh hoạt</div>
                    {!isMeterPending &&
                      invoice.oldElectric !== undefined &&
                      invoice.newElectric !== undefined && (
                        <div className="text-[10px] text-slate-500 font-mono tabular-nums font-normal">
                          {invoice.electricMeterReset
                            ? `Thay công tơ (Số mới ${invoice.newElectric})`
                            : `Chỉ số: ${invoice.oldElectric} → ${invoice.newElectric}`}
                        </div>
                      )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {isMeterPending ? (
                      <span className="text-amber-700 italic font-sans">Chờ điền</span>
                    ) : (
                      <span className="text-slate-600">{invoice.electricUsage} kWh</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                    {appliedElectricRate.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold font-mono tabular-nums">
                    {isMeterPending ? (
                      <span className="text-amber-700">—</span>
                    ) : (
                      <span className="text-slate-900">
                        {invoice.electricCost.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </td>
                </tr>

                <tr className={isMeterPending && waterMode === 'meter' ? 'bg-amber-50/40' : ''}>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    <div>Tiền nước sinh hoạt</div>
                    {waterMode === 'per_person' ? (
                      <div className="text-[10px] text-slate-500 font-normal">
                        Tính khoán theo đầu người ({invoice.occupantCount || invoice.waterUsage || 1} người)
                      </div>
                    ) : waterMode === 'per_room' ? (
                      <div className="text-[10px] text-slate-500 font-normal">
                        Khoán trọn gói theo phòng
                      </div>
                    ) : (
                      !isMeterPending &&
                      invoice.oldWater !== undefined &&
                      invoice.newWater !== undefined && (
                        <div className="text-[10px] text-slate-500 font-mono tabular-nums font-normal">
                          {invoice.waterMeterReset
                            ? `Thay công tơ (Số mới ${invoice.newWater})`
                            : `Chỉ số: ${invoice.oldWater} → ${invoice.newWater}`}
                        </div>
                      )
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {isMeterPending && waterMode === 'meter' ? (
                      <span className="text-amber-700 italic font-sans">Chờ điền</span>
                    ) : waterMode === 'per_person' ? (
                      <span className="text-slate-600">{invoice.occupantCount || invoice.waterUsage || 1} người</span>
                    ) : waterMode === 'per_room' ? (
                      <span className="text-slate-600">1 phòng</span>
                    ) : (
                      <span className="text-slate-600">{invoice.waterUsage} m³</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                    {appliedWaterRate.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold font-mono tabular-nums">
                    {isMeterPending && waterMode === 'meter' ? (
                      <span className="text-amber-700">—</span>
                    ) : (
                      <span className="text-slate-900">
                        {invoice.waterCost.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </td>
                </tr>

                {invoice.wifiCost !== undefined ||
                invoice.parkingCost !== undefined ||
                invoice.trashCost !== undefined ? (
                  <>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">Internet / Wifi</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {invoice.hasWifi ? '1 phòng' : 'Không dùng'}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                        {(invoice.wifiCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                        {(invoice.wifiCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        <div>Phí gửi xe</div>
                        {invoice.parkingSummary && (
                          <div className="text-[10px] text-slate-500 font-normal">
                            {invoice.parkingSummary}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">Theo xe</td>
                      <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                        {(invoice.parkingCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                        {(invoice.parkingCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">Vệ sinh & Rác</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {trashMode === 'per_person'
                          ? `${invoice.occupantCount || 1} người`
                          : '1 phòng'}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                        {(invoice.trashRate || invoice.trashCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                        {(invoice.trashCost || 0).toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900">Dịch vụ (Wifi, rác)</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">Trọn gói</td>
                    <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                      {invoice.serviceCost.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                      {invoice.serviceCost.toLocaleString('vi-VN')}đ
                    </td>
                  </tr>
                )}

                {/* Adjustments: surcharges / discounts */}
                {Array.isArray(invoice.adjustments) &&
                  invoice.adjustments.map((adj) => (
                    <tr key={adj.id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {adj.amount >= 0 ? 'Phụ thu' : 'Giảm trừ'}: {adj.label}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">1</td>
                      <td className="py-2.5 px-3 text-right text-slate-600 font-mono tabular-nums">
                        {adj.amount >= 0 ? '+' : ''}
                        {adj.amount.toLocaleString('vi-VN')}đ
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-semibold font-mono tabular-nums ${
                          adj.amount < 0 ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {adj.amount >= 0 ? '+' : ''}
                        {adj.amount.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  ))}
              </tbody>

              <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                <tr>
                  <td colSpan={3} className="py-3 px-3 text-xs sm:text-sm text-slate-800">
                    {isMeterPending
                      ? 'TỔNG TẠM TÍNH (CHƯA GỒM ĐIỆN NƯỚC)'
                      : 'TỔNG CỘNG HÓA ĐƠN'}
                  </td>
                  <td
                    className={`py-3 px-3 text-right text-base font-mono tabular-nums ${
                      isMeterPending ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {invoice.total.toLocaleString('vi-VN')}đ
                  </td>
                </tr>
                {paidAmount > 0 && invoice.status !== 'paid' && (
                  <>
                    <tr className="border-t border-slate-200/70">
                      <td colSpan={3} className="py-2 px-3 text-xs font-medium text-emerald-700">
                        Đã thanh toán trước
                      </td>
                      <td className="py-2 px-3 text-right text-xs font-semibold font-mono tabular-nums text-emerald-700">
                        -{paidAmount.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td colSpan={3} className="py-2.5 px-3 text-xs sm:text-sm text-rose-700">
                        CÒN PHẢI THANH TOÁN
                      </td>
                      <td className="py-2.5 px-3 text-right text-base font-mono tabular-nums text-rose-600">
                        {remaining.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  </>
                )}
              </tfoot>
            </table>
          </div>

          {invoice.note && (
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
              <strong className="text-slate-800">Ghi chú:</strong> {invoice.note}
            </div>
          )}

          {/* Partial payment history */}
          {Array.isArray(invoice.payments) && invoice.payments.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2 text-xs">
              <p className="font-bold text-slate-800">
                Lịch sử thu tiền ({invoice.payments.length} đợt)
              </p>
              <div className="space-y-1.5">
                {invoice.payments.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-100"
                  >
                    <span>
                      Đợt {idx + 1} · <span className="font-mono">{p.date}</span> ·{' '}
                      {p.method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                      {p.note ? ` · ${p.note}` : ''}
                    </span>
                    <strong className="font-mono tabular-nums text-emerald-700">
                      +{p.amount.toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {usesHistoricalRate && (
            <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
              Hóa đơn giữ nguyên đơn giá tại thời điểm chốt (Điện{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-700">
                {appliedElectricRate.toLocaleString('vi-VN')}đ/kWh
              </span>
              , Nước{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-700">
                {appliedWaterRate.toLocaleString('vi-VN')}đ/m³
              </span>
              ).
            </div>
          )}

          {/* VietQR Payment Info */}
          {invoice.status !== 'paid' && !isMeterPending && (
            <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-28 h-28 bg-white p-2 rounded-xl shadow-xs border border-blue-200 flex items-center justify-center shrink-0">
                <img
                  src={vietQrUrl}
                  alt="VietQR Chuyển khoản"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <QrCode className="w-16 h-16 text-blue-600 hidden" />
              </div>
              <div className="flex-1 text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" /> Quét mã thanh toán VietQR
                </p>
                <p>
                  Ngân hàng: <span className="font-semibold text-slate-900">{settings.bankName}</span>
                </p>
                <p>
                  Số tài khoản:{' '}
                  <span className="font-semibold text-blue-700 font-mono tabular-nums">
                    {settings.bankAccount}
                  </span>
                </p>
                <p>
                  Chủ tài khoản:{' '}
                  <span className="font-semibold uppercase text-slate-900">{settings.bankOwner}</span>
                </p>
                <p>
                  Số tiền quét QR:{' '}
                  <strong className="font-mono tabular-nums text-rose-600">
                    {remaining.toLocaleString('vi-VN')}đ
                  </strong>
                </p>
                <p className="text-slate-500 text-[11px]">
                  Nội dung: <strong>{invoice.invoiceCode} {invoice.roomCode}</strong>
                </p>
              </div>
            </div>
          )}

          {/* Partial or full payment input */}
          {invoice.status !== 'paid' && !isMeterPending && onPay && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-800">Ghi nhận thu tiền (hỗ trợ thu từng phần)</span>
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('transfer')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedMethod === 'transfer'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Chuyển khoản</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('cash')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedMethod === 'cash'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Banknote className="w-3.5 h-3.5" />
                    <span>Tiền mặt</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Số tiền thu đợt này (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    max={remaining}
                    step={10000}
                    value={payAmountInput}
                    onChange={(e) => setPayAmountInput(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ghi chú đợt thu (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={payNoteInput}
                    onChange={(e) => setPayNoteInput(e.target.value)}
                    placeholder="VD: Đóng trước đợt 1, hẹn cuối tuần..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyZalo}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer whitespace-nowrap transition-colors"
            >
              {copiedZalo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedZalo ? 'Đã chép Zalo' : 'Copy tin Zalo'}</span>
            </button>

            <button
              type="button"
              disabled={isExportingPng}
              onClick={handleDownloadPng}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {isExportingPng ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImageDown className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>Tải ảnh PNG</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>In</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {invoice.status !== 'paid' && isMeterPending && (
              <button
                type="button"
                disabled
                title="Cần nhập và chốt chỉ số điện nước trước khi thu tiền"
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-200 rounded-lg cursor-not-allowed whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Chờ chốt điện nước</span>
              </button>
            )}

            {invoice.status !== 'paid' && !isMeterPending && onPay && (
              <button
                type="button"
                disabled={parsedPayAmount <= 0}
                onClick={() => {
                  onPay(invoice.id, selectedMethod, parsedPayAmount, payNoteInput);
                  if (parsedPayAmount >= remaining) {
                    onClose();
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {parsedPayAmount < remaining
                    ? `Thu ${parsedPayAmount.toLocaleString('vi-VN')}đ`
                    : 'Thu đủ & Tất toán'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Download,
  BarChart3,
  PieChart as PieChartIcon,
  ShieldCheck,
  Zap,
  Droplets,
  ChevronLeft,
  ChevronRight,
  Save,
  CheckCircle2,
  ArrowUpRight,
  X
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { getCurrentMonthYear, shiftMonthYear } from '../utils/contractUtils';
import {
  buildMonthlyRevenueSeries,
  buildRevenueBreakdown,
  computeBuildingUtilityReconciliation,
  getAvailableReportYears,
  getAverageRoomPrice
} from '../utils/reportAnalytics';
import { exportCashflowToCsv, exportInvoicesToCsv } from '../utils/exportUtils';

function formatCompactVnd(amount: number): string {
  if (amount <= 0) return '0đ';
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted =
      millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1).replace('.', ',');
    return `${formatted} tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export const ReportsView: React.FC = () => {
  const {
    rooms,
    invoices,
    cashflow,
    buildingBills,
    depositMetrics,
    occupancyRate,
    currentMonthRevenue,
    previousMonthRevenue,
    revenueGrowthPercent,
    saveBuildingUtilityBill,
    syncBuildingBillToFinance
  } = useRental();

  const currentYear = new Date().getFullYear();
  const currentMonthKey = getCurrentMonthYear();

  const availableYears = useMemo(
    () => getAvailableReportYears(cashflow, invoices),
    [cashflow, invoices]
  );

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [breakdownScope, setBreakdownScope] = useState<'month' | 'year'>('month');

  // Building utility reconciliation state
  const [reconMonth, setReconMonth] = useState<string>(currentMonthKey);
  const [billElectricUsage, setBillElectricUsage] = useState('');
  const [billElectricCost, setBillElectricCost] = useState('');
  const [billWaterUsage, setBillWaterUsage] = useState('');
  const [billWaterCost, setBillWaterCost] = useState('');
  const [billNote, setBillNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] ?? currentYear);
    }
  }, [availableYears, selectedYear, currentYear]);

  const reconciliation = useMemo(
    () => computeBuildingUtilityReconciliation(reconMonth, invoices, buildingBills),
    [reconMonth, invoices, buildingBills]
  );

  useEffect(() => {
    const b = reconciliation.bill;
    if (b) {
      setBillElectricUsage(String(b.electricUsage));
      setBillElectricCost(String(b.electricCost));
      setBillWaterUsage(String(b.waterUsage));
      setBillWaterCost(String(b.waterCost));
      setBillNote(b.note || '');
    } else {
      setBillElectricUsage('');
      setBillElectricCost('');
      setBillWaterUsage('');
      setBillWaterCost('');
      setBillNote('');
    }
  }, [reconciliation.bill, reconMonth]);

  const showNotice = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleSaveBuildingBill = (e: React.FormEvent) => {
    e.preventDefault();
    const eUsage = Math.max(0, Number(billElectricUsage) || 0);
    const eCost = Math.max(0, Number(billElectricCost.replace(/[^\d]/g, '')) || 0);
    const wUsage = Math.max(0, Number(billWaterUsage) || 0);
    const wCost = Math.max(0, Number(billWaterCost.replace(/[^\d]/g, '')) || 0);

    saveBuildingUtilityBill({
      id: reconciliation.bill?.id,
      month: reconMonth,
      electricUsage: eUsage,
      electricCost: eCost,
      waterUsage: wUsage,
      waterCost: wCost,
      note: billNote.trim() || undefined,
      syncedToFinance: reconciliation.bill?.syncedToFinance
    });
    showNotice(`Đã lưu hóa đơn Điện / Nước tổng tòa nhà kỳ ${reconMonth}.`);
  };

  const handleSyncBillToFinance = () => {
    if (!reconciliation.bill) return;
    const res = syncBuildingBillToFinance(reconciliation.bill.id);
    showNotice(res.message);
  };

  const effectiveBreakdownScope: 'month' | 'year' =
    selectedYear === currentYear ? breakdownScope : 'year';

  const monthsData = useMemo(
    () =>
      buildMonthlyRevenueSeries(cashflow, invoices, {
        year: selectedYear,
        monthsCount: 6
      }),
    [cashflow, invoices, selectedYear]
  );

  const maxRevenue = useMemo(
    () => Math.max(...monthsData.map((d) => d.revenue), 0),
    [monthsData]
  );
  const totalSixMonthRevenue = useMemo(
    () => monthsData.reduce((sum, d) => sum + d.revenue, 0),
    [monthsData]
  );
  const totalSixMonthProfit = useMemo(
    () => monthsData.reduce((sum, d) => sum + d.profit, 0),
    [monthsData]
  );

  const breakdown = useMemo(
    () =>
      buildRevenueBreakdown(
        cashflow,
        invoices,
        effectiveBreakdownScope === 'month'
          ? { scope: 'month', monthKey: currentMonthKey }
          : { scope: 'year', year: selectedYear }
      ),
    [cashflow, invoices, effectiveBreakdownScope, currentMonthKey, selectedYear]
  );

  const rentedCount = useMemo(
    () => rooms.filter((r) => r.status === 'rented').length,
    [rooms]
  );
  const avgRoomPrice = useMemo(() => getAverageRoomPrice(rooms), [rooms]);
  const paidInvoicesCount = useMemo(
    () => invoices.filter((i) => i.status === 'paid').length,
    [invoices]
  );
  const paidRatePercent =
    invoices.length > 0 ? Math.round((paidInvoicesCount / invoices.length) * 100) : 0;

  const trendBadge = useMemo(() => {
    if (totalSixMonthRevenue === 0) {
      return { label: 'Chưa có dữ liệu', className: 'bg-slate-100 text-slate-500' };
    }
    const last = monthsData[monthsData.length - 1]?.revenue ?? 0;
    const prev = monthsData[monthsData.length - 2]?.revenue ?? 0;
    if (prev === 0 && last > 0) {
      return { label: 'Phát sinh doanh thu mới', className: 'bg-emerald-50 text-emerald-700' };
    }
    if (last > prev) {
      return { label: 'Xu hướng tăng trưởng', className: 'bg-emerald-50 text-emerald-700' };
    }
    if (last < prev) {
      return { label: 'Giảm so với tháng trước', className: 'bg-amber-50 text-amber-700' };
    }
    return { label: 'Ổn định', className: 'bg-blue-50 text-blue-700' };
  }, [monthsData, totalSixMonthRevenue]);

  const handleExportCSV = () => {
    const header =
      'Tháng,Doanh thu vận hành (VNĐ),Chi phí vận hành (VNĐ),Lợi nhuận thuần (VNĐ),Số khoản thu,Số hóa đơn đã thu\n';
    const rows = monthsData
      .map(
        (d) =>
          `${d.monthKey},${d.revenue},${d.expense},${d.profit},${d.incomeCount},${d.paidInvoiceCount}`
      )
      .join('\n');
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + header + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Bao_cao_doanh_thu_NhaTroXanh_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Báo cáo tài chính & Đối chiếu điện nước
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Doanh thu và lợi nhuận thuần đã tách riêng Quỹ tiền cọc · Hỗ trợ đối chiếu hao hụt công tơ tổng tòa nhà
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs sm:text-sm px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-hidden cursor-pointer"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Năm {yr}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Xuất báo cáo tháng</span>
          </button>

          <button
            type="button"
            onClick={() => exportInvoicesToCsv(invoices, String(selectedYear))}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>CSV Hóa đơn</span>
          </button>

          <button
            type="button"
            onClick={() => exportCashflowToCsv(cashflow, String(selectedYear))}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>CSV Thu chi</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">
            Doanh thu vận hành tháng {currentMonthKey}
          </span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1 font-mono tabular-nums">
            {currentMonthRevenue.toLocaleString('vi-VN')}đ
          </div>
          {revenueGrowthPercent !== null ? (
            <span
              className={`text-xs font-medium flex items-center gap-1 mt-1 ${
                revenueGrowthPercent > 0
                  ? 'text-emerald-600'
                  : revenueGrowthPercent < 0
                  ? 'text-rose-600'
                  : 'text-slate-500'
              }`}
            >
              {revenueGrowthPercent > 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : revenueGrowthPercent < 0 ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : (
                <Minus className="w-3.5 h-3.5" />
              )}
              {revenueGrowthPercent > 0 ? `+${revenueGrowthPercent}%` : `${revenueGrowthPercent}%`} so
              với tháng trước
            </span>
          ) : currentMonthRevenue > 0 && previousMonthRevenue === 0 ? (
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> Phát sinh thu mới trong tháng
            </span>
          ) : (
            <span className="text-xs text-slate-400 mt-1 block">Không bao gồm tiền đặt cọc</span>
          )}
        </div>

        <div className="bg-violet-50/50 p-5 rounded-2xl border border-violet-200/80 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-violet-900">Quỹ cọc đang giữ</span>
            <ShieldCheck className="w-4 h-4 text-violet-600 shrink-0" />
          </div>
          <div className="text-2xl font-extrabold text-violet-800 mt-1 font-mono tabular-nums">
            {depositMetrics.heldDepositTotal.toLocaleString('vi-VN')}đ
          </div>
          <span className="text-[11px] text-violet-700 mt-1 block">
            {depositMetrics.heldRoomCount} phòng · Đền bù giữ lại:{' '}
            <strong className="font-mono tabular-nums">
              {depositMetrics.totalDeductedAllTime.toLocaleString('vi-VN')}đ
            </strong>
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Tỷ lệ lấp đầy & Giá TB</span>
          <div className="text-2xl font-extrabold text-blue-600 mt-1 font-mono tabular-nums">
            {occupancyRate}%
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {rentedCount}/{rooms.length} phòng · TB{' '}
            <span className="font-mono tabular-nums">{avgRoomPrice.toLocaleString('vi-VN')}đ</span>
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Hóa đơn hoàn tất</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
            {paidInvoicesCount} / {invoices.length}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {invoices.length === 0
              ? 'Chưa có hóa đơn nào'
              : `Tỷ lệ thu đủ đạt ${paidRatePercent}%`}
          </span>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bar Chart for Revenue Growth (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Biểu đồ doanh thu vận hành 6 tháng ({selectedYear})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-3">
                <span>
                  Tổng thu 6 tháng:{' '}
                  <strong className="text-slate-800 font-mono tabular-nums">
                    {totalSixMonthRevenue.toLocaleString('vi-VN')}đ
                  </strong>
                </span>
                <span>
                  Lợi nhuận thuần:{' '}
                  <strong
                    className={`font-mono tabular-nums ${
                      totalSixMonthProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {totalSixMonthProfit >= 0 ? '+' : ''}
                    {totalSixMonthProfit.toLocaleString('vi-VN')}đ
                  </strong>
                </span>
              </p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${trendBadge.className}`}>
              {trendBadge.label}
            </span>
          </div>

          {totalSixMonthRevenue === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 px-6">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <BarChart3 className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                Chưa có doanh thu vận hành trong giai đoạn này
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Khi xác nhận thanh toán hóa đơn tiền phòng (kể cả thu một phần) hoặc tạo phiếu Thu vận hành, biểu đồ sẽ tự động cập nhật. Tiền cọc được tách riêng tại Quỹ cọc.
              </p>
            </div>
          ) : (
            <div className="h-64 flex items-end justify-between gap-3 sm:gap-4 pt-8 px-2 border-b border-slate-200">
              {monthsData.map((d, idx) => {
                const heightPct =
                  maxRevenue > 0 && d.revenue > 0
                    ? Math.max(6, Math.round((d.revenue / (maxRevenue * 1.15)) * 100))
                    : 0;
                const isLatest = idx === monthsData.length - 1;
                return (
                  <div key={d.monthKey} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="text-[11px] font-bold text-slate-700 bg-slate-100/90 px-2 py-0.5 rounded shadow-2xs font-mono tabular-nums whitespace-nowrap">
                      {formatCompactVnd(d.revenue)}
                    </div>
                    <div
                      className="w-full max-w-[48px] bg-slate-100 rounded-t-lg overflow-hidden flex items-end h-44"
                      title={`Tháng ${d.monthKey}: Thu ${d.revenue.toLocaleString(
                        'vi-VN'
                      )}đ · Chi ${d.expense.toLocaleString(
                        'vi-VN'
                      )}đ · Lãi ${d.profit.toLocaleString('vi-VN')}đ`}
                    >
                      {heightPct > 0 && (
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-lg transition-all duration-500 ${
                            isLatest
                              ? 'bg-[#2563eb] shadow-md shadow-blue-500/30'
                              : 'bg-blue-400 group-hover:bg-blue-500'
                          }`}
                        />
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-600 mt-1 font-mono tabular-nums">
                      {d.shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Revenue Breakdown by Category (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-bold text-base text-slate-900">Cơ cấu doanh thu</h3>
              {selectedYear === currentYear && (
                <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setBreakdownScope('month')}
                    className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                      breakdownScope === 'month'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Tháng này
                  </button>
                  <button
                    type="button"
                    onClick={() => setBreakdownScope('year')}
                    className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                      breakdownScope === 'year'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Cả năm
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 mb-5">
              {effectiveBreakdownScope === 'month'
                ? `Thực thu vận hành tháng ${currentMonthKey} (không gồm cọc)`
                : `Thực thu vận hành cả năm ${selectedYear} (không gồm cọc)`}
            </p>

            {breakdown.totalAmount === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 px-4">
                <PieChartIcon className="w-6 h-6 text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">Chưa phát sinh doanh thu</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Cơ cấu tiền phòng, điện, nước và dịch vụ sẽ hiển thị ngay khi thu tiền hóa đơn.
                </p>
              </div>
            ) : (
              <>
                <div className="w-full h-4 rounded-full overflow-hidden flex mb-5 bg-slate-100">
                  {breakdown.items.map((item) => (
                    <div
                      key={item.key}
                      style={{ width: `${Math.max(item.percent, 2)}%` }}
                      className={`${item.color} h-full transition-all duration-300`}
                      title={`${item.label}: ${item.amount.toLocaleString('vi-VN')}đ (${item.percent}%)`}
                    />
                  ))}
                </div>

                <div className="space-y-3">
                  {breakdown.items.map((item) => (
                    <div key={item.key} className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-3 h-3 rounded-full shrink-0 ${item.color}`} />
                        <span className="text-slate-700 font-medium truncate">{item.label}</span>
                      </div>
                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <span className="font-bold text-slate-900">
                          {item.amount.toLocaleString('vi-VN')}đ
                        </span>
                        <span className="text-slate-400 text-[11px] ml-1.5">({item.percent}%)</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">Tổng thực thu vận hành</span>
                  <span className="font-extrabold text-emerald-700 font-mono tabular-nums">
                    {breakdown.totalAmount.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-[11px] text-slate-400 text-center">
            Thu cọc & hoàn cọc được hạch toán riêng tại Quỹ cọc
          </div>
        </div>
      </div>

      {/* Building Master Utility Bill Reconciliation Section */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Đối chiếu Điện / Nước tổng tòa nhà (EVN & Công ty Cấp nước)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Nhập hóa đơn tổng hàng tháng để kiểm soát hao hụt đường dây/hành lang và tính lãi/lỗ điện nước thực tế
            </p>
          </div>

          <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setReconMonth((m) => shiftMonthYear(m, -1))}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md cursor-pointer"
              aria-label="Tháng trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-bold text-slate-900 font-mono tabular-nums">
              Tháng {reconMonth}
            </span>
            <button
              type="button"
              onClick={() => setReconMonth((m) => shiftMonthYear(m, 1))}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md cursor-pointer"
              aria-label="Tháng sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Form to enter Master Utility Bill (5 cols) */}
          <form onSubmit={handleSaveBuildingBill} className="lg:col-span-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1 font-semibold text-slate-700 mb-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Điện tổng EVN (kWh)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={billElectricUsage}
                  onChange={(e) => setBillElectricUsage(e.target.value)}
                  placeholder="VD: 850"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tiền điện trả EVN (VNĐ)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={billElectricCost}
                  onChange={(e) => setBillElectricCost(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="VD: 2450000"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1 font-semibold text-slate-700 mb-1">
                  <Droplets className="w-3.5 h-3.5 text-blue-500" />
                  <span>Nước tổng (m³)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={billWaterUsage}
                  onChange={(e) => setBillWaterUsage(e.target.value)}
                  placeholder="VD: 68"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tiền nước nhà nước (VNĐ)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={billWaterCost}
                  onChange={(e) => setBillWaterCost(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="VD: 1020000"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Ghi chú đối chiếu (tùy chọn)
              </label>
              <input
                type="text"
                value={billNote}
                onChange={(e) => setBillNote(e.target.value)}
                placeholder="VD: Gồm đèn hành lang, máy bơm nước chung..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Lưu hóa đơn tổng kỳ {reconMonth}</span>
              </button>

              {reconciliation.bill && (
                <button
                  type="button"
                  disabled={Boolean(reconciliation.bill.syncedToFinance)}
                  onClick={handleSyncBillToFinance}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold whitespace-nowrap ${
                    reconciliation.bill.syncedToFinance
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                  }`}
                >
                  {reconciliation.bill.syncedToFinance ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Đã ghi Sổ Chi</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>Ghi nhận vào Sổ Chi</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Right: Live Comparison Table (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>
                So sánh tổng cộng từ{' '}
                <strong className="text-slate-800 font-mono">
                  {reconciliation.billedRoomCount} phòng đã chốt
                </strong>{' '}
                kỳ {reconMonth} với hóa đơn nhà nước:
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3.5">Hạng mục</th>
                    <th className="py-2.5 px-3 text-right">Tổng các phòng thu</th>
                    <th className="py-2.5 px-3 text-right">Hóa đơn tổng trả</th>
                    <th className="py-2.5 px-3.5 text-right">Chênh lệch / Lãi lỗ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  <tr>
                    <td className="py-3 px-3.5 font-sans font-semibold text-slate-800">
                      Sản lượng Điện (kWh)
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {reconciliation.roomsElectricUsage} kWh
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {reconciliation.bill ? `${reconciliation.bill.electricUsage} kWh` : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {reconciliation.electricUsageDiff !== null ? (
                        <span
                          className={`font-bold ${
                            reconciliation.electricUsageDiff > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {reconciliation.electricUsageDiff > 0
                            ? `Hao hụt ${reconciliation.electricUsageDiff} kWh`
                            : `Dư ${Math.abs(reconciliation.electricUsageDiff)} kWh`}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-sans">Chưa nhập HĐ tổng</span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-3.5 font-sans font-semibold text-slate-800">
                      Tiền Điện (VNĐ)
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-700 font-semibold">
                      {reconciliation.roomsElectricRevenue.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-3 text-right text-rose-600 font-semibold">
                      {reconciliation.bill
                        ? `${reconciliation.bill.electricCost.toLocaleString('vi-VN')}đ`
                        : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {reconciliation.electricProfit !== null ? (
                        <span
                          className={`font-bold ${
                            reconciliation.electricProfit >= 0
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                          }`}
                        >
                          {reconciliation.electricProfit >= 0 ? '+' : ''}
                          {reconciliation.electricProfit.toLocaleString('vi-VN')}đ
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-3.5 font-sans font-semibold text-slate-800">
                      Sản lượng Nước (m³)
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {reconciliation.roomsWaterUsage} m³
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {reconciliation.bill ? `${reconciliation.bill.waterUsage} m³` : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {reconciliation.waterUsageDiff !== null ? (
                        <span
                          className={`font-bold ${
                            reconciliation.waterUsageDiff > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {reconciliation.waterUsageDiff > 0
                            ? `Hao hụt ${reconciliation.waterUsageDiff} m³`
                            : `Dư ${Math.abs(reconciliation.waterUsageDiff)} m³`}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-sans">Chưa nhập HĐ tổng</span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-3.5 font-sans font-semibold text-slate-800">
                      Tiền Nước (VNĐ)
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-700 font-semibold">
                      {reconciliation.roomsWaterRevenue.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-3 text-right text-rose-600 font-semibold">
                      {reconciliation.bill
                        ? `${reconciliation.bill.waterCost.toLocaleString('vi-VN')}đ`
                        : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {reconciliation.waterProfit !== null ? (
                        <span
                          className={`font-bold ${
                            reconciliation.waterProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {reconciliation.waterProfit >= 0 ? '+' : ''}
                          {reconciliation.waterProfit.toLocaleString('vi-VN')}đ
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>

                  <tr className="bg-slate-50/90 font-bold">
                    <td className="py-3 px-3.5 font-sans text-slate-900">
                      Tổng chênh lệch Điện + Nước
                    </td>
                    <td className="py-3 px-3 text-right text-slate-900">
                      {(
                        reconciliation.roomsElectricRevenue + reconciliation.roomsWaterRevenue
                      ).toLocaleString('vi-VN')}
                      đ
                    </td>
                    <td className="py-3 px-3 text-right text-slate-900">
                      {reconciliation.bill
                        ? (
                            reconciliation.bill.electricCost + reconciliation.bill.waterCost
                          ).toLocaleString('vi-VN') + 'đ'
                        : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {reconciliation.netUtilityProfit !== null ? (
                        <span
                          className={
                            reconciliation.netUtilityProfit >= 0
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                          }
                        >
                          {reconciliation.netUtilityProfit >= 0 ? '+' : ''}
                          {reconciliation.netUtilityProfit.toLocaleString('vi-VN')}đ
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

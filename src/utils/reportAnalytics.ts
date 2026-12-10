import { BuildingUtilityBill, CashflowItem, Contract, Invoice, Room } from '../types';
import {
  getCurrentMonthYear,
  getInvoicePaidAmount,
  getMonthYearFromDate,
  parseMonthYearKey,
  shiftMonthYear
} from './contractUtils';

export interface MonthlyRevenuePoint {
  monthKey: string; // "MM/YYYY"
  shortLabel: string; // "T04/26"
  revenue: number; // VNĐ (không bao gồm tiền cọc)
  expense: number; // VNĐ (không bao gồm hoàn cọc)
  profit: number; // VNĐ
  incomeCount: number;
  paidInvoiceCount: number;
}

export interface RevenueBreakdownItem {
  key: 'room' | 'electric' | 'water' | 'services' | 'compensation' | 'other';
  label: string;
  amount: number;
  percent: number;
  color: string;
}

export interface HeldDepositMetrics {
  heldDepositTotal: number;
  heldRoomCount: number;
  totalCollectedAllTime: number;
  totalRefundedAllTime: number;
  totalDeductedAllTime: number;
}

export interface BuildingUtilityReconciliation {
  month: string;
  billedRoomCount: number;
  roomsElectricUsage: number;
  roomsElectricRevenue: number;
  roomsWaterUsage: number;
  roomsWaterRevenue: number;
  bill?: BuildingUtilityBill;
  electricUsageDiff: number | null; // bill - rooms (hao hụt dương)
  waterUsageDiff: number | null; // bill - rooms (hao hụt dương)
  electricProfit: number | null; // roomsRevenue - billCost
  waterProfit: number | null; // roomsRevenue - billCost
  netUtilityProfit: number | null;
}

interface NormalizedIncomeRecord {
  monthKey: string; // "MM/YYYY"
  year: number;
  amount: number;
  category: string;
  depositAction?: 'collect' | 'refund' | 'deduction';
  linkedInvoice?: Invoice;
}

function normalizeMonthYear(monthStr?: string, fallbackDate?: string): string {
  if (monthStr) {
    const match = /^(\d{1,2})\/(\d{4})$/.exec(monthStr.trim());
    if (match) {
      return `${String(Number(match[1])).padStart(2, '0')}/${match[2]}`;
    }
  }
  return getMonthYearFromDate(fallbackDate);
}

function getYearFromMonthKey(monthKey: string): number {
  const match = /^(\d{2})\/(\d{4})$/.exec(monthKey.trim());
  return match ? Number(match[2]) : new Date().getFullYear();
}

function formatShortMonthLabel(monthKey: string): string {
  const match = /^(\d{2})\/(\d{4})$/.exec(monthKey.trim());
  if (!match) return monthKey;
  return `T${match[1]}/${match[2].slice(-2)}`;
}

/**
 * Nhận diện giao dịch thuộc Quỹ đặt cọc (thu cọc hoặc hoàn trả cọc),
 * KHÔNG tính vào Doanh thu vận hành hay Chi phí vận hành.
 * Lưu ý: `depositAction === 'deduction'` (khấu trừ hư hại từ cọc) ĐƯỢC tính là khoản thu đền bù vận hành.
 */
export function isDepositFundTransaction(cf: Pick<CashflowItem, 'type' | 'category' | 'depositAction'>): boolean {
  if (cf.depositAction === 'collect' || cf.depositAction === 'refund') return true;
  if (cf.depositAction === 'deduction') return false;
  const cat = (cf.category || '').trim().toLowerCase();
  if (cat.includes('khấu trừ') || cat.includes('đền bù')) return false;
  return cat.includes('cọc');
}

/**
 * Hợp nhất các khoản DOANH THU VẬN HÀNH thực tế (đã loại trừ tiền thu cọc để tách riêng Quỹ cọc):
 * 1) Toàn bộ phiếu Thu vận hành (`type === 'income'` && `!isDepositFundTransaction`)
 * 2) Các hóa đơn đã thanh toán hoặc thu một phần chưa có phiếu Thu liên kết (tránh cộng trùng)
 */
export function collectUnifiedIncomeRecords(
  cashflow: CashflowItem[],
  invoices: Invoice[]
): NormalizedIncomeRecord[] {
  const invoiceById = new Map<string, Invoice>();
  const invoiceByCode = new Map<string, Invoice>();
  invoices.forEach((inv) => {
    invoiceById.set(inv.id, inv);
    if (inv.invoiceCode) {
      invoiceByCode.set(inv.invoiceCode.trim().toUpperCase(), inv);
    }
  });

  const representedInvoiceAmount = new Map<string, number>();
  const records: NormalizedIncomeRecord[] = [];

  for (const cf of cashflow) {
    if (cf.type !== 'income') continue;
    if (isDepositFundTransaction(cf)) continue; // Tách Quỹ cọc khỏi Doanh thu vận hành

    const amount = Number(cf.amount) || 0;
    if (amount <= 0) continue;

    let linkedInvoice: Invoice | undefined;
    if (cf.refInvoiceId && invoiceById.has(cf.refInvoiceId)) {
      linkedInvoice = invoiceById.get(cf.refInvoiceId);
    } else {
      const codeMatch = /\b(HD\d+)\b/i.exec(cf.description || '');
      if (codeMatch) {
        const candidate = invoiceByCode.get(codeMatch[1].toUpperCase());
        if (candidate && (candidate.status === 'paid' || candidate.status === 'partial')) {
          linkedInvoice = candidate;
        }
      }
    }

    if (linkedInvoice) {
      representedInvoiceAmount.set(
        linkedInvoice.id,
        (representedInvoiceAmount.get(linkedInvoice.id) || 0) + amount
      );
    }

    const monthKey = getMonthYearFromDate(cf.date);
    records.push({
      monthKey,
      year: getYearFromMonthKey(monthKey),
      amount,
      category: cf.category || '',
      depositAction: cf.depositAction,
      linkedInvoice
    });
  }

  // Bổ sung phần thực thu từ hóa đơn chưa xuất hiện trong sổ Thu chi
  for (const inv of invoices) {
    const paid = getInvoicePaidAmount(inv);
    if (paid <= 0) continue;
    const alreadyCounted = representedInvoiceAmount.get(inv.id) || 0;
    const missing = Math.max(0, paid - alreadyCounted);
    if (missing <= 0) continue;

    const monthKey = inv.paidDate
      ? getMonthYearFromDate(inv.paidDate)
      : normalizeMonthYear(inv.month, inv.createdAt);

    records.push({
      monthKey,
      year: getYearFromMonthKey(monthKey),
      amount: missing,
      category: 'Tiền phòng',
      linkedInvoice: inv
    });
  }

  return records;
}

/**
 * Thống kê Quỹ tiền cọc đang giữ tách biệt khỏi Doanh thu & Lợi nhuận.
 */
export function computeHeldDepositMetrics(
  rooms: Room[],
  contracts: Contract[],
  cashflow: CashflowItem[]
): HeldDepositMetrics {
  const rentedRooms = rooms.filter((r) => r.status === 'rented');
  const heldDepositTotal = rentedRooms.reduce((sum, room) => {
    const activeContract = contracts.find((c) => c.roomId === room.id && c.status !== 'expired');
    const depositAmount = activeContract ? activeContract.deposit : room.deposit;
    return sum + Math.max(0, Number(depositAmount) || 0);
  }, 0);

  let totalCollectedAllTime = 0;
  let totalRefundedAllTime = 0;
  let totalDeductedAllTime = 0;

  for (const cf of cashflow) {
    const amt = Number(cf.amount) || 0;
    if (cf.depositAction === 'collect' || (cf.type === 'income' && isDepositFundTransaction(cf))) {
      totalCollectedAllTime += amt;
    } else if (cf.depositAction === 'refund' || (cf.type === 'expense' && isDepositFundTransaction(cf))) {
      totalRefundedAllTime += amt;
    } else if (cf.depositAction === 'deduction') {
      totalDeductedAllTime += amt;
    }
  }

  return {
    heldDepositTotal,
    heldRoomCount: rentedRooms.filter((r) => (r.deposit || 0) > 0).length,
    totalCollectedAllTime,
    totalRefundedAllTime,
    totalDeductedAllTime
  };
}

/**
 * Đối chiếu Điện / Nước tổng tòa nhà với tổng số đã chốt/thu từ các phòng trong kỳ MM/YYYY.
 */
export function computeBuildingUtilityReconciliation(
  month: string,
  invoices: Invoice[],
  buildingBills: BuildingUtilityBill[]
): BuildingUtilityReconciliation {
  const monthInvoices = invoices.filter((inv) => inv.month === month && !inv.isMeterPending);
  const roomsElectricUsage = Number(
    monthInvoices.reduce((s, inv) => s + (Number(inv.electricUsage) || 0), 0).toFixed(2)
  );
  const roomsElectricRevenue = monthInvoices.reduce(
    (s, inv) => s + (Number(inv.electricCost) || 0),
    0
  );
  const roomsWaterUsage = Number(
    monthInvoices.reduce((s, inv) => s + (Number(inv.waterUsage) || 0), 0).toFixed(2)
  );
  const roomsWaterRevenue = monthInvoices.reduce(
    (s, inv) => s + (Number(inv.waterCost) || 0),
    0
  );

  const bill = buildingBills.find((b) => b.month === month);

  if (!bill) {
    return {
      month,
      billedRoomCount: monthInvoices.length,
      roomsElectricUsage,
      roomsElectricRevenue,
      roomsWaterUsage,
      roomsWaterRevenue,
      bill: undefined,
      electricUsageDiff: null,
      waterUsageDiff: null,
      electricProfit: null,
      waterProfit: null,
      netUtilityProfit: null
    };
  }

  const electricUsageDiff = Number((bill.electricUsage - roomsElectricUsage).toFixed(2));
  const waterUsageDiff = Number((bill.waterUsage - roomsWaterUsage).toFixed(2));
  const electricProfit = roomsElectricRevenue - bill.electricCost;
  const waterProfit = roomsWaterRevenue - bill.waterCost;

  return {
    month,
    billedRoomCount: monthInvoices.length,
    roomsElectricUsage,
    roomsElectricRevenue,
    roomsWaterUsage,
    roomsWaterRevenue,
    bill,
    electricUsageDiff,
    waterUsageDiff,
    electricProfit,
    waterProfit,
    netUtilityProfit: electricProfit + waterProfit
  };
}

export function getAvailableReportYears(
  cashflow: CashflowItem[],
  invoices: Invoice[],
  now: Date = new Date()
): number[] {
  const years = new Set<number>([now.getFullYear()]);

  for (const cf of cashflow) {
    const mk = getMonthYearFromDate(cf.date);
    years.add(getYearFromMonthKey(mk));
  }
  for (const inv of invoices) {
    const mk = normalizeMonthYear(inv.month, inv.paidDate || inv.createdAt);
    years.add(getYearFromMonthKey(mk));
  }

  return Array.from(years).sort((a, b) => b - a);
}

/**
 * Xây dựng chuỗi doanh thu & chi phí vận hành 6 tháng gần nhất (đã tách Quỹ cọc).
 */
export function buildMonthlyRevenueSeries(
  cashflow: CashflowItem[],
  invoices: Invoice[],
  options?: {
    year?: number;
    monthsCount?: number;
    now?: Date;
  }
): MonthlyRevenuePoint[] {
  const now = options?.now || new Date();
  const currentYear = now.getFullYear();
  const targetYear = options?.year ?? currentYear;
  const count = options?.monthsCount ?? 6;
  const records = collectUnifiedIncomeRecords(cashflow, invoices);

  let endMonthKey: string;
  if (targetYear === currentYear) {
    endMonthKey = getCurrentMonthYear(now);
  } else {
    const yearMonthKeys = records
      .filter((r) => r.year === targetYear)
      .map((r) => r.monthKey)
      .sort((a, b) => parseMonthYearKey(b) - parseMonthYearKey(a));
    if (yearMonthKeys.length > 0) {
      const latestMonth = Number(yearMonthKeys[0].slice(0, 2));
      const clampedEnd = Math.max(count, latestMonth);
      endMonthKey = `${String(clampedEnd).padStart(2, '0')}/${targetYear}`;
    } else {
      endMonthKey = `12/${targetYear}`;
    }
  }

  const monthKeys: string[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    monthKeys.push(shiftMonthYear(endMonthKey, -offset));
  }

  const totalsByMonth = new Map<
    string,
    { revenue: number; expense: number; incomeCount: number; paidInvoiceCount: number }
  >();
  monthKeys.forEach((mk) =>
    totalsByMonth.set(mk, { revenue: 0, expense: 0, incomeCount: 0, paidInvoiceCount: 0 })
  );

  for (const rec of records) {
    const bucket = totalsByMonth.get(rec.monthKey);
    if (!bucket) continue;
    bucket.revenue += rec.amount;
    bucket.incomeCount += 1;
    if (rec.linkedInvoice) {
      bucket.paidInvoiceCount += 1;
    }
  }

  for (const cf of cashflow) {
    if (cf.type !== 'expense') continue;
    if (isDepositFundTransaction(cf)) continue; // Tách hoàn cọc khỏi chi phí vận hành
    const mk = getMonthYearFromDate(cf.date);
    const bucket = totalsByMonth.get(mk);
    if (!bucket) continue;
    bucket.expense += Number(cf.amount) || 0;
  }

  return monthKeys.map((monthKey) => {
    const bucket = totalsByMonth.get(monthKey) || {
      revenue: 0,
      expense: 0,
      incomeCount: 0,
      paidInvoiceCount: 0
    };
    return {
      monthKey,
      shortLabel: formatShortMonthLabel(monthKey),
      revenue: bucket.revenue,
      expense: bucket.expense,
      profit: bucket.revenue - bucket.expense,
      incomeCount: bucket.incomeCount,
      paidInvoiceCount: bucket.paidInvoiceCount
    };
  });
}

/**
 * Tính doanh thu vận hành tháng hiện tại, tháng liền trước và % tăng trưởng thực tế.
 */
export function computeCurrentMonthMetrics(
  cashflow: CashflowItem[],
  invoices: Invoice[],
  now: Date = new Date()
): {
  currentMonthKey: string;
  currentMonthRevenue: number;
  previousMonthRevenue: number;
  revenueGrowthPercent: number | null;
  recentFiveMonths: MonthlyRevenuePoint[];
} {
  const currentMonthKey = getCurrentMonthYear(now);
  const previousMonthKey = shiftMonthYear(currentMonthKey, -1);
  const recentSix = buildMonthlyRevenueSeries(cashflow, invoices, {
    year: now.getFullYear(),
    monthsCount: 6,
    now
  });

  const currentPoint = recentSix.find((p) => p.monthKey === currentMonthKey);
  const prevPoint = recentSix.find((p) => p.monthKey === previousMonthKey);

  const currentMonthRevenue = currentPoint?.revenue ?? 0;
  const previousMonthRevenue = prevPoint?.revenue ?? 0;

  let revenueGrowthPercent: number | null = null;
  if (previousMonthRevenue > 0) {
    revenueGrowthPercent = Math.round(
      ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
    );
  }

  return {
    currentMonthKey,
    currentMonthRevenue,
    previousMonthRevenue,
    revenueGrowthPercent,
    recentFiveMonths: recentSix.slice(-5)
  };
}

/**
 * Tính cơ cấu nguồn thu VẬN HÀNH thực tế theo tháng hoặc cả năm (không gồm cọc đang giữ).
 */
export function buildRevenueBreakdown(
  cashflow: CashflowItem[],
  invoices: Invoice[],
  filter: { scope: 'month'; monthKey: string } | { scope: 'year'; year: number }
): {
  totalAmount: number;
  items: RevenueBreakdownItem[];
} {
  const records = collectUnifiedIncomeRecords(cashflow, invoices).filter((rec) =>
    filter.scope === 'month' ? rec.monthKey === filter.monthKey : rec.year === filter.year
  );

  const sums = {
    room: 0,
    electric: 0,
    water: 0,
    services: 0,
    compensation: 0,
    other: 0
  };

  for (const rec of records) {
    if (rec.linkedInvoice) {
      const inv = rec.linkedInvoice;
      const roomPart = Math.max(0, Number(inv.roomPrice) || 0);
      const electricPart = Math.max(0, Number(inv.electricCost) || 0);
      const waterPart = Math.max(0, Number(inv.waterCost) || 0);
      const servicePart = Math.max(0, Number(inv.serviceCost) || 0);
      const adjPositive = Math.max(0, Number(inv.adjustmentTotal) || 0);
      const invoicePartsSum = roomPart + electricPart + waterPart + servicePart + adjPositive;

      if (invoicePartsSum > 0) {
        const scale = rec.amount / invoicePartsSum;
        sums.room += Math.round(roomPart * scale);
        sums.electric += Math.round(electricPart * scale);
        sums.water += Math.round(waterPart * scale);
        sums.services += Math.round(servicePart * scale);
        if (adjPositive > 0) {
          sums.other += Math.round(adjPositive * scale);
        }
      } else {
        sums.room += rec.amount;
      }
      continue;
    }

    const cat = rec.category.trim().toLowerCase();
    if (rec.depositAction === 'deduction' || cat.includes('khấu trừ') || cat.includes('đền bù')) {
      sums.compensation += rec.amount;
    } else if (cat.includes('tiền phòng') || cat.includes('thuê phòng')) {
      sums.room += rec.amount;
    } else if (cat.includes('điện')) {
      sums.electric += rec.amount;
    } else if (cat.includes('nước')) {
      sums.water += rec.amount;
    } else if (
      cat.includes('dịch vụ') ||
      cat.includes('wifi') ||
      cat.includes('rác') ||
      cat.includes('xe') ||
      cat.includes('internet')
    ) {
      sums.services += rec.amount;
    } else {
      sums.other += rec.amount;
    }
  }

  const totalAmount =
    sums.room + sums.electric + sums.water + sums.services + sums.compensation + sums.other;

  const definitions: Array<{
    key: RevenueBreakdownItem['key'];
    label: string;
    color: string;
  }> = [
    { key: 'room', label: 'Tiền thuê phòng', color: 'bg-blue-600' },
    { key: 'electric', label: 'Tiền điện sinh hoạt', color: 'bg-amber-500' },
    { key: 'water', label: 'Tiền nước sinh hoạt', color: 'bg-cyan-500' },
    { key: 'services', label: 'Dịch vụ (Wifi, Rác, Xe)', color: 'bg-emerald-500' },
    { key: 'compensation', label: 'Khấu trừ đền bù', color: 'bg-violet-500' },
    { key: 'other', label: 'Phụ thu & khoản thu khác', color: 'bg-slate-400' }
  ];

  const items: RevenueBreakdownItem[] = definitions
    .map((def) => {
      const amount = sums[def.key];
      const percent = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0;
      return {
        ...def,
        amount,
        percent
      };
    })
    .filter((item) => item.amount > 0);

  return { totalAmount, items };
}

export function getAverageRoomPrice(rooms: Room[]): number {
  if (rooms.length === 0) return 0;
  return Math.round(rooms.reduce((sum, r) => sum + r.price, 0) / rooms.length);
}

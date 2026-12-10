import { Contract, Invoice, Room } from '../types';
import { normalizeRoomText, sanitizeRoomCode } from './roomValidation';

export type ContractSeverity = 'normal' | 'expiring' | 'today' | 'overdue' | 'ended';

export interface ContractRemainingInfo {
  contract: Contract;
  daysRemaining: number;
  severity: ContractSeverity;
  label: string;
  formattedEndDate: string;
  formattedStartDate: string;
  badgeClassName: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Tạo chuỗi YYYY-MM-DD lệch `offsetDays` so với hôm nay (dùng cho dữ liệu mẫu thực tế).
 */
export function getRelativeIsoDate(offsetDays: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Lấy tháng/năm hiện tại theo định dạng MM/YYYY.
 */
export function getCurrentMonthYear(now: Date = new Date()): string {
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${m}/${y}`;
}

/**
 * Dịch chuyển chuỗi MM/YYYY tiến hoặc lùi `deltaMonths` tháng.
 */
export function shiftMonthYear(monthYear: string, deltaMonths: number): string {
  const match = /^(\d{1,2})\/(\d{4})$/.exec(monthYear.trim());
  const base = match
    ? new Date(Number(match[2]), Number(match[1]) - 1 + deltaMonths, 1)
    : new Date(new Date().getFullYear(), new Date().getMonth() + deltaMonths, 1);
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const y = base.getFullYear();
  return `${m}/${y}`;
}

/**
 * Trả về hạn thanh toán mặc định (DD/MM/YYYY) cho kỳ MM/YYYY (mặc định ngày 28).
 */
export function getDefaultDueDateForMonth(monthYear: string, dueDay: number = 28): string {
  const match = /^(\d{1,2})\/(\d{4})$/.exec(monthYear.trim());
  if (!match) return `28/${getCurrentMonthYear()}`;
  const m = Number(match[1]);
  const y = Number(match[2]);
  const lastDay = new Date(y, m, 0).getDate();
  const safeDay = Math.max(1, Math.min(dueDay, lastDay));
  return `${String(safeDay).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

/**
 * Quy đổi MM/YYYY thành số nguyên để sắp xếp theo thứ tự thời gian.
 */
export function parseMonthYearKey(monthYear: string): number {
  const match = /^(\d{1,2})\/(\d{4})$/.exec((monthYear || '').trim());
  if (!match) return 0;
  return Number(match[2]) * 12 + Number(match[1]);
}

/**
 * So sánh 2 kỳ MM/YYYY theo thứ tự mới nhất trước.
 */
export function compareMonthYearDesc(a: string, b: string): number {
  return parseMonthYearKey(b) - parseMonthYearKey(a);
}

/**
 * Trả về ngày hôm nay định dạng DD/MM/YYYY.
 */
export function getTodayVN(now: Date = new Date()): string {
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
}

/**
 * Trả về ngày hôm nay định dạng YYYY-MM-DD.
 */
export function getTodayIso(now: Date = new Date()): string {
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${y}-${m}-${d}`;
}

/**
 * Trả về ngày giờ hiện tại định dạng DD/MM/YYYY HH:mm (dùng lưu mốc điều chỉnh giá / chốt hóa đơn).
 */
export function getNowDateTimeVN(now: Date = new Date()): string {
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${d}/${m}/${y} ${hh}:${mm}`;
}

/**
 * Tạo chuỗi ngày YYYY-MM-DD nằm chắc chắn trong kỳ MM/YYYY (tự kẹp ngày hợp lệ trong tháng).
 */
export function getIsoDateForMonth(monthYear: string, day: number): string {
  const match = /^(\d{1,2})\/(\d{4})$/.exec((monthYear || '').trim());
  if (!match) return getTodayIso();
  const m = Number(match[1]);
  const y = Number(match[2]);
  const lastDay = new Date(y, m, 0).getDate();
  const safeDay = Math.max(1, Math.min(day, lastDay));
  return `${y}-${String(m).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Trích xuất kỳ MM/YYYY từ chuỗi ngày YYYY-MM-DD hoặc DD/MM/YYYY.
 */
export function getMonthYearFromDate(dateStr?: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return getCurrentMonthYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const y = parsed.getFullYear();
  return `${m}/${y}`;
}

/**
 * Chuyển chuỗi YYYY-MM-DD hoặc DD/MM/YYYY sang Date ở 00:00 giờ địa phương.
 */
export function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();

  // YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    return new Date(year, month - 1, day);
  }

  // DD/MM/YYYY
  const vnMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (vnMatch) {
    const day = Number(vnMatch[1]);
    const month = Number(vnMatch[2]);
    const year = Number(vnMatch[3]);
    return new Date(year, month - 1, day);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/**
 * Định dạng YYYY-MM-DD thành DD/MM/YYYY để hiển thị thân thiện tiếng Việt.
 */
export function formatDateVN(dateStr?: string): string {
  const d = parseLocalDate(dateStr);
  if (!d) return dateStr || '—';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Tính số ngày lịch còn lại từ hôm nay tới `endDateStr`.
 * Dương: còn hạn, 0: hết hạn hôm nay, Âm: quá hạn.
 */
export function getDaysRemaining(endDateStr: string, now: Date = new Date()): number {
  const endDate = parseLocalDate(endDateStr);
  if (!endDate) return 0;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((endDate.getTime() - today.getTime()) / MS_PER_DAY);
}

/**
 * Trả về thông tin hiển thị thời hạn còn lại của một hợp đồng.
 */
export function getContractRemainingInfo(
  contract: Contract,
  now: Date = new Date()
): ContractRemainingInfo {
  const daysRemaining = getDaysRemaining(contract.endDate, now);
  const formattedEndDate = formatDateVN(contract.endDate);
  const formattedStartDate = formatDateVN(contract.startDate);

  if (contract.status === 'expired') {
    return {
      contract,
      daysRemaining,
      severity: 'ended',
      label: 'Đã kết thúc',
      formattedEndDate,
      formattedStartDate,
      badgeClassName: 'bg-slate-100 text-slate-600 border border-slate-200'
    };
  }

  if (daysRemaining < 0) {
    return {
      contract,
      daysRemaining,
      severity: 'overdue',
      label: `Quá hạn ${Math.abs(daysRemaining)} ngày`,
      formattedEndDate,
      formattedStartDate,
      badgeClassName: 'bg-rose-50 text-rose-700 border border-rose-200/80'
    };
  }

  if (daysRemaining === 0) {
    return {
      contract,
      daysRemaining: 0,
      severity: 'today',
      label: 'Hết hạn hôm nay',
      formattedEndDate,
      formattedStartDate,
      badgeClassName: 'bg-orange-50 text-orange-700 border border-orange-200/80'
    };
  }

  if (daysRemaining <= 30) {
    return {
      contract,
      daysRemaining,
      severity: 'expiring',
      label: `Còn ${daysRemaining} ngày`,
      formattedEndDate,
      formattedStartDate,
      badgeClassName: 'bg-amber-50 text-amber-700 border border-amber-200/80'
    };
  }

  return {
    contract,
    daysRemaining,
    severity: 'normal',
    label: `Còn ${daysRemaining} ngày`,
    formattedEndDate,
    formattedStartDate,
    badgeClassName: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
  };
}

/**
 * Tìm hợp đồng đang hiệu lực (chưa kết thúc) mới nhất của một phòng.
 */
export function findActiveContractForRoom(
  contracts: Contract[],
  room: Pick<Room, 'id' | 'code'>
): Contract | undefined {
  const cleanCode = sanitizeRoomCode(room.code);
  const matching = contracts.filter(
    (c) =>
      c.status !== 'expired' &&
      (c.roomId === room.id || sanitizeRoomCode(c.roomCode) === cleanCode)
  );

  if (matching.length === 0) return undefined;

  return matching.sort((a, b) => {
    const dateA = parseLocalDate(a.endDate)?.getTime() || 0;
    const dateB = parseLocalDate(b.endDate)?.getTime() || 0;
    return dateB - dateA;
  })[0];
}

/**
 * Tìm tất cả hóa đơn chưa thanh toán (unpaid / overdue) gắn với một phòng.
 */
export function findUnpaidInvoicesForRoom(
  invoices: Invoice[],
  room: Pick<Room, 'id' | 'code' | 'name'>
): Invoice[] {
  const cleanCode = sanitizeRoomCode(room.code);
  const normName = normalizeRoomText(room.name);

  return invoices.filter((inv) => {
    if (inv.status === 'paid') return false;
    if (inv.roomId === room.id) return true;
    if (sanitizeRoomCode(inv.roomCode) === cleanCode) return true;
    if (normalizeRoomText(inv.roomCode) === normName) return true;
    return false;
  });
}

/**
 * Số ngày thực tế trong một kỳ MM/YYYY (28, 29, 30 hoặc 31).
 */
export function getDaysInMonthYear(monthYear: string): number {
  const match = /^(\d{1,2})\/(\d{4})$/.exec((monthYear || '').trim());
  if (!match) return 30;
  return new Date(Number(match[2]), Number(match[1]), 0).getDate();
}

/**
 * Số tiền đã thanh toán của một hóa đơn (tương thích ngược với hóa đơn cũ không có trường paidAmount).
 */
export function getInvoicePaidAmount(invoice: Pick<Invoice, 'total' | 'status' | 'paidAmount' | 'payments'>): number {
  if (invoice.status === 'paid') {
    return typeof invoice.paidAmount === 'number' ? Math.max(invoice.paidAmount, invoice.total) : invoice.total;
  }
  if (typeof invoice.paidAmount === 'number' && invoice.paidAmount >= 0) {
    return Math.min(invoice.paidAmount, invoice.total);
  }
  if (Array.isArray(invoice.payments) && invoice.payments.length > 0) {
    const sum = invoice.payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    return Math.min(sum, invoice.total);
  }
  return 0;
}

/**
 * Số tiền còn lại phải thu của hóa đơn.
 */
export function getInvoiceRemainingAmount(invoice: Pick<Invoice, 'total' | 'status' | 'paidAmount' | 'payments'>): number {
  if (invoice.status === 'paid') return 0;
  return Math.max(0, (Number(invoice.total) || 0) - getInvoicePaidAmount(invoice));
}

/**
 * Kiểm tra hóa đơn có đang quá hạn thanh toán thực tế theo lịch hôm nay hay không.
 */
export function isInvoiceOverdue(invoice: Pick<Invoice, 'status' | 'dueDate' | 'total' | 'paidAmount' | 'payments' | 'isMeterPending'>, now: Date = new Date()): boolean {
  if (invoice.status === 'paid') return false;
  if (invoice.isMeterPending) return false;
  if (getInvoiceRemainingAmount(invoice) <= 0) return false;
  if (invoice.status === 'overdue') return true;
  const due = parseLocalDate(invoice.dueDate);
  if (!due) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return today.getTime() > due.getTime();
}

/**
 * Trạng thái hiển thị thực tế của hóa đơn (tự động nhận diện quá hạn và thu một phần).
 */
export function getEffectiveInvoiceStatus(
  invoice: Pick<Invoice, 'status' | 'dueDate' | 'total' | 'paidAmount' | 'payments' | 'isMeterPending'>,
  now: Date = new Date()
): 'paid' | 'partial' | 'overdue' | 'unpaid' {
  if (invoice.status === 'paid') return 'paid';
  if (isInvoiceOverdue(invoice, now)) return 'overdue';
  if (invoice.status === 'partial' || getInvoicePaidAmount(invoice) > 0) return 'partial';
  return 'unpaid';
}

/**
 * Tự động truy xuất chỉ số Điện / Nước CŨ cho phòng ở kỳ `targetMonth`:
 * 1) Ưu tiên `Số mới` của kỳ gần nhất TRƯỚC `targetMonth` trong bảng UtilityReading hoặc Invoice đã chốt
 * 2) Nếu là tháng đầu tiên chưa có kỳ trước -> lấy chỉ số bàn giao (`initialElectricReading` / `initialWaterReading`) trên Phòng hoặc Hợp đồng
 * 3) Mặc định 0 nếu chưa khai báo.
 */
export function getPreviousMeterReadings(
  room: Pick<Room, 'id' | 'code' | 'initialElectricReading' | 'initialWaterReading'>,
  targetMonth: string,
  utilities: Array<Pick<import('../types').UtilityReading, 'roomId' | 'roomCode' | 'month' | 'newElectric' | 'newWater'>>,
  invoices: Array<Pick<Invoice, 'roomId' | 'roomCode' | 'month' | 'newElectric' | 'newWater' | 'isMeterPending'>>,
  contract?: Pick<Contract, 'initialElectricReading' | 'initialWaterReading'>
): {
  oldElectric: number;
  oldWater: number;
  sourceLabel: string;
} {
  const targetKey = parseMonthYearKey(targetMonth);
  const cleanCode = sanitizeRoomCode(room.code);

  type Candidate = { monthKey: number; month: string; electric?: number; water?: number };
  const candidates: Candidate[] = [];

  for (const u of utilities) {
    const matchRoom = u.roomId === room.id || sanitizeRoomCode(u.roomCode) === cleanCode;
    if (!matchRoom) continue;
    const mk = parseMonthYearKey(u.month);
    if (mk > 0 && mk < targetKey) {
      candidates.push({
        monthKey: mk,
        month: u.month,
        electric: typeof u.newElectric === 'number' ? u.newElectric : undefined,
        water: typeof u.newWater === 'number' ? u.newWater : undefined
      });
    }
  }

  for (const inv of invoices) {
    if (inv.isMeterPending) continue;
    const matchRoom = inv.roomId === room.id || sanitizeRoomCode(inv.roomCode) === cleanCode;
    if (!matchRoom) continue;
    const mk = parseMonthYearKey(inv.month);
    if (mk > 0 && mk < targetKey && (typeof inv.newElectric === 'number' || typeof inv.newWater === 'number')) {
      candidates.push({
        monthKey: mk,
        month: inv.month,
        electric: typeof inv.newElectric === 'number' ? inv.newElectric : undefined,
        water: typeof inv.newWater === 'number' ? inv.newWater : undefined
      });
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.monthKey - a.monthKey);
    const latest = candidates[0];
    return {
      oldElectric: latest.electric ?? room.initialElectricReading ?? contract?.initialElectricReading ?? 0,
      oldWater: latest.water ?? room.initialWaterReading ?? contract?.initialWaterReading ?? 0,
      sourceLabel: `Tự lấy từ kỳ ${latest.month}`
    };
  }

  const initE = room.initialElectricReading ?? contract?.initialElectricReading;
  const initW = room.initialWaterReading ?? contract?.initialWaterReading;
  if (typeof initE === 'number' || typeof initW === 'number') {
    return {
      oldElectric: initE ?? 0,
      oldWater: initW ?? 0,
      sourceLabel: 'Chỉ số bàn giao phòng'
    };
  }

  return {
    oldElectric: 0,
    oldWater: 0,
    sourceLabel: 'Chưa có kỳ trước'
  };
}

/**
 * Gợi ý số ngày ở thực tế (pro-rata) nếu ngày bắt đầu hợp đồng rơi vào giữa kỳ `targetMonth`.
 */
export function suggestProRataDays(
  startDateStr: string | undefined,
  targetMonth: string
): { isPartialMonth: boolean; days: number; totalDays: number } {
  const totalDays = getDaysInMonthYear(targetMonth);
  const startDate = parseLocalDate(startDateStr);
  const match = /^(\d{1,2})\/(\d{4})$/.exec((targetMonth || '').trim());
  if (!startDate || !match) {
    return { isPartialMonth: false, days: totalDays, totalDays };
  }
  const m = Number(match[1]);
  const y = Number(match[2]);
  if (startDate.getFullYear() === y && startDate.getMonth() + 1 === m && startDate.getDate() > 1) {
    const days = Math.max(1, totalDays - startDate.getDate() + 1);
    return { isPartialMonth: true, days, totalDays };
  }
  return { isPartialMonth: false, days: totalDays, totalDays };
}


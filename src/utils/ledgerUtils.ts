import { CashflowItem, Tenant } from '../types';
import { formatDateVN, parseLocalDate } from './contractUtils';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_REAL_EPOCH_MS = 1_000_000_000_000;

export const TENANT_ARCHIVE_RETENTION_DAYS = 365;

/**
 * Trích xuất mốc thời gian tạo/ghi nhận của giao dịch Thu chi để sắp xếp chuẩn xác
 * ngay cả khi nhiều phiếu phát sinh trong cùng một ngày với các tiền tố mã khác nhau
 * (cf_..., cf_dep_..., cf_ref_..., cf_ded_..., cf_mt_..., cf_bill_...).
 */
export function getCashflowOrderTimestamp(
  item: Pick<CashflowItem, 'id' | 'createdAt'>
): number {
  if (typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) && item.createdAt > 0) {
    return item.createdAt;
  }
  const epochMatch = /(\d{13})/.exec(item.id || '');
  if (epochMatch) {
    return Number(epochMatch[1]);
  }
  const trailingDigits = /(\d+)$/.exec(item.id || '');
  if (trailingDigits) {
    return Number(trailingDigits[1]);
  }
  return 0;
}

/**
 * Định dạng mốc giờ:phút (HH:mm) nếu giao dịch có timestamp epoch thực tế.
 */
export function formatCashflowTimeHM(
  item: Pick<CashflowItem, 'id' | 'createdAt'>
): string | null {
  const ts = getCashflowOrderTimestamp(item);
  if (ts < MIN_REAL_EPOCH_MS) return null;
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * So sánh 2 giao dịch Thu chi theo thứ tự mới nhất trước:
 * 1) Ngày ghi nhận (date) giảm dần
 * 2) Thời điểm cập nhật/tạo thực tế (createdAt hoặc epoch trong id) giảm dần
 * 3) Mã giao dịch giảm dần để đảm bảo ổn định tuyệt đối
 */
export function sortCashflowDesc(a: CashflowItem, b: CashflowItem): number {
  const dateA = parseLocalDate(a.date)?.getTime() || 0;
  const dateB = parseLocalDate(b.date)?.getTime() || 0;
  if (dateB !== dateA) return dateB - dateA;

  const tsA = getCashflowOrderTimestamp(a);
  const tsB = getCashflowOrderTimestamp(b);
  if (tsB !== tsA) return tsB - tsA;

  return (b.id || '').localeCompare(a.id || '');
}

export interface TenantArchiveRetentionInfo {
  endDateIso: string | null;
  formattedEndDate: string;
  elapsedDays: number;
  daysRemaining: number;
  isExpired: boolean;
  isExpiringSoon: boolean;
}

/**
 * Tính toán thời hạn lưu trữ tối đa 1 năm (365 ngày) kể từ ngày trả phòng của khách cũ.
 */
export function getTenantArchiveRetentionInfo(
  tenant: Pick<Tenant, 'endDate'>,
  now: Date = new Date()
): TenantArchiveRetentionInfo {
  const parsedEnd = parseLocalDate(tenant.endDate);
  if (!parsedEnd) {
    return {
      endDateIso: null,
      formattedEndDate: 'Chưa ghi nhận',
      elapsedDays: 0,
      daysRemaining: TENANT_ARCHIVE_RETENTION_DAYS,
      isExpired: false,
      isExpiringSoon: false
    };
  }

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endStart = parsedEnd.getTime();
  const elapsedDays = Math.max(0, Math.floor((todayStart - endStart) / MS_PER_DAY));
  const daysRemaining = Math.max(0, TENANT_ARCHIVE_RETENTION_DAYS - elapsedDays);
  const isExpired = elapsedDays >= TENANT_ARCHIVE_RETENTION_DAYS;

  return {
    endDateIso: tenant.endDate || null,
    formattedEndDate: formatDateVN(tenant.endDate),
    elapsedDays,
    daysRemaining,
    isExpired,
    isExpiringSoon: !isExpired && daysRemaining <= 30
  };
}

/**
 * Sắp xếp danh sách khách đã trả phòng theo ngày trả phòng mới nhất trước.
 */
export function sortArchivedTenantsDesc(a: Tenant, b: Tenant): number {
  const endA = parseLocalDate(a.endDate)?.getTime() || 0;
  const endB = parseLocalDate(b.endDate)?.getTime() || 0;
  if (endB !== endA) return endB - endA;

  const startA = parseLocalDate(a.startDate)?.getTime() || 0;
  const startB = parseLocalDate(b.startDate)?.getTime() || 0;
  if (startB !== startA) return startB - startA;

  return a.name.localeCompare(b.name, 'vi');
}

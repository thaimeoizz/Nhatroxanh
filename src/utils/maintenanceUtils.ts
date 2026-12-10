import { MaintenanceTicket } from '../types';

export function needsMaintenanceFinanceSync(ticket: MaintenanceTicket): boolean {
  return ticket.cost > 0 && ticket.payer === 'landlord' && !ticket.syncedToFinance;
}

export function needsMaintenanceInvoiceSync(ticket: MaintenanceTicket): boolean {
  return (
    ticket.cost > 0 &&
    ticket.payer === 'tenant' &&
    !ticket.syncedToInvoiceId &&
    ticket.roomId !== 'common'
  );
}

/**
 * Một phiếu bảo trì được chuyển vào Lịch sử hoàn tất khi:
 * - Đã hoàn tất xử lý (`status === 'completed'`), VÀ
 * - Không còn thao tác tài chính chờ đồng bộ (0đ, hoặc đã ghi Sổ Chi, hoặc đã cộng Hóa đơn).
 */
export function isMaintenanceTicketArchived(ticket: MaintenanceTicket): boolean {
  if (ticket.status !== 'completed') return false;
  return !needsMaintenanceFinanceSync(ticket) && !needsMaintenanceInvoiceSync(ticket);
}

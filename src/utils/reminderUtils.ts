import {
  BuildingSettings,
  Contract,
  Invoice,
  Room,
  SmartReminder
} from '../types';
import {
  formatDateVN,
  getContractRemainingInfo,
  getCurrentMonthYear,
  getDaysRemaining,
  getInvoiceRemainingAmount,
  isInvoiceOverdue
} from './contractUtils';

const DUE_SOON_WINDOW_DAYS = 5;

function formatRoomSummary(codes: string[], maxDisplay = 3): string {
  const unique = Array.from(new Set(codes.filter(Boolean)));
  if (unique.length === 0) return '';
  const head = unique.slice(0, maxDisplay).join(', ');
  return unique.length > maxDisplay ? `${head} và ${unique.length - maxDisplay} phòng khác` : head;
}

/**
 * Tạo danh sách Nhắc nhở cần xử lý theo thời gian thực gồm đúng 3 nhóm cốt lõi:
 * 1) Hóa đơn quá hạn thanh toán, đến hạn hôm nay & sắp đến hạn (trong 5 ngày tới)
 * 2) Nhắc chốt chỉ số điện nước hàng tháng (hóa đơn chờ chốt số & phòng chưa lập kỳ hiện tại)
 * 3) Hợp đồng sắp hết hạn (<= 30 ngày), hết hạn hôm nay hoặc đã quá hạn
 */
export function computeSmartReminders(params: {
  rooms: Room[];
  invoices: Invoice[];
  contracts: Contract[];
  settings: BuildingSettings;
  now?: Date;
}): SmartReminder[] {
  const { rooms, invoices, contracts, settings } = params;
  const now = params.now || new Date();
  const reminders: SmartReminder[] = [];

  // 1A. Hóa đơn quá hạn thanh toán
  const overdueInvoices = invoices.filter((inv) => isInvoiceOverdue(inv, now));
  if (overdueInvoices.length > 0) {
    const totalOverdue = overdueInvoices.reduce(
      (sum, inv) => sum + getInvoiceRemainingAmount(inv),
      0
    );
    const roomSummary = formatRoomSummary(overdueInvoices.map((i) => i.roomCode));
    reminders.push({
      id: 'rem_overdue_invoices',
      group: 'invoice',
      category: 'invoice_overdue',
      categoryLabel: 'Quá hạn thanh toán',
      severity: 'critical',
      title: `${overdueInvoices.length} hóa đơn quá hạn thanh toán`,
      message: `${roomSummary} — Còn nợ ${totalOverdue.toLocaleString('vi-VN')}đ`,
      meta: `${totalOverdue.toLocaleString('vi-VN')}đ`,
      targetTab: 'invoices'
    });
  }

  // 1B. Hóa đơn đến hạn hôm nay & sắp đến hạn trong 5 ngày tới
  const openClosedInvoices = invoices.filter(
    (inv) =>
      inv.status !== 'paid' &&
      !inv.isMeterPending &&
      !isInvoiceOverdue(inv, now) &&
      getInvoiceRemainingAmount(inv) > 0
  );

  const dueTodayInvoices: Invoice[] = [];
  const dueSoonInvoices: Array<{ inv: Invoice; daysLeft: number }> = [];

  for (const inv of openClosedInvoices) {
    if (!inv.dueDate) continue;
    const daysLeft = getDaysRemaining(inv.dueDate, now);
    if (daysLeft === 0) {
      dueTodayInvoices.push(inv);
    } else if (daysLeft > 0 && daysLeft <= DUE_SOON_WINDOW_DAYS) {
      dueSoonInvoices.push({ inv, daysLeft });
    }
  }

  if (dueTodayInvoices.length > 0) {
    const totalDueToday = dueTodayInvoices.reduce(
      (sum, inv) => sum + getInvoiceRemainingAmount(inv),
      0
    );
    const roomSummary = formatRoomSummary(dueTodayInvoices.map((i) => i.roomCode));
    reminders.push({
      id: 'rem_due_today_invoices',
      group: 'invoice',
      category: 'invoice_due_soon',
      categoryLabel: 'Đến hạn hôm nay',
      severity: 'critical',
      title: `${dueTodayInvoices.length} hóa đơn đến hạn đóng hôm nay`,
      message: `${roomSummary} — Cần thu ${totalDueToday.toLocaleString('vi-VN')}đ`,
      meta: `${totalDueToday.toLocaleString('vi-VN')}đ`,
      targetTab: 'invoices'
    });
  }

  if (dueSoonInvoices.length > 0) {
    dueSoonInvoices.sort((a, b) => a.daysLeft - b.daysLeft);
    const totalDueSoon = dueSoonInvoices.reduce(
      (sum, item) => sum + getInvoiceRemainingAmount(item.inv),
      0
    );
    const minDays = dueSoonInvoices[0].daysLeft;
    const earliestDueDate = formatDateVN(dueSoonInvoices[0].inv.dueDate);
    const roomSummary = formatRoomSummary(dueSoonInvoices.map((item) => item.inv.roomCode));
    reminders.push({
      id: 'rem_due_soon_invoices',
      group: 'invoice',
      category: 'invoice_due_soon',
      categoryLabel: `Sắp đến hạn (${minDays} ngày)`,
      severity: 'warning',
      title: `${dueSoonInvoices.length} hóa đơn sắp đến hạn đóng tiền`,
      message: `${roomSummary} — Còn thu ${totalDueSoon.toLocaleString('vi-VN')}đ (hạn sớm nhất ${earliestDueDate})`,
      meta: `${totalDueSoon.toLocaleString('vi-VN')}đ`,
      targetTab: 'invoices'
    });
  }

  // 2. Nhắc chốt chỉ số điện nước hàng tháng
  const currentMonth = getCurrentMonthYear(now);
  const rentedRooms = rooms.filter((r) => r.status === 'rented');
  const pendingMeterInvoices = invoices.filter(
    (inv) => inv.status !== 'paid' && inv.isMeterPending === true
  );
  const billedRoomIdsCurrentMonth = new Set(
    invoices
      .filter((inv) => inv.month === currentMonth && !inv.isMeterPending)
      .map((inv) => inv.roomId)
  );
  const unbilledRentedRooms = rentedRooms.filter((r) => !billedRoomIdsCurrentMonth.has(r.id));
  const closeDay = settings.billingCloseDay || 25;
  const todayDate = now.getDate();

  if (pendingMeterInvoices.length > 0) {
    const roomSummary = formatRoomSummary(pendingMeterInvoices.map((i) => i.roomCode));
    reminders.push({
      id: `rem_utility_pending_meters_${currentMonth}`,
      group: 'utility',
      category: 'utility_pending',
      categoryLabel: 'Chờ chốt điện nước',
      severity: todayDate >= closeDay ? 'warning' : 'info',
      title: `${pendingMeterInvoices.length} phòng đang chờ chốt chỉ số điện nước`,
      message: `${roomSummary} — Nhập số điện nước để hoàn tất hóa đơn gửi khách.`,
      meta: `Kỳ ${currentMonth}`,
      targetTab: 'invoices'
    });
  }

  const pendingInvoiceRoomIds = new Set(pendingMeterInvoices.map((i) => i.roomId));
  const uncreatedRooms = unbilledRentedRooms.filter((r) => !pendingInvoiceRoomIds.has(r.id));
  if (uncreatedRooms.length > 0 && todayDate >= Math.max(1, closeDay - 3)) {
    const roomSummary = formatRoomSummary(uncreatedRooms.map((r) => r.code));
    reminders.push({
      id: `rem_utility_cycle_${currentMonth}`,
      group: 'utility',
      category: 'utility_pending',
      categoryLabel: `Lịch chốt ngày ${closeDay}`,
      severity: todayDate >= closeDay ? 'warning' : 'info',
      title: `Còn ${uncreatedRooms.length} phòng chưa chốt điện nước T${currentMonth}`,
      message: `${roomSummary} — Ngày chốt sổ định kỳ là ngày ${closeDay} hàng tháng.`,
      meta: `Kỳ ${currentMonth}`,
      targetTab: 'invoices'
    });
  }

  // 3. Hợp đồng quá hạn / hết hạn hôm nay / sắp hết hạn <= 30 ngày
  const activeContracts = contracts.filter((c) => c.status !== 'expired');
  const contractAlerts = activeContracts
    .map((c) => getContractRemainingInfo(c, now))
    .filter(
      (info) =>
        info.severity === 'overdue' ||
        info.severity === 'today' ||
        info.severity === 'expiring'
    )
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  for (const info of contractAlerts.slice(0, 6)) {
    const isUrgent =
      info.severity === 'overdue' || info.severity === 'today' || info.daysRemaining <= 7;
    reminders.push({
      id: `rem_contract_${info.contract.id}`,
      group: 'contract',
      category: 'contract_expiring',
      categoryLabel:
        info.severity === 'overdue'
          ? 'Hợp đồng quá hạn'
          : info.severity === 'today'
          ? 'Hết hạn hôm nay'
          : 'Hợp đồng sắp hết hạn',
      severity: isUrgent ? 'critical' : 'warning',
      title:
        info.severity === 'overdue'
          ? `Hợp đồng ${info.contract.roomCode} đã quá hạn`
          : info.severity === 'today'
          ? `Hợp đồng ${info.contract.roomCode} hết hạn hôm nay`
          : `Hợp đồng ${info.contract.roomCode} sắp hết hạn`,
      message: `${info.contract.tenantName} · ${info.label} (kết thúc ${info.formattedEndDate})`,
      meta: info.formattedEndDate,
      targetTab: 'contracts'
    });
  }

  return reminders;
}

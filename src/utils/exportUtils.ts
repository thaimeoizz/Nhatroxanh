import {
  BuildingSettings,
  CashflowItem,
  Invoice,
  Tenant
} from '../types';
import { formatDateVN } from './contractUtils';
import { formatTenantVehicle } from './vehicleUtils';
import { buildVietQrUrl } from './vietqrBanks';

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(','))
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportInvoicesToCsv(invoices: Invoice[], periodLabel: string): void {
  const headers = [
    'Mã HĐ',
    'Kỳ tháng',
    'Phòng',
    'Người thuê',
    'Tiền phòng (VNĐ)',
    'Điện (kWh)',
    'Tiền điện (VNĐ)',
    'Nước',
    'Tiền nước (VNĐ)',
    'Wifi (VNĐ)',
    'Gửi xe (VNĐ)',
    'Rác (VNĐ)',
    'Phụ thu/Giảm trừ (VNĐ)',
    'Tổng cộng (VNĐ)',
    'Đã thu (VNĐ)',
    'Còn nợ (VNĐ)',
    'Hạn thu',
    'Trạng thái',
    'Ngày thanh toán'
  ];

  const statusMap: Record<string, string> = {
    paid: 'Đã thanh toán',
    partial: 'Thu 1 phần',
    unpaid: 'Chưa thu',
    overdue: 'Quá hạn'
  };

  const rows = invoices.map((inv) => {
    const paid = inv.status === 'paid' ? inv.total : inv.paidAmount || 0;
    const remaining = Math.max(0, inv.total - paid);
    return [
      inv.invoiceCode,
      inv.month,
      inv.roomCode,
      inv.tenantName,
      inv.roomPrice,
      inv.electricUsage,
      inv.electricCost,
      inv.waterBillingMode === 'per_person'
        ? `${inv.occupantCount || 1} người`
        : inv.waterBillingMode === 'per_room'
        ? 'Khoán phòng'
        : `${inv.waterUsage} m3`,
      inv.waterCost,
      inv.wifiCost ?? 0,
      inv.parkingCost ?? 0,
      inv.trashCost ?? 0,
      inv.adjustmentTotal ?? 0,
      inv.total,
      paid,
      remaining,
      inv.dueDate,
      inv.isMeterPending && inv.status !== 'paid'
        ? 'Chờ điện nước'
        : statusMap[inv.status] || inv.status,
      inv.paidDate || ''
    ];
  });

  const safePeriod = periodLabel.replace(/[^\w\-]+/g, '_');
  downloadCsvFile(`Hoa_don_${safePeriod}.csv`, headers, rows);
}

export function exportCashflowToCsv(items: CashflowItem[], periodLabel: string): void {
  const headers = [
    'Ngày',
    'Loại',
    'Hạng mục',
    'Nhóm quỹ',
    'Nội dung',
    'Số tiền (VNĐ)'
  ];

  const rows = items.map((item) => [
    formatDateVN(item.date),
    item.type === 'income' ? 'Thu' : 'Chi',
    item.category,
    item.depositAction === 'collect'
      ? 'Quỹ cọc (Thu cọc)'
      : item.depositAction === 'refund'
      ? 'Quỹ cọc (Hoàn cọc)'
      : 'Vận hành',
    item.description,
    item.type === 'income' ? item.amount : -item.amount
  ]);

  const safePeriod = periodLabel.replace(/[^\w\-]+/g, '_');
  downloadCsvFile(`So_thu_chi_${safePeriod}.csv`, headers, rows);
}

export function exportTenantsToCsv(
  tenants: Tenant[],
  mode: 'active' | 'archived' | 'all' = 'all'
): void {
  const headers = [
    'Họ và tên',
    'Phòng / Phòng cũ',
    'Vai trò',
    'Trạng thái',
    'Số điện thoại',
    'CCCD / CMND',
    'Quê quán / Thường trú',
    'Email',
    'Ngày bắt đầu ở',
    'Ngày trả phòng',
    'Tiền cọc (VNĐ)',
    'Phương tiện & Biển số'
  ];

  const rows = tenants.map((t) => [
    t.name,
    t.roomCode || t.lastRoomCode || '',
    t.isPrimary === false ? 'Người ở cùng' : 'Khách chính',
    t.status === 'ended' ? 'Đã trả phòng' : t.status === 'temporary' ? 'Tạm vắng' : 'Đang ở',
    t.phone,
    t.idCard,
    t.hometown || '',
    t.email || '',
    formatDateVN(t.startDate),
    t.endDate ? formatDateVN(t.endDate) : '',
    t.deposit || 0,
    formatTenantVehicle(t)
  ]);

  const filename =
    mode === 'archived'
      ? 'Danh_sach_khach_da_tra_phong.csv'
      : mode === 'active'
      ? 'Danh_sach_nguoi_dang_thue.csv'
      : 'Danh_sach_khach_thue_tam_tru.csv';

  downloadCsvFile(filename, headers, rows);
}

export function buildZaloInvoiceMessage(
  invoice: Invoice,
  settings: BuildingSettings
): string {
  const paid = invoice.status === 'paid' ? invoice.total : invoice.paidAmount || 0;
  const remaining = Math.max(0, invoice.total - paid);
  const lines: string[] = [
    `THÔNG BÁO TIỀN PHÒNG THÁNG ${invoice.month}`,
    `${settings.buildingName} — ${invoice.roomCode} (${invoice.tenantName})`,
    `Mã HĐ: ${invoice.invoiceCode} | Hạn đóng: ${invoice.dueDate}`,
    `------------------------------`
  ];

  if (invoice.proRataDays && invoice.proRataTotalDays) {
    lines.push(
      `• Tiền phòng (${invoice.proRataDays}/${invoice.proRataTotalDays} ngày): ${invoice.roomPrice.toLocaleString('vi-VN')}đ`
    );
  } else {
    lines.push(`• Tiền phòng: ${invoice.roomPrice.toLocaleString('vi-VN')}đ`);
  }

  const elecRange =
    invoice.oldElectric !== undefined && invoice.newElectric !== undefined && !invoice.electricMeterReset
      ? ` (${invoice.oldElectric} → ${invoice.newElectric})`
      : invoice.electricMeterReset
      ? ' (Thay công tơ)'
      : '';
  lines.push(
    `• Điện: ${invoice.electricUsage} kWh${elecRange} = ${invoice.electricCost.toLocaleString('vi-VN')}đ`
  );

  if (invoice.waterBillingMode === 'per_person') {
    lines.push(
      `• Nước (${invoice.occupantCount || 1} người): ${invoice.waterCost.toLocaleString('vi-VN')}đ`
    );
  } else if (invoice.waterBillingMode === 'per_room') {
    lines.push(`• Nước (khoán phòng): ${invoice.waterCost.toLocaleString('vi-VN')}đ`);
  } else {
    const waterRange =
      invoice.oldWater !== undefined && invoice.newWater !== undefined && !invoice.waterMeterReset
        ? ` (${invoice.oldWater} → ${invoice.newWater})`
        : invoice.waterMeterReset
        ? ' (Thay đồng hồ)'
        : '';
    lines.push(
      `• Nước: ${invoice.waterUsage} m³${waterRange} = ${invoice.waterCost.toLocaleString('vi-VN')}đ`
    );
  }

  if (invoice.wifiCost && invoice.wifiCost > 0) {
    lines.push(`• Wifi: ${invoice.wifiCost.toLocaleString('vi-VN')}đ`);
  }
  if (invoice.parkingCost && invoice.parkingCost > 0) {
    lines.push(
      `• Gửi xe (${invoice.parkingSummary || 'Theo xe'}): ${invoice.parkingCost.toLocaleString('vi-VN')}đ`
    );
  }
  if (invoice.trashCost && invoice.trashCost > 0) {
    lines.push(`• Vệ sinh & Rác: ${invoice.trashCost.toLocaleString('vi-VN')}đ`);
  }

  if (invoice.adjustments && invoice.adjustments.length > 0) {
    for (const adj of invoice.adjustments) {
      const sign = adj.amount >= 0 ? '+' : '';
      lines.push(`• ${adj.label}: ${sign}${adj.amount.toLocaleString('vi-VN')}đ`);
    }
  }

  lines.push(`------------------------------`);
  lines.push(`TỔNG CỘNG: ${invoice.total.toLocaleString('vi-VN')}đ`);
  if (paid > 0 && remaining > 0) {
    lines.push(`Đã thanh toán: ${paid.toLocaleString('vi-VN')}đ`);
    lines.push(`CÒN PHẢI ĐÓNG: ${remaining.toLocaleString('vi-VN')}đ`);
  } else if (invoice.status === 'paid') {
    lines.push(`TRẠNG THÁI: ĐÃ THANH TOÁN ĐỦ (${invoice.paidDate || ''})`);
  }

  if (remaining > 0) {
    lines.push('');
    lines.push(`Thông tin chuyển khoản:`);
    lines.push(`- Ngân hàng: ${settings.bankName}`);
    lines.push(`- STK: ${settings.bankAccount}`);
    lines.push(`- Chủ TK: ${settings.bankOwner}`);
    lines.push(`- Nội dung: ${invoice.invoiceCode} ${invoice.roomCode}`);
  }

  if (invoice.note?.trim()) {
    lines.push(`Ghi chú: ${invoice.note.trim()}`);
  }

  return lines.join('\n');
}

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function exportInvoiceAsPng(
  invoice: Invoice,
  settings: BuildingSettings
): Promise<boolean> {
  const paid = invoice.status === 'paid' ? invoice.total : invoice.paidAmount || 0;
  const remaining = Math.max(0, invoice.total - paid);
  const qrAmount = remaining > 0 ? remaining : invoice.total;
  const qrUrl =
    invoice.status !== 'paid' && !invoice.isMeterPending
      ? buildVietQrUrl({
          bankName: settings.bankName,
          bankBin: settings.bankBin,
          bankAccount: settings.bankAccount,
          bankOwner: settings.bankOwner,
          amount: qrAmount,
          addInfo: `${invoice.invoiceCode} ${invoice.roomCode}`
        })
      : null;

  const qrImg = qrUrl ? await loadCorsImage(qrUrl) : null;

  const lineItems: Array<{ label: string; detail: string; amount: string }> = [
    {
      label:
        invoice.proRataDays && invoice.proRataTotalDays
          ? `Tiền phòng (${invoice.proRataDays}/${invoice.proRataTotalDays} ngày)`
          : 'Tiền phòng',
      detail: '1 kỳ',
      amount: `${invoice.roomPrice.toLocaleString('vi-VN')}đ`
    },
    {
      label: 'Tiền điện',
      detail:
        invoice.oldElectric !== undefined && invoice.newElectric !== undefined && !invoice.electricMeterReset
          ? `${invoice.oldElectric} → ${invoice.newElectric} (${invoice.electricUsage} kWh)`
          : `${invoice.electricUsage} kWh`,
      amount: `${invoice.electricCost.toLocaleString('vi-VN')}đ`
    },
    {
      label: 'Tiền nước',
      detail:
        invoice.waterBillingMode === 'per_person'
          ? `${invoice.occupantCount || 1} người`
          : invoice.waterBillingMode === 'per_room'
          ? 'Khoán phòng'
          : invoice.oldWater !== undefined && invoice.newWater !== undefined && !invoice.waterMeterReset
          ? `${invoice.oldWater} → ${invoice.newWater} (${invoice.waterUsage} m³)`
          : `${invoice.waterUsage} m³`,
      amount: `${invoice.waterCost.toLocaleString('vi-VN')}đ`
    }
  ];

  if ((invoice.wifiCost ?? 0) > 0) {
    lineItems.push({
      label: 'Internet / Wifi',
      detail: '1 phòng',
      amount: `${(invoice.wifiCost ?? 0).toLocaleString('vi-VN')}đ`
    });
  }
  if ((invoice.parkingCost ?? 0) > 0) {
    lineItems.push({
      label: 'Phí gửi xe',
      detail: invoice.parkingSummary || 'Theo xe',
      amount: `${(invoice.parkingCost ?? 0).toLocaleString('vi-VN')}đ`
    });
  }
  if ((invoice.trashCost ?? 0) > 0) {
    lineItems.push({
      label: 'Vệ sinh & Rác',
      detail: invoice.trashBillingMode === 'per_person' ? `${invoice.occupantCount || 1} người` : '1 phòng',
      amount: `${(invoice.trashCost ?? 0).toLocaleString('vi-VN')}đ`
    });
  }
  if (invoice.adjustments && invoice.adjustments.length > 0) {
    for (const adj of invoice.adjustments) {
      lineItems.push({
        label: adj.label,
        detail: adj.amount >= 0 ? 'Phụ thu' : 'Giảm trừ',
        amount: `${adj.amount >= 0 ? '+' : ''}${adj.amount.toLocaleString('vi-VN')}đ`
      });
    }
  }

  const width = 760;
  const rowHeight = 44;
  const headerH = 190;
  const tableHeaderH = 40;
  const summaryH = paid > 0 && remaining > 0 ? 115 : 75;
  const qrSectionH = remaining > 0 && !invoice.isMeterPending ? 210 : 40;
  const totalHeight = headerH + tableHeaderH + lineItems.length * rowHeight + summaryH + qrSectionH + 40;

  const canvas = document.createElement('canvas');
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, totalHeight);

  // Top Header Band
  ctx.fillStyle = '#1b2533';
  ctx.fillRect(0, 0, width, 108);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(settings.buildingName, 36, 44);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${settings.address} · Hotline: ${settings.phone}`, 36, 70);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PHIẾU THU TIỀN PHÒNG', width - 36, 42);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText(`${invoice.invoiceCode} · Kỳ ${invoice.month}`, width - 36, 68);
  ctx.textAlign = 'left';

  // Meta Box
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(36, 124, width - 72, 54);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 124, width - 72, 54);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Phòng: ${invoice.roomCode}  —  ${invoice.tenantName}`, 52, 148);
  ctx.fillStyle = '#64748b';
  ctx.font = '12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Hạn thanh toán: ${invoice.dueDate}`, 52, 168);

  ctx.textAlign = 'right';
  ctx.fillStyle =
    invoice.status === 'paid'
      ? '#15803d'
      : invoice.status === 'partial'
      ? '#b45309'
      : '#dc2626';
  ctx.font = 'bold 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    invoice.status === 'paid'
      ? `ĐÃ THANH TOÁN (${invoice.paidDate || ''})`
      : invoice.status === 'partial'
      ? 'THANH TOÁN 1 PHẦN'
      : 'CHƯA THANH TOÁN',
    width - 52,
    157
  );
  ctx.textAlign = 'left';

  // Table Header
  let y = headerH;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(36, y, width - 72, tableHeaderH);
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KHOẢN MỤC', 52, y + 25);
  ctx.fillText('CHI TIẾT', 320, y + 25);
  ctx.textAlign = 'right';
  ctx.fillText('THÀNH TIỀN', width - 52, y + 25);
  ctx.textAlign = 'left';
  y += tableHeaderH;

  // Table Rows
  for (const item of lineItems) {
    ctx.strokeStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(36, y + rowHeight);
    ctx.lineTo(width - 36, y + rowHeight);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.label, 52, y + 27);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText(item.detail, 320, y + 27);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(item.amount, width - 52, y + 27);
    ctx.textAlign = 'left';
    y += rowHeight;
  }

  // Summary Block
  y += 10;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(36, y, width - 72, summaryH - 12);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(36, y, width - 72, summaryH - 12);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TỔNG CỘNG HÓA ĐƠN', 52, y + 32);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${invoice.total.toLocaleString('vi-VN')}đ`, width - 52, y + 34);

  if (paid > 0 && remaining > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#15803d';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Đã thu trước đó: ${paid.toLocaleString('vi-VN')}đ`, 52, y + 62);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('CÒN LẠI PHẢI THANH TOÁN', 52, y + 88);

    ctx.textAlign = 'right';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(`${remaining.toLocaleString('vi-VN')}đ`, width - 52, y + 88);
  }
  ctx.textAlign = 'left';
  y += summaryH + 6;

  // VietQR Bank Block
  if (remaining > 0 && !invoice.isMeterPending) {
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(36, y, width - 72, 184);
    ctx.strokeStyle = '#bfdbfe';
    ctx.strokeRect(36, y, width - 72, 184);

    if (qrImg) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(54, y + 16, 152, 152);
      ctx.drawImage(qrImg, 58, y + 20, 144, 144);
    }

    const textX = qrImg ? 228 : 54;
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Thông tin chuyển khoản VietQR', textX, y + 42);

    ctx.fillStyle = '#334155';
    ctx.font = '13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Ngân hàng: ${settings.bankName}`, textX, y + 72);
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText(`STK: ${settings.bankAccount}`, textX, y + 98);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Chủ TK: ${settings.bankOwner}`, textX, y + 124);
    ctx.fillStyle = '#475569';
    ctx.font = '12px monospace';
    ctx.fillText(`Nội dung CK: ${invoice.invoiceCode} ${invoice.roomCode}`, textX, y + 150);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `PhieuThu_${invoice.invoiceCode}_${invoice.roomCode.replace(/\s+/g, '')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

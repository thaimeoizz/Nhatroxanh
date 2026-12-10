export interface VietQRBank {
  bin: string;
  shortName: string;
  name: string;
  code: string;
}

export const VIETQR_BANKS: VietQRBank[] = [
  { bin: '970422', shortName: 'MB Bank', name: 'Ngân hàng TMCP Quân đội (MB)', code: 'MB' },
  { bin: '970436', shortName: 'Vietcombank', name: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)', code: 'VCB' },
  { bin: '970407', shortName: 'Techcombank', name: 'Ngân hàng TMCP Kỹ thương Việt Nam (TCB)', code: 'TCB' },
  { bin: '970418', shortName: 'BIDV', name: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)', code: 'BIDV' },
  { bin: '970415', shortName: 'VietinBank', name: 'Ngân hàng TMCP Công thương Việt Nam (ICB)', code: 'ICB' },
  { bin: '970405', shortName: 'Agribank', name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn (VBA)', code: 'VBA' },
  { bin: '970416', shortName: 'ACB', name: 'Ngân hàng TMCP Á Châu (ACB)', code: 'ACB' },
  { bin: '970432', shortName: 'VPBank', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng (VPB)', code: 'VPB' },
  { bin: '970423', shortName: 'TPBank', name: 'Ngân hàng TMCP Tiên Phong (TPB)', code: 'TPB' },
  { bin: '970403', shortName: 'Sacombank', name: 'Ngân hàng TMCP Sài Gòn Thương Tín (STB)', code: 'STB' },
  { bin: '970437', shortName: 'HDBank', name: 'Ngân hàng TMCP Phát triển TP.HCM (HDB)', code: 'HDB' },
  { bin: '970441', shortName: 'VIB', name: 'Ngân hàng TMCP Quốc tế Việt Nam (VIB)', code: 'VIB' },
  { bin: '970443', shortName: 'SHB', name: 'Ngân hàng TMCP Sài Gòn - Hà Nội (SHB)', code: 'SHB' },
  { bin: '970426', shortName: 'MSB', name: 'Ngân hàng TMCP Hàng Hải (MSB)', code: 'MSB' },
  { bin: '970448', shortName: 'OCB', name: 'Ngân hàng TMCP Phương Đông (OCB)', code: 'OCB' },
  { bin: '970431', shortName: 'Eximbank', name: 'Ngân hàng TMCP Xuất Nhập khẩu Việt Nam (EIB)', code: 'EIB' },
  { bin: '970449', shortName: 'LPBank', name: 'Ngân hàng TMCP Lộc Phát Việt Nam (LPB)', code: 'LPB' },
  { bin: '970428', shortName: 'Nam A Bank', name: 'Ngân hàng TMCP Nam Á (NAB)', code: 'NAB' },
  { bin: '970440', shortName: 'SeABank', name: 'Ngân hàng TMCP Đông Nam Á (SEAB)', code: 'SEAB' },
  { bin: '970425', shortName: 'ABBANK', name: 'Ngân hàng TMCP An Bình (ABB)', code: 'ABB' },
  { bin: '970409', shortName: 'Bac A Bank', name: 'Ngân hàng TMCP Bắc Á (BAB)', code: 'BAB' },
  { bin: '970454', shortName: 'BVBank', name: 'Ngân hàng TMCP Bản Việt (VCCB)', code: 'VCCB' },
  { bin: '970438', shortName: 'BaoViet Bank', name: 'Ngân hàng TMCP Bảo Việt (BVB)', code: 'BVB' },
  { bin: '546034', shortName: 'CAKE by VPBank', name: 'Ngân hàng số CAKE by VPBank', code: 'CAKE' },
  { bin: '970429', shortName: 'SCB', name: 'Ngân hàng TMCP Sài Gòn (SCB)', code: 'SCB' }
];

export function resolveBankBin(bankName?: string, bankBin?: string): string {
  if (bankBin && /^\d{6}$/.test(bankBin.trim())) {
    return bankBin.trim();
  }
  const normalized = (bankName || '').trim().toLowerCase();
  if (!normalized) return '970422';

  const found = VIETQR_BANKS.find(
    (b) =>
      b.shortName.toLowerCase() === normalized ||
      b.code.toLowerCase() === normalized ||
      b.name.toLowerCase().includes(normalized) ||
      normalized.includes(b.shortName.toLowerCase()) ||
      normalized.includes(b.code.toLowerCase())
  );
  return found?.bin || '970422';
}

export function buildVietQrUrl(params: {
  bankName?: string;
  bankBin?: string;
  bankAccount: string;
  bankOwner: string;
  amount: number;
  addInfo: string;
}): string {
  const bin = resolveBankBin(params.bankName, params.bankBin);
  const cleanAccount = (params.bankAccount || '').replace(/\s+/g, '');
  const safeAmount = Math.max(0, Math.round(params.amount || 0));
  return `https://img.vietqr.io/image/${bin}-${cleanAccount}-compact2.png?amount=${safeAmount}&addInfo=${encodeURIComponent(
    params.addInfo
  )}&accountName=${encodeURIComponent(params.bankOwner || '')}`;
}

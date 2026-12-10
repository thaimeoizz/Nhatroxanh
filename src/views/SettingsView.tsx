import React, { useEffect, useRef, useState } from 'react';
import {
  Save,
  Check,
  Building,
  CreditCard,
  DollarSign,
  Info,
  AlertTriangle,
  Trash2,
  ShieldAlert,
  Mail,
  X,
  ArrowRight,
  Download,
  Upload,
  Database,
  FileSpreadsheet,
  Loader2,
  CalendarClock
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { BackupPayload, TrashBillingMode, WaterBillingMode } from '../types';
import { resolveBankBin, VIETQR_BANKS } from '../utils/vietqrBanks';
import {
  exportCashflowToCsv,
  exportInvoicesToCsv,
  exportTenantsToCsv
} from '../utils/exportUtils';
import { getTodayIso } from '../utils/contractUtils';

const REQUIRED_CONFIRM_PHRASE = 'XOA DU LIEU';

export const SettingsView: React.FC = () => {
  const {
    user,
    rooms,
    tenants,
    contracts,
    invoices,
    cashflow,
    settings,
    updateSettings,
    clearAllOperationalData,
    exportFullBackupJson,
    importBackupJson,
    setActiveTab
  } = useRental();

  const [form, setForm] = useState({
    buildingName: settings.buildingName,
    tagline: settings.tagline,
    address: settings.address,
    phone: settings.phone,
    bankName: settings.bankName,
    bankBin: settings.bankBin || resolveBankBin(settings.bankName),
    bankAccount: settings.bankAccount,
    bankOwner: settings.bankOwner,
    electricRate: settings.electricRate,
    waterRate: settings.waterRate,
    waterBillingMode: (settings.waterBillingMode || 'meter') as WaterBillingMode,
    waterPerPersonRate: settings.waterPerPersonRate ?? 100000,
    waterPerRoomRate: settings.waterPerRoomRate ?? 150000,
    trashRate: settings.trashRate,
    trashBillingMode: (settings.trashBillingMode || 'per_room') as TrashBillingMode,
    internetRate: settings.internetRate,
    billingCloseDay: settings.billingCloseDay ?? 25,
    defaultDueDay: settings.defaultDueDay ?? 28
  });

  useEffect(() => {
    setForm({
      buildingName: settings.buildingName,
      tagline: settings.tagline,
      address: settings.address,
      phone: settings.phone,
      bankName: settings.bankName,
      bankBin: settings.bankBin || resolveBankBin(settings.bankName),
      bankAccount: settings.bankAccount,
      bankOwner: settings.bankOwner,
      electricRate: settings.electricRate,
      waterRate: settings.waterRate,
      waterBillingMode: (settings.waterBillingMode || 'meter') as WaterBillingMode,
      waterPerPersonRate: settings.waterPerPersonRate ?? 100000,
      waterPerRoomRate: settings.waterPerRoomRate ?? 150000,
      trashRate: settings.trashRate,
      trashBillingMode: (settings.trashBillingMode || 'per_room') as TrashBillingMode,
      internetRate: settings.internetRate,
      billingCloseDay: settings.billingCloseDay ?? 25,
      defaultDueDay: settings.defaultDueDay ?? 28
    });
  }, [settings]);

  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [justWipedData, setJustWipedData] = useState(false);
  const [isBusyCloud, setIsBusyCloud] = useState(false);

  // Backup import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);

  // Full wipe security modal state (Google email + confirmation phrase)
  const [showWipeModal, setShowWipeModal] = useState(false);
  const [wipeEmail, setWipeEmail] = useState('');
  const [wipePhrase, setWipePhrase] = useState('');
  const [wipeError, setWipeError] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setErrorBanner(null);
    setSavedMessage(msg);
    setTimeout(() => {
      setSavedMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setJustWipedData(false);
    showNotice('Đã lưu bảng giá lên Supabase và lưu cấu hình tòa nhà/VietQR thành công!');
  };

  const handleDownloadBackupJson = () => {
    const payload = exportFullBackupJson();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nhatroxanh_backup_${getTodayIso()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('Đã tải xuống tệp sao lưu đầy đủ (.json). Hãy lưu ở nơi an toàn.');
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rooms)) {
        setErrorBanner('Tệp JSON không đúng định dạng sao lưu của Nhà Trọ Xanh.');
        return;
      }
      setErrorBanner(null);
      setPendingBackup(parsed);
    } catch {
      setErrorBanner('Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp sao lưu.');
    }
  };

  const handleConfirmImportBackup = async () => {
    if (!pendingBackup) return;
    setIsBusyCloud(true);
    try {
      const res = await importBackupJson(pendingBackup);
      setPendingBackup(null);
      if (res.success && res.counts) {
        showNotice(
          `Đã khôi phục thành công ${res.counts.rooms} phòng, ${res.counts.invoices} hóa đơn và ${res.counts.cashflow} phiếu thu chi lên đám mây.`
        );
      } else {
        setErrorBanner(res.error || 'Khôi phục dữ liệu không thành công.');
      }
    } finally {
      setIsBusyCloud(false);
    }
  };

  const handleOpenWipeModal = () => {
    setWipeEmail('');
    setWipePhrase('');
    setWipeError(null);
    setShowWipeModal(true);
  };

  const expectedEmail = (user.email || '').trim().toLowerCase();
  const isEmailMatched = expectedEmail
    ? wipeEmail.trim().toLowerCase() === expectedEmail
    : true;
  const isPhraseMatched = wipePhrase.trim() === REQUIRED_CONFIRM_PHRASE;
  const canSubmitWipe = isEmailMatched && isPhraseMatched && !isBusyCloud;

  const handleConfirmWipeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expectedEmail && !isEmailMatched) {
      setWipeError('Email xác nhận không khớp với tài khoản Google đang đăng nhập.');
      return;
    }
    if (!isPhraseMatched) {
      setWipeError(`Vui lòng gõ chính xác cụm từ "${REQUIRED_CONFIRM_PHRASE}".`);
      return;
    }

    setIsBusyCloud(true);
    try {
      await clearAllOperationalData();
      setShowWipeModal(false);
      setWipeEmail('');
      setWipePhrase('');
      setWipeError(null);
      setJustWipedData(true);
      setSavedMessage(
        'Đã xóa sạch toàn bộ dữ liệu vận hành trên đám mây. Cấu hình cơ sở trọ, tài khoản VietQR và bảng giá dịch vụ vẫn được giữ nguyên.'
      );
    } finally {
      setIsBusyCloud(false);
    }
  };

  const handleSelectBank = (bin: string) => {
    const found = VIETQR_BANKS.find((b) => b.bin === bin);
    if (found) {
      setForm((prev) => ({
        ...prev,
        bankBin: found.bin,
        bankName: found.shortName
      }));
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Cài đặt hệ thống & Sao lưu
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Thông tin cơ sở trọ, tài khoản VietQR chuẩn BIN ngân hàng, cách tính điện nước và sao lưu dữ liệu đám mây
        </p>
      </div>

      {savedMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{savedMessage}</span>
          </div>
          {justWipedData && (
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Về Trang chủ thêm phòng mới</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {errorBanner && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Building Info */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900">Thông tin cơ sở nhà trọ</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tên cơ sở trọ
              </label>
              <input
                type="text"
                required
                value={form.buildingName}
                onChange={(e) => setForm({ ...form, buildingName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Khẩu hiệu / Slogan
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Địa chỉ</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hotline chủ trọ</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Bank transfer & VietQR */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-base text-slate-900">
                Tài khoản nhận tiền chuyển khoản (VietQR chuẩn NAPAS)
              </h3>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-500">
              BIN: {form.bankBin}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ngân hàng</label>
              <select
                value={form.bankBin}
                onChange={(e) => handleSelectBank(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                {VIETQR_BANKS.map((bank) => (
                  <option key={bank.bin} value={bank.bin}>
                    {bank.shortName} ({bank.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Số tài khoản</label>
              <input
                type="text"
                value={form.bankAccount}
                onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono font-semibold focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chủ tài khoản (Không dấu)
              </label>
              <input
                type="text"
                value={form.bankOwner}
                onChange={(e) => setForm({ ...form, bankOwner: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-semibold uppercase focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Default rates & Flexible water/trash modes */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <DollarSign className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-base text-slate-900">
              Đơn giá tiện ích & Cách tính Nước / Rác
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cách tính tiền nước
              </label>
              <select
                value={form.waterBillingMode}
                onChange={(e) =>
                  setForm({ ...form, waterBillingMode: e.target.value as WaterBillingMode })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                <option value="meter">Theo công tơ đồng hồ nước (VNĐ/m³)</option>
                <option value="per_person">Khoán theo đầu người đang ở (VNĐ/người/tháng)</option>
                <option value="per_room">Khoán cố định theo phòng (VNĐ/phòng/tháng)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cách tính phí rác & vệ sinh
              </label>
              <select
                value={form.trashBillingMode}
                onChange={(e) =>
                  setForm({ ...form, trashBillingMode: e.target.value as TrashBillingMode })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                <option value="per_room">Theo phòng (VNĐ/phòng/tháng)</option>
                <option value="per_person">Theo đầu người (VNĐ/người/tháng)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Điện (VNĐ/kWh)
              </label>
              <input
                type="number"
                min={0}
                value={form.electricRate}
                onChange={(e) => setForm({ ...form, electricRate: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {form.waterBillingMode === 'meter' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nước (VNĐ/m³)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.waterRate}
                  onChange={(e) => setForm({ ...form, waterRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {form.waterBillingMode === 'per_person' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nước (VNĐ/người)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.waterPerPersonRate}
                  onChange={(e) =>
                    setForm({ ...form, waterPerPersonRate: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {form.waterBillingMode === 'per_room' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nước (VNĐ/phòng)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.waterPerRoomRate}
                  onChange={(e) =>
                    setForm({ ...form, waterPerRoomRate: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rác (VNĐ/{form.trashBillingMode === 'per_person' ? 'người' : 'phòng'})
              </label>
              <input
                type="number"
                min={0}
                value={form.trashRate}
                onChange={(e) => setForm({ ...form, trashRate: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Wifi (VNĐ/phòng)
              </label>
              <input
                type="number"
                min={0}
                value={form.internetRate}
                onChange={(e) => setForm({ ...form, internetRate: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          {/* Billing Cycle Days */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <CalendarClock className="w-3.5 h-3.5 text-blue-600" />
                <span>Ngày nhắc chốt điện nước hàng tháng (1–28)</span>
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={form.billingCloseDay}
                onChange={(e) =>
                  setForm({
                    ...form,
                    billingCloseDay: Math.max(1, Math.min(28, Number(e.target.value) || 25))
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <CalendarClock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ngày hạn đóng tiền mặc định hàng tháng (1–31)</span>
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={form.defaultDueDay}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultDueDay: Math.max(1, Math.min(31, Number(e.target.value) || 28))
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Đơn giá và chế độ tính mới chỉ áp dụng cho các hóa đơn lập/chốt sau thời điểm lưu, giữ nguyên lịch sử hóa đơn cũ.
            </span>
          </div>
        </div>

        {/* Save Settings Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Lưu tất cả thiết lập</span>
          </button>
        </div>
      </form>

      {/* Card 4: Backup, Restore & Excel Exports */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Database className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Sao lưu đám mây, Khôi phục & Xuất Excel (CSV)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dữ liệu của bạn được tự động đồng bộ theo tài khoản Google ({user.email || 'Đã đăng nhập'}). Bạn có thể tải bản sao lưu ngoại tuyến bất cứ lúc nào.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadBackupJson}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Tải tệp sao lưu đầy đủ (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusyCloud}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Khôi phục từ tệp sao lưu (.json)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>

        <div className="pt-3 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Xuất nhanh bảng tính Excel (CSV UTF-8)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                exportInvoicesToCsv(invoices, 'toan_bo');
                showNotice(`Đã xuất ${invoices.length} hóa đơn ra Excel (CSV).`);
              }}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Hóa đơn ({invoices.length})
            </button>
            <button
              type="button"
              onClick={() => {
                exportCashflowToCsv(cashflow, 'toan_bo');
                showNotice(`Đã xuất ${cashflow.length} giao dịch thu chi ra Excel (CSV).`);
              }}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Sổ thu chi ({cashflow.length})
            </button>
            <button
              type="button"
              onClick={() => {
                exportTenantsToCsv(tenants);
                showNotice(`Đã xuất ${tenants.length} hồ sơ khách thuê tạm trú ra Excel (CSV).`);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Danh sách tạm trú ({tenants.length})
            </button>
          </div>
        </div>
      </section>

      {/* Card 5: Danger Zone — Data Management */}
      <section className="bg-white rounded-2xl border border-rose-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 bg-rose-50/70 border-b border-rose-200/70 flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
          <div>
            <h3 className="font-bold text-base text-rose-900">Vùng nguy hiểm — Quản lý dữ liệu</h3>
            <p className="text-xs text-rose-700/90 mt-0.5">
              Các thao tác dưới đây ghi đè hoặc xóa trực tiếp dữ liệu trên tài khoản đám mây của bạn
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {/* Wipe All Operational Data */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-rose-50/25">
            <div className="space-y-1.5 max-w-xl">
              <h4 className="text-sm font-bold text-rose-900">
                Xóa sạch dữ liệu vận hành (Thiết lập lại từ đầu)
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Xóa toàn bộ <strong>phòng trọ, người thuê, hợp đồng, hóa đơn, chỉ số điện nước, sổ thu chi và sự cố bảo trì</strong> để bắt đầu nhập liệu nhà trọ thật từ đầu. Giữ nguyên thông tin cơ sở trọ, tài khoản VietQR và bảng giá dịch vụ.
              </p>
              <p className="text-[11px] font-mono tabular-nums text-slate-500">
                Hiện có: {rooms.length} phòng · {tenants.length} người thuê · {contracts.length} hợp đồng · {invoices.length} hóa đơn · {cashflow.length} phiếu thu chi
              </p>
            </div>
            <button
              type="button"
              disabled={isBusyCloud}
              onClick={handleOpenWipeModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Trash2 className="w-4 h-4" />
              <span>Xóa sạch dữ liệu</span>
            </button>
          </div>
        </div>
      </section>

      {/* Restore From JSON Backup Confirm Modal */}
      {pendingBackup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Xác nhận khôi phục bản sao lưu</h3>
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs text-slate-600">
              <p>
                Dữ liệu đám mây hiện tại sẽ được thay thế bằng bản sao lưu tạo lúc{' '}
                <strong className="font-mono text-slate-900">
                  {pendingBackup.exportedAt || 'Không rõ'}
                </strong>
                :
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono tabular-nums space-y-1 text-slate-800">
                <div>• Phòng trọ: {pendingBackup.rooms?.length || 0}</div>
                <div>• Người thuê: {pendingBackup.tenants?.length || 0}</div>
                <div>• Hợp đồng: {pendingBackup.contracts?.length || 0}</div>
                <div>• Hóa đơn: {pendingBackup.invoices?.length || 0}</div>
                <div>• Phiếu thu chi: {pendingBackup.cashflow?.length || 0}</div>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isBusyCloud}
                onClick={handleConfirmImportBackup}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                {isBusyCloud && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Ghi đè & Khôi phục</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security Verification Modal for Full Operational Data Wipe */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-rose-200 max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 bg-rose-50 border-b border-rose-200/80 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-rose-950 text-base">
                    Xác thực xóa sạch toàn bộ dữ liệu
                  </h3>
                  <p className="text-xs text-rose-700 mt-0.5">
                    Hành động này không thể hoàn tác. Nên tải tệp sao lưu (.json) trước khi thực hiện.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWipeModal(false)}
                className="p-1 text-rose-400 hover:text-rose-700 rounded-lg cursor-pointer"
                aria-label="Đóng hộp thoại"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmWipeSubmit} noValidate className="p-6 space-y-4">
              {wipeError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{wipeError}</span>
                </div>
              )}

              {expectedEmail && (
                <div>
                  <label
                    htmlFor="wipe-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    1. Nhập email Google đang đăng nhập ({user.email}){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="wipe-email"
                      type="email"
                      autoComplete="off"
                      value={wipeEmail}
                      onChange={(e) => {
                        setWipeEmail(e.target.value);
                        if (wipeError) setWipeError(null);
                      }}
                      placeholder={user.email || 'Email tài khoản Google'}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="wipe-phrase"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  {expectedEmail ? '2.' : '1.'} Gõ chính xác cụm từ{' '}
                  <code className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-mono font-bold">
                    {REQUIRED_CONFIRM_PHRASE}
                  </code>{' '}
                  để xác nhận <span className="text-rose-500">*</span>
                </label>
                <input
                  id="wipe-phrase"
                  type="text"
                  autoComplete="off"
                  value={wipePhrase}
                  onChange={(e) => {
                    setWipePhrase(e.target.value);
                    if (wipeError) setWipeError(null);
                  }}
                  placeholder={`Gõ "${REQUIRED_CONFIRM_PHRASE}"`}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-hidden focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowWipeModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitWipe}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                    canSubmitWipe
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isBusyCloud ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>Xác nhận xóa toàn bộ dữ liệu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

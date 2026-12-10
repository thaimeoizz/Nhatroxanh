import {
  AppNotification,
  BuildingSettings,
  BuildingUtilityBill,
  CashflowItem,
  Contract,
  Invoice,
  InvoiceAdjustment,
  InvoicePaymentRecord,
  MaintenancePayer,
  MaintenanceStatus,
  MaintenanceTicket,
  PriceChangeLog,
  Room,
  RoomStatus,
  ServiceItem,
  Tenant,
  UtilityReading,
  VehicleType
} from '../types';
import {
  initialServices,
  initialSettings
} from '../mockData';
import {
  formatDateVN,
  getCurrentMonthYear,
  getDaysRemaining,
  getDefaultDueDateForMonth,
  getTodayIso,
  parseLocalDate
} from '../utils/contractUtils';
import { sortCashflowDesc } from '../utils/ledgerUtils';
import { sanitizeRoomCode } from '../utils/roomValidation';
import { resolveBankBin } from '../utils/vietqrBanks';
import {
  buildSupabaseError,
  supabase,
  SupabaseOperationType
} from '../supabase';

// ============================================================================
// PostgreSQL Row Interfaces (exact lowercase table & column names on Supabase)
// ============================================================================

export interface DbPhongTro {
  ma_phong: string;
  ten_phong: string;
  gia_thue: number;
  tang: number;
  dien_tich: number;
  trang_thai: string;
}

export interface DbTienNghiPhong {
  ma_phong: string;
  tien_nghi: string;
}

export interface DbKhachThue {
  ma_khach: string;
  ho_ten: string;
  so_dien_thoai: string | null;
  cccd: string | null;
  que_quan: string | null;
  bien_so_xe: string | null;
}

export interface DbHopDong {
  so_hop_dong: string;
  ma_phong: string;
  ngay_bat_dau: string;
  ngay_ket_thuc: string;
  tien_coc: number;
}

export interface DbThamGia {
  so_hop_dong: string;
  ma_khach: string;
  vai_tro: string;
}

export interface DbSuCoBaoTri {
  ma_su_co: string;
  ma_phong: string;
  tieu_de: string;
  chi_phi: number;
  ben_chiu_chi_phi: string;
  trang_thai: string;
}

export interface DbHoaDon {
  ma_hoa_don: string;
  so_hop_dong: string;
  ky_thang: string; // YYYY-MM
  dien_cu: number;
  dien_moi: number;
  nuoc_cu: number;
  nuoc_moi: number;
  tong_tien: number;
  trang_thai_thu: string;
}

export interface DbDichVu {
  ma_dich_vu: string;
  ten_dich_vu: string;
  don_gia: number;
  cach_tinh: string;
}

export interface DbSuDung {
  ma_hoa_don: string;
  ma_dich_vu: string;
  don_gia_chot: number;
}

export interface DbLichSuGia {
  ma_lich_su: string;
  ma_dich_vu: string;
  gia_cu: number;
  gia_moi: number;
  ngay_ap_dung: string; // YYYY-MM-DD
}

export interface DbPhieuThuChi {
  ma_phieu: string;
  ma_hoa_don: string | null;
  loai_phieu: string;
  so_tien: number;
  ngay_giao_dich: string; // YYYY-MM-DD
}

// ============================================================================
// Browser Companion Store (Settings / VietQR, Notifications, Building Bills,
// and auxiliary UI-only fields not present in the 11 SQL tables)
// ============================================================================

export interface BrowserCompanionState {
  initialized?: boolean;
  settings?: BuildingSettings;
  notifications?: AppNotification[];
  buildingBills?: BuildingUtilityBill[];
  roomExtras?: Record<
    string,
    {
      maxOccupants?: number;
      deposit?: number;
      note?: string;
      initialElectricReading?: number;
      initialWaterReading?: number;
    }
  >;
  tenantExtras?: Record<
    string,
    {
      email?: string;
      startDate?: string;
      endDate?: string;
      lastRoomCode?: string;
      vehicleType?: VehicleType;
      vehicleName?: string;
      status?: Tenant['status'];
    }
  >;
  contractExtras?: Record<
    string,
    {
      rentalPrice?: number;
      status?: Contract['status'];
      note?: string;
      initialElectricReading?: number;
      initialWaterReading?: number;
    }
  >;
  invoiceExtras?: Record<
    string,
    {
      roomPrice?: number;
      fullMonthRoomPrice?: number;
      proRataDays?: number;
      proRataTotalDays?: number;
      electricMeterReset?: boolean;
      waterMeterReset?: boolean;
      waterBillingMode?: Invoice['waterBillingMode'];
      trashBillingMode?: Invoice['trashBillingMode'];
      occupantCount?: number;
      parkingCost?: number;
      parkingUnitFee?: number;
      parkingSummary?: string;
      hasWifi?: boolean;
      adjustments?: InvoiceAdjustment[];
      adjustmentTotal?: number;
      note?: string;
      paidAmount?: number;
      payments?: InvoicePaymentRecord[];
      dueDate?: string;
      isMeterPending?: boolean;
      createdAt?: string;
      pricedAt?: string;
      paidDate?: string;
      paymentMethod?: 'cash' | 'transfer';
    }
  >;
  maintenanceExtras?: Record<
    string,
    {
      description?: string;
      priority?: MaintenanceTicket['priority'];
      reportedDate?: string;
      completedDate?: string;
      syncedToFinance?: boolean;
      syncedToInvoiceId?: string;
    }
  >;
  cashflowExtras?: Record<
    string,
    {
      category?: string;
      description?: string;
      refPaymentId?: string;
      refContractId?: string;
      refRoomId?: string;
      refTicketId?: string;
      refBuildingBillId?: string;
      depositAction?: CashflowItem['depositAction'];
      createdAt?: number;
    }
  >;
  roomPriceLogs?: PriceChangeLog[];
  extraUtilities?: UtilityReading[];
  serviceExtras?: Record<
    string,
    {
      unit?: string;
      iconName?: string;
    }
  >;
}

function companionKey(uid: string): string {
  return `nhatroxanh_sb_companion_v1_${uid}`;
}

export function loadBrowserCompanion(uid: string): BrowserCompanionState {
  try {
    const raw = localStorage.getItem(companionKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as BrowserCompanionState) : {};
  } catch {
    return {};
  }
}

export function saveBrowserCompanion(uid: string, patch: Partial<BrowserCompanionState>): void {
  try {
    const prev = loadBrowserCompanion(uid);
    const next: BrowserCompanionState = { ...prev, ...patch };
    localStorage.setItem(companionKey(uid), JSON.stringify(next));
  } catch {
    // ignore browser storage quota errors
  }
}

export function updateCompanionMap<K extends keyof BrowserCompanionState>(
  uid: string,
  section: K,
  key: string,
  value: Record<string, any> | undefined
): void {
  try {
    const prev = loadBrowserCompanion(uid);
    const map = { ...((prev[section] as Record<string, any> | undefined) || {}) };
    if (value === undefined) {
      delete map[key];
    } else {
      map[key] = value;
    }
    saveBrowserCompanion(uid, { [section]: map } as Partial<BrowserCompanionState>);
  } catch {
    // ignore storage errors
  }
}

// ============================================================================
// Mapping & Formatting Helpers (VN SQL conventions <-> TypeScript domain types)
// ============================================================================

export function dbMonthToUiMonth(kyThang?: string | null): string {
  const raw = (kyThang || '').trim();
  const isoMatch = /^(\d{4})-(\d{1,2})$/.exec(raw);
  if (isoMatch) {
    return `${String(Number(isoMatch[2])).padStart(2, '0')}/${isoMatch[1]}`;
  }
  const vnMatch = /^(\d{1,2})\/(\d{4})$/.exec(raw);
  if (vnMatch) {
    return `${String(Number(vnMatch[1])).padStart(2, '0')}/${vnMatch[2]}`;
  }
  return getCurrentMonthYear();
}

export function uiMonthToDbMonth(uiMonth?: string | null): string {
  const raw = (uiMonth || '').trim();
  const vnMatch = /^(\d{1,2})\/(\d{4})$/.exec(raw);
  if (vnMatch) {
    return `${vnMatch[2]}-${String(Number(vnMatch[1])).padStart(2, '0')}`;
  }
  const isoMatch = /^(\d{4})-(\d{1,2})$/.exec(raw);
  if (isoMatch) {
    return `${isoMatch[1]}-${String(Number(isoMatch[2])).padStart(2, '0')}`;
  }
  const [m, y] = getCurrentMonthYear().split('/');
  return `${y}-${m}`;
}

export function toIsoDateOnly(input?: string | null): string {
  if (!input) return getTodayIso();
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = parseLocalDate(trimmed);
  if (!parsed) return getTodayIso();
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ensureEndDateAfterStartDate(startIso: string, endIso: string): string {
  if (endIso > startIso) return endIso;
  const start = parseLocalDate(startIso) || new Date();
  const nextDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const y = nextDay.getFullYear();
  const m = String(nextDay.getMonth() + 1).padStart(2, '0');
  const d = String(nextDay.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dbRoomStatusToUi(status?: string | null): RoomStatus {
  const s = (status || '').trim().toLowerCase();
  if (s === 'rented' || s.includes('đang thuê') || s.includes('dang thue') || s.includes('đã thuê')) {
    return 'rented';
  }
  if (s === 'maintenance' || s.includes('bảo trì') || s.includes('bao tri') || s.includes('sửa')) {
    return 'maintenance';
  }
  return 'available';
}

export function uiRoomStatusToDb(status: RoomStatus): string {
  if (status === 'rented') return 'Đang thuê';
  if (status === 'maintenance') return 'Bảo trì';
  return 'Trống';
}

export function dbInvoiceStatusToUi(status?: string | null): Invoice['status'] {
  const s = (status || '').trim().toLowerCase();
  if (s === 'paid' || s.includes('đã thu') || s.includes('da thu') || s.includes('đã thanh toán')) {
    return 'paid';
  }
  if (s === 'partial' || s.includes('1 phần') || s.includes('một phần')) {
    return 'partial';
  }
  if (s === 'overdue' || s.includes('quá hạn') || s.includes('qua han')) {
    return 'overdue';
  }
  return 'unpaid';
}

export function uiInvoiceStatusToDb(status: Invoice['status']): string {
  switch (status) {
    case 'paid':
      return 'Đã thu';
    case 'partial':
      return 'Thu 1 phần';
    case 'overdue':
      return 'Quá hạn';
    default:
      return 'Chưa thu';
  }
}

export function dbMaintenanceStatusToUi(status?: string | null): MaintenanceStatus {
  const s = (status || '').trim().toLowerCase();
  if (s === 'completed' || s.includes('hoàn tất') || s.includes('hoan tat') || s.includes('xong')) {
    return 'completed';
  }
  if (s === 'in_progress' || s.includes('đang xử lý') || s.includes('dang xu ly') || s.includes('đang sửa')) {
    return 'in_progress';
  }
  return 'open';
}

export function uiMaintenanceStatusToDb(status: MaintenanceStatus): string {
  switch (status) {
    case 'completed':
      return 'Hoàn tất';
    case 'in_progress':
      return 'Đang xử lý';
    default:
      return 'Mới báo';
  }
}

export function dbMaintenancePayerToUi(payer?: string | null): MaintenancePayer {
  const s = (payer || '').trim().toLowerCase();
  if (s === 'tenant' || s.includes('khách') || s.includes('khach')) {
    return 'tenant';
  }
  return 'landlord';
}

export function uiMaintenancePayerToDb(payer: MaintenancePayer): string {
  return payer === 'tenant' ? 'Khách thuê' : 'Chủ trọ';
}

export function dbCashflowTypeToUi(loaiPhieu?: string | null): {
  type: 'income' | 'expense';
  defaultCategory: string;
  depositAction?: CashflowItem['depositAction'];
} {
  const s = (loaiPhieu || '').trim().toLowerCase();
  if (s.includes('thu cọc') || s.includes('thu coc')) {
    return { type: 'income', defaultCategory: 'Tiền cọc', depositAction: 'collect' };
  }
  if (s.includes('hoàn cọc') || s.includes('hoan coc') || s.includes('trả cọc')) {
    return { type: 'expense', defaultCategory: 'Hoàn trả cọc', depositAction: 'refund' };
  }
  if (s.includes('khấu trừ') || s.includes('khau tru')) {
    return { type: 'income', defaultCategory: 'Khấu trừ đền bù cọc', depositAction: 'deduction' };
  }
  if (s === 'expense' || s === 'chi' || s.startsWith('chi ')) {
    return { type: 'expense', defaultCategory: 'Chi phí vận hành' };
  }
  return { type: 'income', defaultCategory: 'Tiền phòng' };
}

export function uiCashflowTypeToDb(item: Pick<CashflowItem, 'type' | 'depositAction'>): 'Thu' | 'Chi' {
  return item.type === 'expense' ? 'Chi' : 'Thu';
}

function inferServiceIcon(id: string, name: string): string {
  const n = (name || '').toLowerCase();
  const upperId = (id || '').toUpperCase();
  if (n.includes('giữ xe') || n.includes('gửi xe') || n.includes('xe')) return 'Bike';
  if (n.includes('wifi') || n.includes('internet')) return 'Wifi';
  if (n.includes('rác') || n.includes('rac') || n.includes('vệ sinh') || n.includes('ve sinh')) return 'Trash2';
  if (n.includes('điện') || n.includes('dien')) return 'Zap';
  if (n.includes('nước') || n.includes('nuoc')) return 'Droplets';
  if (upperId === 'DV01' || upperId === 'S1') return 'Zap';
  if (upperId === 'DV02' || upperId === 'S2') return 'Droplets';
  if (upperId === 'DV03' || upperId === 'S3') return 'Trash2';
  if (upperId === 'DV04' || upperId === 'S4') return 'Wifi';
  if (upperId === 'DV05' || upperId === 'S5') return 'Bike';
  return 'Wrench';
}

const FIXED_SERVICE_CACH_TINH_CANDIDATES = [
  'Theo phòng',
  'Cố định',
  'Phòng',
  'Đầu người'
] as const;

let cachedFixedServiceCachTinh: string = FIXED_SERVICE_CACH_TINH_CANDIDATES[0];

function dbServiceUnitToUi(cachTinh: string, name: string): string {
  const raw = (cachTinh || '').trim();
  const lower = raw.toLowerCase();
  const lowerName = (name || '').toLowerCase();
  if (
    lower.includes('công tơ') ||
    lower.includes('cong to') ||
    lower.includes('chỉ số') ||
    lower.includes('chi so')
  ) {
    if (lowerName.includes('điện') || lowerName.includes('dien')) return 'kWh';
    if (lowerName.includes('nước') || lowerName.includes('nuoc')) return 'm³';
    return 'Chỉ số';
  }
  if (lowerName.includes('xe')) return 'Xe/tháng';
  if (lowerName.includes('wifi') || lowerName.includes('internet')) return 'Phòng/tháng';
  if (lower.includes('người') || lower.includes('nguoi')) return 'Người/tháng';
  if (lower.includes('xe')) return 'Xe/tháng';
  if (lower.includes('phòng') || lower.includes('phong') || lower.includes('cố định') || lower.includes('co dinh')) {
    return 'Phòng/tháng';
  }
  return raw || 'Phòng/tháng';
}

function uiServiceUnitToDb(
  unit: string,
  name: string,
  fixedFallback: string = cachedFixedServiceCachTinh
): string {
  const lower = (unit || '').trim().toLowerCase();
  const lowerName = (name || '').toLowerCase();
  if (
    lower === 'kwh' ||
    lower === 'm³' ||
    lower === 'm3' ||
    lower.includes('công tơ') ||
    lower.includes('cong to') ||
    lower.includes('chỉ số') ||
    lower.includes('chi so')
  ) {
    return 'Công tơ';
  }
  if (lower.includes('người') || lower.includes('nguoi')) {
    return 'Đầu người';
  }
  if (
    lower.includes('phòng') ||
    lower.includes('phong') ||
    lower.includes('xe') ||
    lower.includes('cố định') ||
    lower.includes('co dinh')
  ) {
    return fixedFallback;
  }
  if (
    lowerName.includes('điện') ||
    lowerName.includes('dien') ||
    lowerName.includes('nước') ||
    lowerName.includes('nuoc')
  ) {
    return 'Công tơ';
  }
  return fixedFallback;
}

export function findServiceByRole(
  services: ServiceItem[],
  role: 'electric' | 'water' | 'wifi' | 'trash' | 'parking'
): ServiceItem | undefined {
  const byName = services.find((s) => {
    const n = (s.name || '').toLowerCase();
    if (role === 'parking') return n.includes('giữ xe') || n.includes('gửi xe') || n.includes('xe');
    if (role === 'electric') return (n.includes('điện') || n.includes('dien')) && !n.includes('xe');
    if (role === 'water') return n.includes('nước') || n.includes('nuoc');
    if (role === 'wifi') return n.includes('wifi') || n.includes('internet');
    return n.includes('rác') || n.includes('rac') || n.includes('vệ sinh') || n.includes('ve sinh');
  });
  if (byName) return byName;

  return services.find((s) => {
    const id = (s.id || '').toUpperCase();
    if (role === 'electric') return id === 'DV01' || id === 'S1';
    if (role === 'water') return id === 'DV02' || id === 'S2';
    if (role === 'trash') return id === 'DV03' || id === 'S3';
    if (role === 'wifi') return id === 'DV04' || id === 'S4';
    return id === 'DV05' || id === 'S5';
  });
}

export function shortDbId(prefix: string, seed?: number, maxLen = 10): string {
  const safePrefix = prefix
    .replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .slice(0, Math.max(1, maxLen - 4));
  const available = Math.max(4, maxLen - safePrefix.length);
  const randLen = available >= 6 ? 2 : 1;
  const timeLen = available - randLen;
  const ts36 = Math.floor(seed ?? Date.now())
    .toString(36)
    .toUpperCase();
  const timePart = ts36.slice(-timeLen).padStart(timeLen, '0');
  const randPart = Math.random()
    .toString(36)
    .slice(2, 2 + randLen)
    .toUpperCase()
    .padEnd(randLen, '0');
  return `${safePrefix}${timePart}${randPart}`.slice(0, maxLen);
}

export function makeInvoiceDbCode(monthUi: string, roomCode: string): string {
  const dbMonth = uiMonthToDbMonth(monthUi).replace('-', '');
  const cleanRoom = sanitizeRoomCode(roomCode).replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'P';
  return `HDN-${dbMonth}-${cleanRoom}`;
}

export function normalizeSettingsWithServices(
  rawSettings: Partial<BuildingSettings> | undefined,
  services: ServiceItem[]
): BuildingSettings {
  const base: BuildingSettings = {
    ...initialSettings,
    ...(rawSettings || {})
  };
  const elec = findServiceByRole(services, 'electric');
  const water = findServiceByRole(services, 'water');
  const wifi = findServiceByRole(services, 'wifi');
  const trash = findServiceByRole(services, 'trash');

  let waterBillingMode = base.waterBillingMode || 'meter';
  let waterRate = base.waterRate;
  let waterPerPersonRate = base.waterPerPersonRate ?? 100000;
  let waterPerRoomRate = base.waterPerRoomRate ?? 150000;

  if (water) {
    const unitLower = water.unit.toLowerCase();
    if (unitLower.includes('người')) {
      waterBillingMode = 'per_person';
      waterPerPersonRate = water.price;
    } else if (unitLower.includes('phòng')) {
      waterBillingMode = 'per_room';
      waterPerRoomRate = water.price;
    } else {
      waterBillingMode = 'meter';
      waterRate = water.price;
    }
  }

  let trashBillingMode = base.trashBillingMode || 'per_room';
  if (trash) {
    trashBillingMode = trash.unit.toLowerCase().includes('người') ? 'per_person' : 'per_room';
  }

  return {
    ...base,
    bankBin: base.bankBin || resolveBankBin(base.bankName),
    electricRate: elec ? elec.price : base.electricRate,
    waterRate,
    waterBillingMode,
    waterPerPersonRate,
    waterPerRoomRate,
    internetRate: wifi ? wifi.price : base.internetRate,
    trashRate: trash ? trash.price : base.trashRate,
    trashBillingMode,
    billingCloseDay: base.billingCloseDay ?? 25,
    defaultDueDay: base.defaultDueDay ?? 28
  };
}

// ============================================================================
// Full Read / Hydration from the 11 Supabase Tables
// ============================================================================

export interface LoadedSupabaseWorkspace {
  rooms: Room[];
  tenants: Tenant[];
  contracts: Contract[];
  invoices: Invoice[];
  utilities: UtilityReading[];
  cashflow: CashflowItem[];
  services: ServiceItem[];
  priceHistory: PriceChangeLog[];
  maintenance: MaintenanceTicket[];
  buildingBills: BuildingUtilityBill[];
  notifications: AppNotification[];
  settings: BuildingSettings;
  hasAnyRemoteRooms: boolean;
  hasRemoteServices: boolean;
  isInitialized: boolean;
  cleanedDuplicateCashflowCount?: number;
}

export async function loadAllFromSupabase(uid: string): Promise<LoadedSupabaseWorkspace> {
  const [
    phongRes,
    tienNghiRes,
    khachRes,
    hopDongRes,
    thamGiaRes,
    suCoRes,
    hoaDonRes,
    dichVuRes,
    suDungRes,
    lichSuRes,
    phieuRes
  ] = await Promise.all([
    supabase.from('phongtro').select('*'),
    supabase.from('tiennghiphong').select('*'),
    supabase.from('khachthue').select('*'),
    supabase.from('hopdong').select('*'),
    supabase.from('thamgia').select('*'),
    supabase.from('sucobaotri').select('*'),
    supabase.from('hoadon').select('*'),
    supabase.from('dichvu').select('*'),
    supabase.from('sudung').select('*'),
    supabase.from('lichsugia').select('*'),
    supabase.from('phieuthuchi').select('*')
  ]);

  const checkErr = (res: { error: any }, tbl: string) => {
    if (res.error) throw buildSupabaseError(res.error, SupabaseOperationType.SELECT, tbl);
  };
  checkErr(phongRes, 'phongtro');
  checkErr(tienNghiRes, 'tiennghiphong');
  checkErr(khachRes, 'khachthue');
  checkErr(hopDongRes, 'hopdong');
  checkErr(thamGiaRes, 'thamgia');
  checkErr(suCoRes, 'sucobaotri');
  checkErr(hoaDonRes, 'hoadon');
  checkErr(dichVuRes, 'dichvu');
  checkErr(suDungRes, 'sudung');
  checkErr(lichSuRes, 'lichsugia');
  checkErr(phieuRes, 'phieuthuchi');

  const dbRooms = (phongRes.data || []) as DbPhongTro[];
  const dbAmenities = (tienNghiRes.data || []) as DbTienNghiPhong[];
  const dbTenants = (khachRes.data || []) as DbKhachThue[];
  const dbContracts = (hopDongRes.data || []) as DbHopDong[];
  const dbThamGia = (thamGiaRes.data || []) as DbThamGia[];
  const dbSuCo = (suCoRes.data || []) as DbSuCoBaoTri[];
  const dbHoaDon = (hoaDonRes.data || []) as DbHoaDon[];
  const dbDichVu = (dichVuRes.data || []) as DbDichVu[];
  const dbSuDung = (suDungRes.data || []) as DbSuDung[];
  const dbLichSu = (lichSuRes.data || []) as DbLichSuGia[];
  const dbPhieu = (phieuRes.data || []) as DbPhieuThuChi[];

  const companion = loadBrowserCompanion(uid);
  const roomExtras = companion.roomExtras || {};
  const tenantExtras = companion.tenantExtras || {};
  const contractExtras = companion.contractExtras || {};
  const invoiceExtras = companion.invoiceExtras || {};
  const maintenanceExtras = companion.maintenanceExtras || {};
  const cashflowExtras = companion.cashflowExtras || {};
  const serviceExtras = companion.serviceExtras || {};

  // 1. Services & Settings
  const services: ServiceItem[] =
    dbDichVu.length > 0
      ? dbDichVu.map((dv) => ({
          id: dv.ma_dich_vu,
          name: dv.ten_dich_vu,
          price: Number(dv.don_gia) || 0,
          unit:
            serviceExtras[dv.ma_dich_vu]?.unit ||
            dbServiceUnitToUi(dv.cach_tinh, dv.ten_dich_vu),
          iconName:
            serviceExtras[dv.ma_dich_vu]?.iconName ||
            inferServiceIcon(dv.ma_dich_vu, dv.ten_dich_vu)
        }))
      : initialServices.map((s, idx) => ({ ...s, id: `DV0${idx + 1}` }));

  const settings = normalizeSettingsWithServices(companion.settings, services);

  // Index helpers
  const dbRoomByCode = new Map<string, DbPhongTro>();
  for (const r of dbRooms) dbRoomByCode.set(r.ma_phong, r);

  const amenitiesByRoom = new Map<string, string[]>();
  for (const a of dbAmenities) {
    const list = amenitiesByRoom.get(a.ma_phong) || [];
    if (a.tien_nghi && !list.includes(a.tien_nghi)) list.push(a.tien_nghi);
    amenitiesByRoom.set(a.ma_phong, list);
  }

  const dbTenantById = new Map<string, DbKhachThue>();
  for (const t of dbTenants) dbTenantById.set(t.ma_khach, t);

  const thamGiaByContract = new Map<string, DbThamGia[]>();
  const thamGiaByTenant = new Map<string, DbThamGia[]>();
  for (const tg of dbThamGia) {
    const cList = thamGiaByContract.get(tg.so_hop_dong) || [];
    cList.push(tg);
    thamGiaByContract.set(tg.so_hop_dong, cList);

    const tList = thamGiaByTenant.get(tg.ma_khach) || [];
    tList.push(tg);
    thamGiaByTenant.set(tg.ma_khach, tList);
  }

  // Group contracts per room to determine which contract is latest
  const contractsByRoom = new Map<string, DbHopDong[]>();
  for (const hd of dbContracts) {
    const list = contractsByRoom.get(hd.ma_phong) || [];
    list.push(hd);
    contractsByRoom.set(hd.ma_phong, list);
  }
  const latestContractCodeByRoom = new Map<string, string>();
  for (const [maPhong, list] of contractsByRoom.entries()) {
    list.sort((a, b) => {
      const endDiff = (parseLocalDate(b.ngay_ket_thuc)?.getTime() || 0) - (parseLocalDate(a.ngay_ket_thuc)?.getTime() || 0);
      if (endDiff !== 0) return endDiff;
      return (parseLocalDate(b.ngay_bat_dau)?.getTime() || 0) - (parseLocalDate(a.ngay_bat_dau)?.getTime() || 0);
    });
    if (list[0]) latestContractCodeByRoom.set(maPhong, list[0].so_hop_dong);
  }

  // 2. Contracts
  const contracts: Contract[] = dbContracts.map((hd) => {
    const dbRoom = dbRoomByCode.get(hd.ma_phong);
    const roomStatus = dbRoom ? dbRoomStatusToUi(dbRoom.trang_thai) : 'available';
    const participants = thamGiaByContract.get(hd.so_hop_dong) || [];
    const primaryLink =
      participants.find((p) => p.vai_tro.toLowerCase().includes('chính') || p.vai_tro.toLowerCase() === 'primary') ||
      participants[0];
    const primaryTenant = primaryLink ? dbTenantById.get(primaryLink.ma_khach) : undefined;
    const extra = contractExtras[hd.so_hop_dong];

    const isLatestForRoom = latestContractCodeByRoom.get(hd.ma_phong) === hd.so_hop_dong;
    const daysLeft = getDaysRemaining(hd.ngay_ket_thuc);

    let status: Contract['status'];
    if (extra?.status === 'expired') {
      status = 'expired';
    } else if (roomStatus !== 'rented' || !isLatestForRoom) {
      status = 'expired';
    } else if (daysLeft <= 30) {
      status = 'expiring';
    } else {
      status = 'active';
    }

    return {
      id: hd.so_hop_dong,
      contractCode: hd.so_hop_dong,
      roomId: hd.ma_phong,
      roomCode: hd.ma_phong,
      tenantId: primaryTenant?.ma_khach || primaryLink?.ma_khach || '',
      tenantName: primaryTenant?.ho_ten || 'Khách thuê',
      startDate: toIsoDateOnly(hd.ngay_bat_dau),
      endDate: toIsoDateOnly(hd.ngay_ket_thuc),
      rentalPrice: extra?.rentalPrice ?? (Number(dbRoom?.gia_thue) || 0),
      deposit: Number(hd.tien_coc) || 0,
      status,
      note: extra?.note,
      initialElectricReading: extra?.initialElectricReading,
      initialWaterReading: extra?.initialWaterReading
    };
  });

  const contractByCode = new Map<string, Contract>();
  for (const c of contracts) contractByCode.set(c.id, c);

  const activeContractByRoom = new Map<string, Contract>();
  for (const c of contracts) {
    if (c.status !== 'expired') {
      activeContractByRoom.set(c.roomId, c);
    }
  }

  // 3. Rooms
  const rooms: Room[] = dbRooms
    .map((r) => {
      const extra = roomExtras[r.ma_phong];
      const activeContract = activeContractByRoom.get(r.ma_phong);
      const status = dbRoomStatusToUi(r.trang_thai);

      return {
        id: r.ma_phong,
        code: r.ma_phong,
        name: r.ten_phong,
        price: Number(r.gia_thue) || 0,
        status,
        tenantId: status === 'rented' ? activeContract?.tenantId || undefined : undefined,
        tenantName: status === 'rented' ? activeContract?.tenantName || undefined : undefined,
        floor: Number(r.tang) || 1,
        area: Number(r.dien_tich) || 20,
        maxOccupants: extra?.maxOccupants ?? 2,
        deposit: activeContract?.deposit ?? extra?.deposit ?? (Number(r.gia_thue) || 0),
        amenities: amenitiesByRoom.get(r.ma_phong) || [],
        note: extra?.note,
        initialElectricReading: extra?.initialElectricReading,
        initialWaterReading: extra?.initialWaterReading
      };
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.code.localeCompare(b.code, 'vi');
    });

  const roomById = new Map<string, Room>();
  for (const r of rooms) roomById.set(r.id, r);

  // 4. Tenants (Active vs Archived reconstructed from thamgia + hopdong)
  const tenants: Tenant[] = dbTenants.map((kt) => {
    const extra = tenantExtras[kt.ma_khach];
    const links = thamGiaByTenant.get(kt.ma_khach) || [];

    const linkedContracts = links
      .map((l) => ({
        link: l,
        contract: contractByCode.get(l.so_hop_dong)
      }))
      .filter((x): x is { link: DbThamGia; contract: Contract } => Boolean(x.contract))
      .sort(
        (a, b) =>
          (parseLocalDate(b.contract.endDate)?.getTime() || 0) -
          (parseLocalDate(a.contract.endDate)?.getTime() || 0)
      );

    const activeMatch = linkedContracts.find(
      (x) => x.contract.status !== 'expired' && roomById.get(x.contract.roomId)?.status === 'rented'
    );
    const latestMatch = activeMatch || linkedContracts[0];

    const plate = kt.bien_so_xe?.trim() || undefined;
    const inferredVehicleType: VehicleType =
      extra?.vehicleType || (plate ? 'motorbike' : 'none');

    if (activeMatch && extra?.status !== 'ended') {
      const isPrimary =
        activeMatch.link.vai_tro.toLowerCase().includes('chính') ||
        activeMatch.link.vai_tro.toLowerCase() === 'primary';
      return {
        id: kt.ma_khach,
        name: kt.ho_ten,
        phone: kt.so_dien_thoai || '',
        idCard: kt.cccd || '',
        email: extra?.email,
        roomId: activeMatch.contract.roomId,
        roomCode: activeMatch.contract.roomCode,
        startDate: activeMatch.contract.startDate,
        deposit: isPrimary ? activeMatch.contract.deposit : 0,
        hometown: kt.que_quan || undefined,
        isPrimary,
        vehicleType: inferredVehicleType,
        vehicleName: extra?.vehicleName,
        plateNumber: plate,
        status: extra?.status === 'temporary' ? 'temporary' : 'active'
      };
    }

    // Past / checked-out tenant -> separated into 1-year Archive
    return {
      id: kt.ma_khach,
      name: kt.ho_ten,
      phone: kt.so_dien_thoai || '',
      idCard: kt.cccd || '',
      email: extra?.email,
      roomId: undefined,
      roomCode: undefined,
      lastRoomCode: extra?.lastRoomCode || latestMatch?.contract.roomCode,
      startDate: extra?.startDate || latestMatch?.contract.startDate || getTodayIso(),
      endDate: extra?.endDate || latestMatch?.contract.endDate || getTodayIso(),
      deposit: latestMatch?.contract.deposit || 0,
      hometown: kt.que_quan || undefined,
      isPrimary: false,
      vehicleType: inferredVehicleType,
      vehicleName: extra?.vehicleName,
      plateNumber: plate,
      status: 'ended'
    };
  });

  // 5. Invoices & Utility Readings (hoadon + sudung)
  const suDungByInvoice = new Map<string, DbSuDung[]>();
  for (const sd of dbSuDung) {
    const list = suDungByInvoice.get(sd.ma_hoa_don) || [];
    list.push(sd);
    suDungByInvoice.set(sd.ma_hoa_don, list);
  }

  const serviceById = new Map<string, ServiceItem>();
  for (const s of services) serviceById.set(s.id, s);

  const elecService = findServiceByRole(services, 'electric');
  const waterService = findServiceByRole(services, 'water');
  const wifiService = findServiceByRole(services, 'wifi');
  const trashService = findServiceByRole(services, 'trash');
  const parkingService = findServiceByRole(services, 'parking');

  const invoices: Invoice[] = dbHoaDon.map((hd) => {
    const contract = contractByCode.get(hd.so_hop_dong);
    const room = contract ? roomById.get(contract.roomId) : undefined;
    const extra = invoiceExtras[hd.ma_hoa_don];
    const uiMonth = dbMonthToUiMonth(hd.ky_thang);
    const sdList = suDungByInvoice.get(hd.ma_hoa_don) || [];

    const findLockedRate = (svc?: ServiceItem): number | undefined => {
      if (!svc) return undefined;
      const hit = sdList.find((sd) => sd.ma_dich_vu === svc.id);
      return hit !== undefined ? Number(hit.don_gia_chot) : undefined;
    };

    const participantsCount = Math.max(
      1,
      extra?.occupantCount ?? (thamGiaByContract.get(hd.so_hop_dong)?.length || 1)
    );

    const oldElectric = Number(hd.dien_cu) || 0;
    const newElectric = Number(hd.dien_moi) || 0;
    const oldWater = Number(hd.nuoc_cu) || 0;
    const newWater = Number(hd.nuoc_moi) || 0;

    const electricUsage = Math.max(0, Number((newElectric - oldElectric).toFixed(1)));
    const electricRate = findLockedRate(elecService) ?? settings.electricRate;
    const electricCost = Math.round(electricUsage * electricRate);

    const waterBillingMode = extra?.waterBillingMode || settings.waterBillingMode || 'meter';
    const lockedWaterRate = findLockedRate(waterService);
    let waterUsage = 0;
    let waterRate = lockedWaterRate ?? settings.waterRate;
    let waterCost = 0;

    if (waterBillingMode === 'per_person') {
      waterUsage = participantsCount;
      waterRate = lockedWaterRate ?? (settings.waterPerPersonRate ?? 100000);
      waterCost = Math.round(participantsCount * waterRate);
    } else if (waterBillingMode === 'per_room') {
      waterUsage = 1;
      waterRate = lockedWaterRate ?? (settings.waterPerRoomRate ?? 150000);
      waterCost = Math.round(waterRate);
    } else {
      waterUsage = Math.max(0, Number((newWater - oldWater).toFixed(1)));
      waterRate = lockedWaterRate ?? settings.waterRate;
      waterCost = Math.round(waterUsage * waterRate);
    }

    const lockedWifi = findLockedRate(wifiService);
    const hasWifi =
      extra?.hasWifi ??
      (lockedWifi !== undefined
        ? lockedWifi > 0
        : room
        ? room.amenities.some((a) => a.toLowerCase().includes('wifi'))
        : false);
    const wifiRate = lockedWifi ?? settings.internetRate;
    const wifiCost = hasWifi ? wifiRate : 0;

    const trashBillingMode = extra?.trashBillingMode || settings.trashBillingMode || 'per_room';
    const lockedTrash = findLockedRate(trashService);
    const trashRate = lockedTrash ?? settings.trashRate;
    const trashCost =
      lockedTrash !== undefined || trashRate > 0
        ? trashBillingMode === 'per_person'
          ? Math.round(trashRate * participantsCount)
          : Math.round(trashRate)
        : 0;

    const lockedParking = findLockedRate(parkingService);
    const parkingUnitFee = extra?.parkingUnitFee ?? lockedParking ?? parkingService?.price ?? 100000;
    const parkingCost = extra?.parkingCost ?? 0;

    const serviceCost = wifiCost + trashCost + parkingCost;
    const roomPrice = extra?.roomPrice ?? room?.price ?? contract?.rentalPrice ?? 0;
    const total = Number(hd.tong_tien) || Math.max(0, roomPrice + electricCost + waterCost + serviceCost);
    const status = dbInvoiceStatusToUi(hd.trang_thai_thu);
    const paidAmount =
      status === 'paid'
        ? total
        : extra?.paidAmount !== undefined
        ? extra.paidAmount
        : 0;

    // Infer pending meter state if extra explicitly marks it OR readings are both 0 while unpaid
    const isMeterPending =
      extra?.isMeterPending !== undefined
        ? extra.isMeterPending
        : status !== 'paid' && oldElectric === 0 && newElectric === 0 && oldWater === 0 && newWater === 0;

    return {
      id: hd.ma_hoa_don,
      invoiceCode: hd.ma_hoa_don,
      roomId: room?.id || contract?.roomId || '',
      roomCode: room?.name || (contract ? `Phòng ${contract.roomCode}` : hd.so_hop_dong),
      tenantName: contract?.tenantName || 'Khách thuê',
      month: uiMonth,
      roomPrice,
      fullMonthRoomPrice: extra?.fullMonthRoomPrice,
      proRataDays: extra?.proRataDays,
      proRataTotalDays: extra?.proRataTotalDays,
      electricCost,
      electricUsage,
      electricRate,
      oldElectric,
      newElectric,
      electricMeterReset: extra?.electricMeterReset,
      waterCost,
      waterUsage,
      waterRate,
      oldWater,
      newWater,
      waterMeterReset: extra?.waterMeterReset,
      waterBillingMode,
      occupantCount: participantsCount,
      serviceCost,
      wifiCost,
      wifiRate,
      hasWifi,
      parkingCost,
      parkingUnitFee,
      parkingSummary: extra?.parkingSummary,
      trashCost,
      trashRate,
      trashBillingMode,
      adjustments: extra?.adjustments,
      adjustmentTotal: extra?.adjustmentTotal,
      note: extra?.note,
      total,
      paidAmount,
      payments: extra?.payments,
      dueDate: extra?.dueDate || getDefaultDueDateForMonth(uiMonth, settings.defaultDueDay || 28),
      status,
      isMeterPending,
      createdAt: extra?.createdAt,
      pricedAt: extra?.pricedAt,
      paidDate: extra?.paidDate,
      paymentMethod: extra?.paymentMethod
    };
  });

  // Reconstruct UtilityReadings from non-pending hoadon rows + any extra local utility readings
  const utilityMap = new Map<string, UtilityReading>();
  for (const inv of invoices) {
    if (inv.isMeterPending) continue;
    const room = roomById.get(inv.roomId);
    const uKey = `${inv.roomId}_${inv.month}`;
    utilityMap.set(uKey, {
      id: `u_${inv.id}`,
      roomId: inv.roomId,
      roomCode: room?.code || inv.roomId,
      month: inv.month,
      oldElectric: inv.oldElectric ?? 0,
      newElectric: inv.newElectric ?? 0,
      oldWater: inv.oldWater ?? 0,
      newWater: inv.newWater ?? 0,
      electricMeterReset: inv.electricMeterReset,
      waterMeterReset: inv.waterMeterReset,
      recordedDate: inv.createdAt || formatDateVN(getTodayIso()),
      isBilled: true,
      invoiceId: inv.id
    });
  }
  for (const extraU of companion.extraUtilities || []) {
    const uKey = `${extraU.roomId}_${extraU.month}`;
    if (!utilityMap.has(uKey)) {
      utilityMap.set(uKey, extraU);
    }
  }
  const utilities = Array.from(utilityMap.values());

  // 6. Price History (lichsugia + browser room price logs)
  const servicePriceLogs: PriceChangeLog[] = dbLichSu.map((ls) => {
    const svc = serviceById.get(ls.ma_dich_vu);
    const isoDate = toIsoDateOnly(ls.ngay_ap_dung);
    return {
      id: ls.ma_lich_su,
      targetType: 'service',
      targetId: ls.ma_dich_vu,
      targetName: svc?.name || ls.ma_dich_vu,
      unit: svc?.unit || 'Đơn vị',
      oldPrice: Number(ls.gia_cu) || 0,
      newPrice: Number(ls.gia_moi) || 0,
      effectiveAt: formatDateVN(isoDate),
      isoTimestamp: `${isoDate}T00:00:00.000Z`,
      source: 'services'
    };
  });
  const priceHistory = [...servicePriceLogs, ...(companion.roomPriceLogs || [])].sort((a, b) =>
    (b.isoTimestamp || '').localeCompare(a.isoTimestamp || '')
  );

  // 7. Maintenance Tickets (sucobaotri)
  const maintenance: MaintenanceTicket[] = dbSuCo
    .map((sc) => {
      const room = roomById.get(sc.ma_phong);
      const extra = maintenanceExtras[sc.ma_su_co];
      return {
        id: sc.ma_su_co,
        roomId: sc.ma_phong,
        roomCode: sc.ma_phong,
        roomName: room?.name || `Phòng ${sc.ma_phong}`,
        title: sc.tieu_de,
        description: extra?.description,
        priority: extra?.priority || 'medium',
        status: dbMaintenanceStatusToUi(sc.trang_thai),
        cost: Number(sc.chi_phi) || 0,
        payer: dbMaintenancePayerToUi(sc.ben_chiu_chi_phi),
        reportedDate: extra?.reportedDate || getTodayIso(),
        completedDate: extra?.completedDate,
        syncedToFinance: extra?.syncedToFinance,
        syncedToInvoiceId: extra?.syncedToInvoiceId
      };
    })
    .sort((a, b) => (b.reportedDate || '').localeCompare(a.reportedDate || ''));

  // 8. Cashflow Ledger (phieuthuchi) + Smart SQL Cross-Reconciliation
  const invoiceById = new Map<string, Invoice>();
  for (const inv of invoices) invoiceById.set(inv.id, inv);

  let cashflow: CashflowItem[] = dbPhieu
    .map((p) => {
      const parsedType = dbCashflowTypeToUi(p.loai_phieu);
      const extra = cashflowExtras[p.ma_phieu];
      const linkedInv = p.ma_hoa_don ? invoiceById.get(p.ma_hoa_don) : undefined;

      const defaultDescription = linkedInv
        ? `Thu hóa đơn ${linkedInv.invoiceCode} - ${linkedInv.roomCode} (tháng ${linkedInv.month})`
        : parsedType.depositAction === 'collect'
        ? `Thu tiền đặt cọc (${p.ma_phieu})`
        : parsedType.depositAction === 'refund'
        ? `Hoàn trả tiền đặt cọc (${p.ma_phieu})`
        : `${p.loai_phieu} (${p.ma_phieu})`;

      return {
        id: p.ma_phieu,
        type: parsedType.type,
        category: extra?.category || parsedType.defaultCategory,
        amount: Number(p.so_tien) || 0,
        date: toIsoDateOnly(p.ngay_giao_dich),
        description: extra?.description || defaultDescription,
        refInvoiceId: p.ma_hoa_don || undefined,
        refPaymentId: extra?.refPaymentId,
        refContractId: extra?.refContractId,
        refRoomId: extra?.refRoomId || linkedInv?.roomId,
        refTicketId: extra?.refTicketId,
        refBuildingBillId: extra?.refBuildingBillId,
        depositAction: extra?.depositAction ?? parsedType.depositAction,
        createdAt: extra?.createdAt
      };
    })
    .sort(sortCashflowDesc);

  // 8a. Smart Reconciliation: Maintenance (sucobaotri) <-> Expense Vouchers (phieuthuchi)
  // Reconstructs syncedToFinance, repair voucher category/description, and removes duplicate repair vouchers
  const landlordRepairTickets = maintenance
    .filter((t) => t.payer === 'landlord' && t.cost > 0)
    .sort((a, b) => {
      // Completed and previously-synced tickets get priority for pairing
      const aDone = a.status === 'completed' ? 1 : 0;
      const bDone = b.status === 'completed' ? 1 : 0;
      if (aDone !== bDone) return bDone - aDone;
      const aSynced = a.syncedToFinance ? 1 : 0;
      const bSynced = b.syncedToFinance ? 1 : 0;
      if (aSynced !== bSynced) return bSynced - aSynced;
      return (a.reportedDate || '').localeCompare(b.reportedDate || '');
    });

  const ticketById = new Map<string, MaintenanceTicket>();
  for (const t of maintenance) ticketById.set(t.id, t);

  const isRepairCandidateExpense = (cf: CashflowItem): boolean => {
    if (cf.type !== 'expense') return false;
    if (cf.refInvoiceId) return false;
    if (cf.refBuildingBillId) return false;
    if (cf.depositAction === 'refund') return false;
    const extra = cashflowExtras[cf.id];
    if (extra?.refTicketId) return true;
    if (
      extra?.category &&
      extra.category !== 'Bảo trì sửa chữa' &&
      extra.category !== 'Chi phí vận hành'
    ) {
      return false;
    }
    return true;
  };

  const sortCanonicalOldestFirst = (a: CashflowItem, b: CashflowItem): number => {
    const dateDiff = (a.date || '').localeCompare(b.date || '');
    if (dateDiff !== 0) return dateDiff;
    const aTs = a.createdAt ?? Number.MAX_SAFE_INTEGER;
    const bTs = b.createdAt ?? Number.MAX_SAFE_INTEGER;
    if (aTs !== bTs) return aTs - bTs;
    return a.id.localeCompare(b.id);
  };

  const canonicalCashflowByTicket = new Map<string, CashflowItem>();
  const claimedCashflowIds = new Set<string>();
  const duplicateCashflowIds = new Set<string>();

  // Pass 1: Explicit refTicketId matches from companion store
  const explicitByTicket = new Map<string, CashflowItem[]>();
  for (const cf of cashflow) {
    if (cf.type === 'expense' && cf.refTicketId && ticketById.has(cf.refTicketId)) {
      const list = explicitByTicket.get(cf.refTicketId) || [];
      list.push(cf);
      explicitByTicket.set(cf.refTicketId, list);
    }
  }
  for (const [ticketId, list] of explicitByTicket.entries()) {
    const sorted = [...list].sort(sortCanonicalOldestFirst);
    const keep = sorted[0];
    canonicalCashflowByTicket.set(ticketId, keep);
    claimedCashflowIds.add(keep.id);
    for (let i = 1; i < sorted.length; i += 1) {
      duplicateCashflowIds.add(sorted[i].id);
      claimedCashflowIds.add(sorted[i].id);
    }
  }

  // Pass 2: Match remaining landlord repair tickets to unlinked candidate Chi vouchers by exact cost
  const unlinkedRepairCandidates = cashflow
    .filter((cf) => !claimedCashflowIds.has(cf.id) && isRepairCandidateExpense(cf))
    .sort(sortCanonicalOldestFirst);

  for (const ticket of landlordRepairTickets) {
    if (canonicalCashflowByTicket.has(ticket.id)) continue;

    // Prefer voucher matching roomId (if available), otherwise oldest matching cost
    let matchIdx = unlinkedRepairCandidates.findIndex(
      (cf) =>
        !claimedCashflowIds.has(cf.id) &&
        cf.amount === ticket.cost &&
        cf.refRoomId === ticket.roomId
    );
    if (matchIdx < 0) {
      matchIdx = unlinkedRepairCandidates.findIndex(
        (cf) => !claimedCashflowIds.has(cf.id) && cf.amount === ticket.cost
      );
    }

    if (matchIdx >= 0) {
      const matched = unlinkedRepairCandidates[matchIdx];
      canonicalCashflowByTicket.set(ticket.id, matched);
      claimedCashflowIds.add(matched.id);
    }
  }

  // Pass 3: Detect & collect leftover duplicate repair Chi rows (e.g. created on earlier sessions/origins)
  const matchedRepairCosts = new Set<number>();
  for (const [ticketId] of canonicalCashflowByTicket.entries()) {
    const t = ticketById.get(ticketId);
    if (t && t.cost > 0) matchedRepairCosts.add(t.cost);
  }
  const unmatchedLandlordCosts = new Set<number>();
  for (const t of landlordRepairTickets) {
    if (!canonicalCashflowByTicket.has(t.id)) {
      unmatchedLandlordCosts.add(t.cost);
    }
  }

  for (const cf of unlinkedRepairCandidates) {
    if (claimedCashflowIds.has(cf.id)) continue;
    if (!matchedRepairCosts.has(cf.amount)) continue;
    if (unmatchedLandlordCosts.has(cf.amount)) continue;

    const extra = cashflowExtras[cf.id];
    const isUnlabeledOrRepair =
      !extra ||
      extra.category === 'Bảo trì sửa chữa' ||
      Boolean(extra.refTicketId);

    if (isUnlabeledOrRepair) {
      duplicateCashflowIds.add(cf.id);
      claimedCashflowIds.add(cf.id);
    }
  }

  // Apply matched ticket <-> cashflow enrichment
  const enrichedCashflowById = new Map<string, CashflowItem>();
  for (const [ticketId, cf] of canonicalCashflowByTicket.entries()) {
    const ticket = ticketById.get(ticketId);
    if (!ticket) continue;
    ticket.syncedToFinance = true;
    if (ticket.status === 'completed' && !ticket.completedDate) {
      ticket.completedDate = cf.date;
    }

    const extra = cashflowExtras[cf.id];
    const isGenericCat = !extra?.category || extra.category === 'Chi phí vận hành';
    const isGenericDesc = !extra?.description || /^Chi\s*\(/i.test(extra.description);
    enrichedCashflowById.set(cf.id, {
      ...cf,
      category: isGenericCat ? 'Bảo trì sửa chữa' : cf.category,
      description: isGenericDesc
        ? `Sửa chữa ${ticket.roomName} (${ticket.roomCode}): ${ticket.title}`
        : cf.description,
      refTicketId: ticket.id,
      refRoomId: cf.refRoomId || ticket.roomId
    });
  }

  // Also restore syncedToInvoiceId if a tenant-paid ticket adjustment exists on a room invoice
  for (const ticket of maintenance) {
    if (ticket.payer === 'tenant' && ticket.cost > 0 && !ticket.syncedToInvoiceId) {
      const matchedInv = invoices.find(
        (inv) =>
          inv.roomId === ticket.roomId &&
          inv.adjustments?.some(
            (adj) => adj.amount === ticket.cost && adj.label.includes(ticket.title)
          )
      );
      if (matchedInv) {
        ticket.syncedToInvoiceId = matchedInv.id;
      }
    }
  }

  // 8b. Smart Reconciliation: Unlinked Income Vouchers <-> Contract Security Deposits (hopdong.tien_coc)
  const usedContractDepositIds = new Set<string>();
  for (const cf of cashflow) {
    if (cf.depositAction === 'collect' && cf.refContractId) {
      usedContractDepositIds.add(cf.refContractId);
    }
  }
  const depositContracts = contracts.filter((c) => c.deposit > 0);

  cashflow = cashflow
    .filter((cf) => !duplicateCashflowIds.has(cf.id))
    .map((cf) => {
      const enriched = enrichedCashflowById.get(cf.id);
      if (enriched) return enriched;

      // Classify unlinked 'Thu' matching a contract deposit into Quỹ tiền cọc when browser companion is absent
      if (
        cf.type === 'income' &&
        !cf.refInvoiceId &&
        !cf.depositAction &&
        (!cashflowExtras[cf.id]?.category || cashflowExtras[cf.id]?.category === 'Tiền phòng')
      ) {
        const cfTime = parseLocalDate(cf.date)?.getTime() || 0;
        const candidateContracts = depositContracts
          .filter((c) => !usedContractDepositIds.has(c.id) && c.deposit === cf.amount)
          .sort((a, b) => {
            const diffA = Math.abs((parseLocalDate(a.startDate)?.getTime() || 0) - cfTime);
            const diffB = Math.abs((parseLocalDate(b.startDate)?.getTime() || 0) - cfTime);
            return diffA - diffB;
          });

        const matchedContract = candidateContracts[0];
        if (matchedContract) {
          usedContractDepositIds.add(matchedContract.id);
          const room = roomById.get(matchedContract.roomId);
          const extra = cashflowExtras[cf.id];
          const isGenericDesc = !extra?.description || /^Thu\s*\(/i.test(extra.description);
          return {
            ...cf,
            category: 'Tiền cọc',
            depositAction: 'collect' as const,
            refContractId: matchedContract.id,
            refRoomId: matchedContract.roomId,
            description: isGenericDesc
              ? `Thu tiền đặt cọc ${room?.name || `Phòng ${matchedContract.roomCode}`} (${matchedContract.roomCode}) - ${matchedContract.tenantName}`
              : cf.description
          };
        }
      }

      return cf;
    })
    .sort(sortCashflowDesc);

  // Persist deduplication & reconstructed metadata back to Supabase + companion store
  const duplicateIdsList = Array.from(duplicateCashflowIds);
  if (duplicateIdsList.length > 0) {
    try {
      await deleteCashflowFromSupabase(uid, duplicateIdsList);
    } catch {
      // Keep UI state deduplicated even if transient delete fails
    }
  }

  // Sync reconstructed maintenance & cashflow companion links locally so subsequent actions stay consistent
  const nextMaintenanceExtras: NonNullable<BrowserCompanionState['maintenanceExtras']> = {
    ...maintenanceExtras
  };
  for (const t of maintenance) {
    if (t.syncedToFinance || t.syncedToInvoiceId || t.completedDate) {
      nextMaintenanceExtras[t.id] = {
        ...(nextMaintenanceExtras[t.id] || {}),
        description: t.description,
        priority: t.priority,
        reportedDate: t.reportedDate,
        completedDate: t.completedDate,
        syncedToFinance: t.syncedToFinance,
        syncedToInvoiceId: t.syncedToInvoiceId
      };
    }
  }
  const nextCashflowExtras: NonNullable<BrowserCompanionState['cashflowExtras']> = {
    ...cashflowExtras
  };
  for (const id of duplicateIdsList) {
    delete nextCashflowExtras[id];
  }
  for (const cf of cashflow) {
    if (cf.refTicketId || cf.depositAction === 'collect') {
      nextCashflowExtras[cf.id] = {
        ...(nextCashflowExtras[cf.id] || {}),
        category: cf.category,
        description: cf.description,
        refPaymentId: cf.refPaymentId,
        refContractId: cf.refContractId,
        refRoomId: cf.refRoomId,
        refTicketId: cf.refTicketId,
        refBuildingBillId: cf.refBuildingBillId,
        depositAction: cf.depositAction,
        createdAt: cf.createdAt
      };
    }
  }
  saveBrowserCompanion(uid, {
    maintenanceExtras: nextMaintenanceExtras,
    cashflowExtras: nextCashflowExtras
  });

  const hasAnyRemoteRooms = dbRooms.length > 0;
  const hasRemoteServices = dbDichVu.length > 0;
  const isInitialized = true;

  return {
    rooms,
    tenants,
    contracts,
    invoices,
    utilities,
    cashflow,
    services,
    priceHistory,
    maintenance,
    buildingBills: companion.buildingBills || [],
    notifications: companion.notifications || [],
    settings,
    hasAnyRemoteRooms,
    hasRemoteServices,
    isInitialized,
    cleanedDuplicateCashflowCount: duplicateIdsList.length
  };
}

// ============================================================================
// Targeted FK-Safe CRUD Operations on Supabase
// ============================================================================

export async function upsertRoomToSupabase(uid: string, room: Room): Promise<void> {
  const maPhong = room.id.slice(0, 10);
  const row: DbPhongTro = {
    ma_phong: maPhong,
    ten_phong: room.name,
    gia_thue: Math.max(0, Math.round(Number(room.price) || 0)),
    tang: Math.max(1, Math.round(Number(room.floor) || 1)),
    dien_tich: Math.max(1, Number(room.area) || 20),
    trang_thai: uiRoomStatusToDb(room.status)
  };

  const { error: roomErr } = await supabase
    .from('phongtro')
    .upsert(row, { onConflict: 'ma_phong' });
  if (roomErr) throw buildSupabaseError(roomErr, SupabaseOperationType.UPSERT, 'phongtro');

  // Replace amenities for this room cleanly
  const { error: delAmenErr } = await supabase
    .from('tiennghiphong')
    .delete()
    .eq('ma_phong', maPhong);
  if (delAmenErr) {
    throw buildSupabaseError(delAmenErr, SupabaseOperationType.DELETE, 'tiennghiphong');
  }

  const uniqueAmenities = Array.from(
    new Set((room.amenities || []).map((a) => a.trim()).filter(Boolean))
  );
  if (uniqueAmenities.length > 0) {
    const amenRows: DbTienNghiPhong[] = uniqueAmenities.map((tien_nghi) => ({
      ma_phong: maPhong,
      tien_nghi
    }));
    const { error: insAmenErr } = await supabase.from('tiennghiphong').insert(amenRows);
    if (insAmenErr) {
      throw buildSupabaseError(insAmenErr, SupabaseOperationType.INSERT, 'tiennghiphong');
    }
  }

  updateCompanionMap(uid, 'roomExtras', maPhong, {
    maxOccupants: room.maxOccupants,
    deposit: room.deposit,
    note: room.note,
    initialElectricReading: room.initialElectricReading,
    initialWaterReading: room.initialWaterReading
  });
}

export async function deleteRoomFromSupabase(
  uid: string,
  maPhong: string,
  relatedContracts: Contract[],
  relatedInvoices: Invoice[]
): Promise<void> {
  const invoiceIds = relatedInvoices.map((i) => i.id);
  const contractIds = relatedContracts.map((c) => c.id);

  // Strict child -> parent FK deletion order
  if (invoiceIds.length > 0) {
    const { error: ptcErr } = await supabase
      .from('phieuthuchi')
      .update({ ma_hoa_don: null })
      .in('ma_hoa_don', invoiceIds);
    if (ptcErr) throw buildSupabaseError(ptcErr, SupabaseOperationType.UPDATE, 'phieuthuchi');

    const { error: sdErr } = await supabase
      .from('sudung')
      .delete()
      .in('ma_hoa_don', invoiceIds);
    if (sdErr) throw buildSupabaseError(sdErr, SupabaseOperationType.DELETE, 'sudung');

    const { error: hdErr } = await supabase
      .from('hoadon')
      .delete()
      .in('ma_hoa_don', invoiceIds);
    if (hdErr) throw buildSupabaseError(hdErr, SupabaseOperationType.DELETE, 'hoadon');
  }

  if (contractIds.length > 0) {
    // Also clean any invoice rows tied directly to those contracts in DB
    const { data: dbInvs } = await supabase
      .from('hoadon')
      .select('ma_hoa_don')
      .in('so_hop_dong', contractIds);
    const dbInvIds = (dbInvs || []).map((x: { ma_hoa_don: string }) => x.ma_hoa_don);
    if (dbInvIds.length > 0) {
      await supabase.from('phieuthuchi').update({ ma_hoa_don: null }).in('ma_hoa_don', dbInvIds);
      await supabase.from('sudung').delete().in('ma_hoa_don', dbInvIds);
      await supabase.from('hoadon').delete().in('ma_hoa_don', dbInvIds);
    }

    const { error: tgErr } = await supabase
      .from('thamgia')
      .delete()
      .in('so_hop_dong', contractIds);
    if (tgErr) throw buildSupabaseError(tgErr, SupabaseOperationType.DELETE, 'thamgia');

    const { error: cErr } = await supabase
      .from('hopdong')
      .delete()
      .in('so_hop_dong', contractIds);
    if (cErr) throw buildSupabaseError(cErr, SupabaseOperationType.DELETE, 'hopdong');
  }

  const { error: scErr } = await supabase
    .from('sucobaotri')
    .delete()
    .eq('ma_phong', maPhong);
  if (scErr) throw buildSupabaseError(scErr, SupabaseOperationType.DELETE, 'sucobaotri');

  const { error: tnErr } = await supabase
    .from('tiennghiphong')
    .delete()
    .eq('ma_phong', maPhong);
  if (tnErr) throw buildSupabaseError(tnErr, SupabaseOperationType.DELETE, 'tiennghiphong');

  const { error: pErr } = await supabase.from('phongtro').delete().eq('ma_phong', maPhong);
  if (pErr) throw buildSupabaseError(pErr, SupabaseOperationType.DELETE, 'phongtro');

  updateCompanionMap(uid, 'roomExtras', maPhong, undefined);
}

export async function upsertTenantsToSupabase(uid: string, list: Tenant[]): Promise<void> {
  if (list.length === 0) return;
  const rows: DbKhachThue[] = list.map((t) => {
    const cleanPhone = (t.phone || '').replace(/[\s.-]+/g, '').trim();
    const cleanIdCard = (t.idCard || '').replace(/\s+/g, '').trim();
    return {
      ma_khach: t.id.slice(0, 10),
      ho_ten: t.name,
      so_dien_thoai: cleanPhone || null,
      cccd: cleanIdCard || null,
      que_quan: t.hometown || null,
      bien_so_xe: t.plateNumber ? t.plateNumber.trim().slice(0, 20) : null
    };
  });

  const { error } = await supabase
    .from('khachthue')
    .upsert(rows, { onConflict: 'ma_khach' });
  if (error) throw buildSupabaseError(error, SupabaseOperationType.UPSERT, 'khachthue');

  const prev = loadBrowserCompanion(uid);
  const nextExtras = { ...(prev.tenantExtras || {}) };
  for (const t of list) {
    nextExtras[t.id] = {
      email: t.email,
      startDate: t.startDate,
      endDate: t.endDate,
      lastRoomCode: t.lastRoomCode,
      vehicleType: t.vehicleType,
      vehicleName: t.vehicleName,
      status: t.status
    };
  }
  saveBrowserCompanion(uid, { tenantExtras: nextExtras });
}

export async function deleteTenantsFromSupabase(uid: string, tenantIds: string[]): Promise<void> {
  if (tenantIds.length === 0) return;
  const { error: tgErr } = await supabase
    .from('thamgia')
    .delete()
    .in('ma_khach', tenantIds);
  if (tgErr) throw buildSupabaseError(tgErr, SupabaseOperationType.DELETE, 'thamgia');

  const { error: ktErr } = await supabase
    .from('khachthue')
    .delete()
    .in('ma_khach', tenantIds);
  if (ktErr) throw buildSupabaseError(ktErr, SupabaseOperationType.DELETE, 'khachthue');

  const prev = loadBrowserCompanion(uid);
  const nextExtras = { ...(prev.tenantExtras || {}) };
  for (const id of tenantIds) delete nextExtras[id];
  saveBrowserCompanion(uid, { tenantExtras: nextExtras });
}

export async function upsertContractToSupabase(
  uid: string,
  contract: Contract,
  participants?: Array<{ tenantId: string; isPrimary: boolean }>
): Promise<void> {
  const startIso = toIsoDateOnly(contract.startDate);
  const endIso = ensureEndDateAfterStartDate(startIso, toIsoDateOnly(contract.endDate));
  const row: DbHopDong = {
    so_hop_dong: contract.id.slice(0, 10),
    ma_phong: contract.roomId.slice(0, 10),
    ngay_bat_dau: startIso,
    ngay_ket_thuc: endIso,
    tien_coc: Math.max(0, Math.round(Number(contract.deposit) || 0))
  };

  const { error } = await supabase
    .from('hopdong')
    .upsert(row, { onConflict: 'so_hop_dong' });
  if (error) throw buildSupabaseError(error, SupabaseOperationType.UPSERT, 'hopdong');

  if (participants) {
    const { error: delErr } = await supabase
      .from('thamgia')
      .delete()
      .eq('so_hop_dong', contract.id);
    if (delErr) throw buildSupabaseError(delErr, SupabaseOperationType.DELETE, 'thamgia');

    const dedup = new Map<string, DbThamGia>();
    for (const p of participants) {
      if (!p.tenantId) continue;
      const maKhach = p.tenantId.slice(0, 10);
      dedup.set(maKhach, {
        so_hop_dong: contract.id.slice(0, 10),
        ma_khach: maKhach,
        vai_tro: p.isPrimary ? 'Khách chính' : 'Người ở cùng'
      });
    }
    const tgRows = Array.from(dedup.values());
    if (tgRows.length > 0) {
      const { error: insErr } = await supabase.from('thamgia').insert(tgRows);
      if (insErr) throw buildSupabaseError(insErr, SupabaseOperationType.INSERT, 'thamgia');
    }
  }

  updateCompanionMap(uid, 'contractExtras', contract.id, {
    rentalPrice: contract.rentalPrice,
    status: contract.status,
    note: contract.note,
    initialElectricReading: contract.initialElectricReading,
    initialWaterReading: contract.initialWaterReading
  });
}

export async function deleteContractFromSupabase(uid: string, soHopDong: string): Promise<void> {
  const { data: dbInvs } = await supabase
    .from('hoadon')
    .select('ma_hoa_don')
    .eq('so_hop_dong', soHopDong);
  const invIds = (dbInvs || []).map((x: { ma_hoa_don: string }) => x.ma_hoa_don);

  if (invIds.length > 0) {
    await supabase.from('phieuthuchi').update({ ma_hoa_don: null }).in('ma_hoa_don', invIds);
    await supabase.from('sudung').delete().in('ma_hoa_don', invIds);
    await supabase.from('hoadon').delete().in('ma_hoa_don', invIds);
  }

  const { error: tgErr } = await supabase
    .from('thamgia')
    .delete()
    .eq('so_hop_dong', soHopDong);
  if (tgErr) throw buildSupabaseError(tgErr, SupabaseOperationType.DELETE, 'thamgia');

  const { error: hdErr } = await supabase
    .from('hopdong')
    .delete()
    .eq('so_hop_dong', soHopDong);
  if (hdErr) throw buildSupabaseError(hdErr, SupabaseOperationType.DELETE, 'hopdong');

  updateCompanionMap(uid, 'contractExtras', soHopDong, undefined);
}

export async function upsertInvoicesToSupabase(
  uid: string,
  invoiceList: Invoice[],
  contracts: Contract[],
  services: ServiceItem[]
): Promise<void> {
  if (invoiceList.length === 0) return;

  const elecSvc = findServiceByRole(services, 'electric');
  const waterSvc = findServiceByRole(services, 'water');
  const wifiSvc = findServiceByRole(services, 'wifi');
  const trashSvc = findServiceByRole(services, 'trash');
  const parkingSvc = findServiceByRole(services, 'parking');

  const prevCompanion = loadBrowserCompanion(uid);
  const nextExtras = { ...(prevCompanion.invoiceExtras || {}) };

  for (const inv of invoiceList) {
    // Resolve a valid FK so_hop_dong for this room
    const matchedContract =
      contracts.find((c) => c.status !== 'expired' && c.roomId === inv.roomId) ||
      contracts.find((c) => c.roomId === inv.roomId);

    let soHopDong = matchedContract?.id;
    if (!soHopDong && inv.roomId) {
      // Auto-create fallback contract row so FK hoadon.so_hop_dong never fails (<= 10 chars)
      const todayIso = getTodayIso();
      const nextYearIso = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const compactRoom = sanitizeRoomCode(inv.roomId).replace(/[^A-Z0-9]/g, '').slice(0, 5);
      soHopDong = `HD${compactRoom}${todayIso.slice(2, 4)}`.slice(0, 10);
      const { error: autoHdErr } = await supabase.from('hopdong').upsert(
        {
          so_hop_dong: soHopDong,
          ma_phong: inv.roomId,
          ngay_bat_dau: todayIso,
          ngay_ket_thuc: nextYearIso,
          tien_coc: Math.max(0, Math.round(inv.roomPrice || 0))
        },
        { onConflict: 'so_hop_dong' }
      );
      if (autoHdErr) {
        throw buildSupabaseError(autoHdErr, SupabaseOperationType.UPSERT, 'hopdong');
      }
    }

    if (!soHopDong) continue;

    const dbRow: DbHoaDon = {
      ma_hoa_don: inv.id,
      so_hop_dong: soHopDong,
      ky_thang: uiMonthToDbMonth(inv.month),
      dien_cu: Math.max(0, Number(inv.oldElectric) || 0),
      dien_moi: Math.max(0, Number(inv.newElectric) || 0),
      nuoc_cu: Math.max(0, Number(inv.oldWater) || 0),
      nuoc_moi: Math.max(0, Number(inv.newWater) || 0),
      tong_tien: Math.max(0, Math.round(Number(inv.total) || 0)),
      trang_thai_thu: uiInvoiceStatusToDb(inv.status)
    };

    const { error: invErr } = await supabase
      .from('hoadon')
      .upsert(dbRow, { onConflict: 'ma_hoa_don' });
    if (invErr) throw buildSupabaseError(invErr, SupabaseOperationType.UPSERT, 'hoadon');

    // Sync locked service unit prices into sudung
    const { error: delSdErr } = await supabase
      .from('sudung')
      .delete()
      .eq('ma_hoa_don', inv.id);
    if (delSdErr) throw buildSupabaseError(delSdErr, SupabaseOperationType.DELETE, 'sudung');

    const sdMap = new Map<string, DbSuDung>();
    const putSuDung = (serviceId: string, price: number) => {
      const maDichVu = serviceId.slice(0, 10);
      if (!maDichVu) return;
      sdMap.set(maDichVu, {
        ma_hoa_don: inv.id,
        ma_dich_vu: maDichVu,
        don_gia_chot: Math.max(0, Math.round(Number(price) || 0))
      });
    };

    if (elecSvc && typeof inv.electricRate === 'number' && !inv.isMeterPending) {
      putSuDung(elecSvc.id, inv.electricRate);
    }
    if (waterSvc && typeof inv.waterRate === 'number' && !inv.isMeterPending) {
      putSuDung(waterSvc.id, inv.waterRate);
    }
    if (wifiSvc && inv.hasWifi && (inv.wifiRate ?? inv.wifiCost ?? 0) > 0) {
      putSuDung(wifiSvc.id, inv.wifiRate ?? inv.wifiCost ?? wifiSvc.price);
    }
    if (trashSvc && (inv.trashRate ?? inv.trashCost ?? 0) > 0) {
      putSuDung(trashSvc.id, inv.trashRate ?? trashSvc.price);
    }
    if (parkingSvc && (inv.parkingCost ?? 0) > 0) {
      putSuDung(parkingSvc.id, inv.parkingUnitFee ?? parkingSvc.price);
    }

    const sdRows = Array.from(sdMap.values());
    if (sdRows.length > 0) {
      const { error: insSdErr } = await supabase
        .from('sudung')
        .upsert(sdRows, { onConflict: 'ma_hoa_don,ma_dich_vu' });
      if (insSdErr) throw buildSupabaseError(insSdErr, SupabaseOperationType.UPSERT, 'sudung');
    }

    nextExtras[inv.id] = {
      roomPrice: inv.roomPrice,
      fullMonthRoomPrice: inv.fullMonthRoomPrice,
      proRataDays: inv.proRataDays,
      proRataTotalDays: inv.proRataTotalDays,
      electricMeterReset: inv.electricMeterReset,
      waterMeterReset: inv.waterMeterReset,
      waterBillingMode: inv.waterBillingMode,
      trashBillingMode: inv.trashBillingMode,
      occupantCount: inv.occupantCount,
      parkingCost: inv.parkingCost,
      parkingUnitFee: inv.parkingUnitFee,
      parkingSummary: inv.parkingSummary,
      hasWifi: inv.hasWifi,
      adjustments: inv.adjustments,
      adjustmentTotal: inv.adjustmentTotal,
      note: inv.note,
      paidAmount: inv.paidAmount,
      payments: inv.payments,
      dueDate: inv.dueDate,
      isMeterPending: inv.isMeterPending,
      createdAt: inv.createdAt,
      pricedAt: inv.pricedAt,
      paidDate: inv.paidDate,
      paymentMethod: inv.paymentMethod
    };
  }

  saveBrowserCompanion(uid, { invoiceExtras: nextExtras });
}

export async function deleteInvoiceFromSupabase(
  uid: string,
  maHoaDon: string,
  linkedCashflowIds: string[]
): Promise<void> {
  if (linkedCashflowIds.length > 0) {
    const { error: cfErr } = await supabase
      .from('phieuthuchi')
      .delete()
      .in('ma_phieu', linkedCashflowIds);
    if (cfErr) throw buildSupabaseError(cfErr, SupabaseOperationType.DELETE, 'phieuthuchi');
  }

  // Ensure no remaining phieuthuchi still references this ma_hoa_don
  const { error: nullErr } = await supabase
    .from('phieuthuchi')
    .delete()
    .eq('ma_hoa_don', maHoaDon);
  if (nullErr) throw buildSupabaseError(nullErr, SupabaseOperationType.DELETE, 'phieuthuchi');

  const { error: sdErr } = await supabase.from('sudung').delete().eq('ma_hoa_don', maHoaDon);
  if (sdErr) throw buildSupabaseError(sdErr, SupabaseOperationType.DELETE, 'sudung');

  const { error: hdErr } = await supabase.from('hoadon').delete().eq('ma_hoa_don', maHoaDon);
  if (hdErr) throw buildSupabaseError(hdErr, SupabaseOperationType.DELETE, 'hoadon');

  updateCompanionMap(uid, 'invoiceExtras', maHoaDon, undefined);
}

export async function upsertServicesToSupabase(
  serviceList: ServiceItem[],
  uid?: string
): Promise<void> {
  if (serviceList.length === 0) return;

  const candidates = Array.from(
    new Set<string>([cachedFixedServiceCachTinh, ...FIXED_SERVICE_CACH_TINH_CANDIDATES])
  );

  let lastError: any = null;
  for (const fixedLabel of candidates) {
    const rows: DbDichVu[] = serviceList.map((s) => ({
      ma_dich_vu: s.id.slice(0, 10),
      ten_dich_vu: s.name,
      don_gia: Math.max(0, Math.round(Number(s.price) || 0)),
      cach_tinh: uiServiceUnitToDb(s.unit, s.name, fixedLabel)
    }));

    const { error } = await supabase.from('dichvu').upsert(rows, { onConflict: 'ma_dich_vu' });
    if (!error) {
      cachedFixedServiceCachTinh = fixedLabel;
      lastError = null;
      break;
    }

    lastError = error;
    const isCachTinhCheck =
      error.code === '23514' &&
      String(error.message || '').toLowerCase().includes('dichvu_cach_tinh_check');
    if (!isCachTinhCheck) {
      break;
    }
  }

  if (lastError) {
    throw buildSupabaseError(lastError, SupabaseOperationType.UPSERT, 'dichvu');
  }

  if (uid) {
    const prev = loadBrowserCompanion(uid);
    const nextServiceExtras = { ...(prev.serviceExtras || {}) };
    for (const s of serviceList) {
      nextServiceExtras[s.id.slice(0, 10)] = {
        unit: s.unit,
        iconName: s.iconName
      };
    }
    saveBrowserCompanion(uid, { serviceExtras: nextServiceExtras });
  }
}

export async function upsertPriceLogsToSupabase(
  uid: string,
  logs: PriceChangeLog[],
  services: ServiceItem[]
): Promise<void> {
  if (logs.length === 0) return;
  const validServiceIds = new Set(services.map((s) => s.id));
  const dbRows: DbLichSuGia[] = [];
  const roomLogs: PriceChangeLog[] = [];

  for (const log of logs) {
    if (log.targetType === 'service' && validServiceIds.has(log.targetId)) {
      dbRows.push({
        ma_lich_su: log.id,
        ma_dich_vu: log.targetId,
        gia_cu: Math.max(0, Math.round(Number(log.oldPrice) || 0)),
        gia_moi: Math.max(0, Math.round(Number(log.newPrice) || 0)),
        ngay_ap_dung: toIsoDateOnly(log.isoTimestamp || getTodayIso())
      });
    } else {
      roomLogs.push(log);
    }
  }

  if (dbRows.length > 0) {
    const { error } = await supabase
      .from('lichsugia')
      .upsert(dbRows, { onConflict: 'ma_lich_su' });
    if (error) throw buildSupabaseError(error, SupabaseOperationType.UPSERT, 'lichsugia');
  }

  if (roomLogs.length > 0) {
    const prev = loadBrowserCompanion(uid);
    const existing = prev.roomPriceLogs || [];
    const merged = [...roomLogs, ...existing.filter((e) => !roomLogs.some((r) => r.id === e.id))];
    saveBrowserCompanion(uid, { roomPriceLogs: merged.slice(0, 200) });
  }
}

export async function upsertMaintenanceToSupabase(
  uid: string,
  ticket: MaintenanceTicket
): Promise<void> {
  const row: DbSuCoBaoTri = {
    ma_su_co: ticket.id,
    ma_phong: ticket.roomId,
    tieu_de: ticket.title,
    chi_phi: Math.max(0, Math.round(Number(ticket.cost) || 0)),
    ben_chiu_chi_phi: uiMaintenancePayerToDb(ticket.payer),
    trang_thai: uiMaintenanceStatusToDb(ticket.status)
  };

  const { error } = await supabase
    .from('sucobaotri')
    .upsert(row, { onConflict: 'ma_su_co' });
  if (error) throw buildSupabaseError(error, SupabaseOperationType.UPSERT, 'sucobaotri');

  updateCompanionMap(uid, 'maintenanceExtras', ticket.id, {
    description: ticket.description,
    priority: ticket.priority,
    reportedDate: ticket.reportedDate,
    completedDate: ticket.completedDate,
    syncedToFinance: ticket.syncedToFinance,
    syncedToInvoiceId: ticket.syncedToInvoiceId
  });
}

export async function deleteMaintenanceFromSupabase(uid: string, maSuCo: string): Promise<void> {
  const { error } = await supabase.from('sucobaotri').delete().eq('ma_su_co', maSuCo);
  if (error) throw buildSupabaseError(error, SupabaseOperationType.DELETE, 'sucobaotri');
  updateCompanionMap(uid, 'maintenanceExtras', maSuCo, undefined);
}

export async function upsertCashflowToSupabase(
  uid: string,
  items: CashflowItem[],
  knownInvoiceIds?: Set<string>
): Promise<void> {
  const validItems = items.filter((item) => Math.round(Number(item.amount) || 0) > 0);
  if (validItems.length === 0) return;

  const rows: DbPhieuThuChi[] = validItems.map((item) => {
    const safeInvoiceRef =
      item.refInvoiceId && (!knownInvoiceIds || knownInvoiceIds.has(item.refInvoiceId))
        ? item.refInvoiceId
        : null;
    return {
      ma_phieu: item.id.slice(0, 10),
      ma_hoa_don: safeInvoiceRef,
      loai_phieu: uiCashflowTypeToDb(item),
      so_tien: Math.max(1, Math.round(Number(item.amount) || 0)),
      ngay_giao_dich: toIsoDateOnly(item.date)
    };
  });

  const { error } = await supabase
    .from('phieuthuchi')
    .upsert(rows, { onConflict: 'ma_phieu' });
  if (error) throw buildSupabaseError(error, SupabaseOperationType.UPSERT, 'phieuthuchi');

  const prev = loadBrowserCompanion(uid);
  const nextExtras = { ...(prev.cashflowExtras || {}) };
  for (const item of validItems) {
    nextExtras[item.id.slice(0, 10)] = {
      category: item.category,
      description: item.description,
      refPaymentId: item.refPaymentId,
      refContractId: item.refContractId,
      refRoomId: item.refRoomId,
      refTicketId: item.refTicketId,
      refBuildingBillId: item.refBuildingBillId,
      depositAction: item.depositAction,
      createdAt: item.createdAt
    };
  }
  saveBrowserCompanion(uid, { cashflowExtras: nextExtras });
}

export async function deleteCashflowFromSupabase(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from('phieuthuchi').delete().in('ma_phieu', ids);
  if (error) throw buildSupabaseError(error, SupabaseOperationType.DELETE, 'phieuthuchi');

  const prev = loadBrowserCompanion(uid);
  const nextExtras = { ...(prev.cashflowExtras || {}) };
  for (const id of ids) delete nextExtras[id];
  saveBrowserCompanion(uid, { cashflowExtras: nextExtras });
}

// ============================================================================
// Full Workspace Replace (Seed Sample Data, Backup Restore, Clear Operational)
// Strictly respects PostgreSQL foreign-key deletion & insertion order!
// ============================================================================

async function clearTable(table: string, pkColumn: string): Promise<void> {
  const { error } = await supabase.from(table).delete().not(pkColumn, 'is', null);
  if (error) throw buildSupabaseError(error, SupabaseOperationType.DELETE, table);
}

export async function replaceAllSupabaseWorkspace(
  uid: string,
  data: {
    settings: BuildingSettings;
    rooms: Room[];
    tenants: Tenant[];
    contracts: Contract[];
    invoices: Invoice[];
    utilities: UtilityReading[];
    cashflow: CashflowItem[];
    services: ServiceItem[];
    priceHistory: PriceChangeLog[];
    maintenance: MaintenanceTicket[];
    buildingBills: BuildingUtilityBill[];
    notifications: AppNotification[];
  }
): Promise<void> {
  // 1. Delete existing rows in strict child -> parent order
  await clearTable('phieuthuchi', 'ma_phieu');
  await clearTable('sudung', 'ma_hoa_don');
  await clearTable('lichsugia', 'ma_lich_su');
  await clearTable('hoadon', 'ma_hoa_don');
  await clearTable('sucobaotri', 'ma_su_co');
  await clearTable('thamgia', 'so_hop_dong');
  await clearTable('hopdong', 'so_hop_dong');
  await clearTable('tiennghiphong', 'ma_phong');
  await clearTable('khachthue', 'ma_khach');
  await clearTable('phongtro', 'ma_phong');
  await clearTable('dichvu', 'ma_dich_vu');

  // 2. Normalize primary keys so IDs match clean PostgreSQL codes & FK references align
  const serviceIdMap = new Map<string, string>();
  const normalizedServices: ServiceItem[] = (
    data.services.length > 0 ? data.services : initialServices
  ).map((s, idx) => {
    const newId = /^DV\d+$/i.test(s.id) ? s.id.toUpperCase() : `DV${String(idx + 1).padStart(2, '0')}`;
    serviceIdMap.set(s.id, newId);
    return { ...s, id: newId };
  });

  const roomIdMap = new Map<string, string>();
  const normalizedRooms: Room[] = data.rooms.map((r) => {
    const maPhong = (sanitizeRoomCode(r.code) || r.id).slice(0, 10);
    roomIdMap.set(r.id, maPhong);
    return { ...r, id: maPhong, code: maPhong };
  });

  const tenantIdMap = new Map<string, string>();
  const normalizedTenants: Tenant[] = data.tenants.map((t, idx) => {
    const maKhach = /^KH[A-Z0-9_-]{1,8}$/i.test(t.id)
      ? t.id
      : `KH${String(idx + 1).padStart(3, '0')}`;
    tenantIdMap.set(t.id, maKhach);
    const mappedRoomId = t.roomId ? roomIdMap.get(t.roomId) || sanitizeRoomCode(t.roomCode || '') || undefined : undefined;
    return {
      ...t,
      id: maKhach,
      roomId: mappedRoomId,
      roomCode: mappedRoomId || (t.roomCode ? sanitizeRoomCode(t.roomCode) : undefined),
      lastRoomCode: t.lastRoomCode ? sanitizeRoomCode(t.lastRoomCode) : undefined
    };
  });

  const contractIdMap = new Map<string, string>();
  const validRoomIds = new Set(normalizedRooms.map((r) => r.id));
  const normalizedContracts: Contract[] = data.contracts
    .map((c, idx) => {
      const maPhong = roomIdMap.get(c.roomId) || sanitizeRoomCode(c.roomCode).slice(0, 10);
      if (!validRoomIds.has(maPhong)) return null;
      const soHd = (c.contractCode || c.id || `HD-${idx + 1}`).trim().slice(0, 10);
      contractIdMap.set(c.id, soHd);
      return {
        ...c,
        id: soHd,
        contractCode: soHd,
        roomId: maPhong,
        roomCode: maPhong,
        tenantId: tenantIdMap.get(c.tenantId) || c.tenantId.slice(0, 10)
      };
    })
    .filter((c): c is Contract => c !== null);

  // Deduplicate contracts by so_hop_dong
  const dedupContracts = Array.from(new Map(normalizedContracts.map((c) => [c.id, c])).values());

  // 3. Insert parent -> child order
  await upsertServicesToSupabase(normalizedServices, uid);

  if (normalizedRooms.length > 0) {
    const dbRoomRows: DbPhongTro[] = normalizedRooms.map((r) => ({
      ma_phong: r.id,
      ten_phong: r.name,
      gia_thue: Math.max(0, Math.round(Number(r.price) || 0)),
      tang: Math.max(1, Math.round(Number(r.floor) || 1)),
      dien_tich: Math.max(1, Number(r.area) || 20),
      trang_thai: uiRoomStatusToDb(r.status)
    }));
    const { error: rErr } = await supabase
      .from('phongtro')
      .upsert(dbRoomRows, { onConflict: 'ma_phong' });
    if (rErr) throw buildSupabaseError(rErr, SupabaseOperationType.INSERT, 'phongtro');

    const amenRows: DbTienNghiPhong[] = [];
    for (const r of normalizedRooms) {
      for (const a of Array.from(new Set((r.amenities || []).map((x) => x.trim()).filter(Boolean)))) {
        amenRows.push({ ma_phong: r.id, tien_nghi: a });
      }
    }
    if (amenRows.length > 0) {
      const { error: aErr } = await supabase.from('tiennghiphong').insert(amenRows);
      if (aErr) throw buildSupabaseError(aErr, SupabaseOperationType.INSERT, 'tiennghiphong');
    }
  }

  if (normalizedTenants.length > 0) {
    const dbTenantRows: DbKhachThue[] = normalizedTenants.map((t) => {
      const cleanPhone = (t.phone || '').replace(/[\s.-]+/g, '').trim();
      const cleanIdCard = (t.idCard || '').replace(/\s+/g, '').trim();
      return {
        ma_khach: t.id.slice(0, 10),
        ho_ten: t.name,
        so_dien_thoai: cleanPhone || null,
        cccd: cleanIdCard || null,
        que_quan: t.hometown || null,
        bien_so_xe: t.plateNumber ? t.plateNumber.trim().slice(0, 20) : null
      };
    });
    const { error: tErr } = await supabase
      .from('khachthue')
      .upsert(dbTenantRows, { onConflict: 'ma_khach' });
    if (tErr) throw buildSupabaseError(tErr, SupabaseOperationType.INSERT, 'khachthue');
  }

  if (dedupContracts.length > 0) {
    const dbContractRows: DbHopDong[] = dedupContracts.map((c) => {
      const startIso = toIsoDateOnly(c.startDate);
      const endIso = ensureEndDateAfterStartDate(startIso, toIsoDateOnly(c.endDate));
      return {
        so_hop_dong: c.id,
        ma_phong: c.roomId,
        ngay_bat_dau: startIso,
        ngay_ket_thuc: endIso,
        tien_coc: Math.max(0, Math.round(Number(c.deposit) || 0))
      };
    });
    const { error: cErr } = await supabase
      .from('hopdong')
      .upsert(dbContractRows, { onConflict: 'so_hop_dong' });
    if (cErr) throw buildSupabaseError(cErr, SupabaseOperationType.INSERT, 'hopdong');

    // Link tenants via thamgia
    const validTenantIds = new Set(normalizedTenants.map((t) => t.id));
    const tgMap = new Map<string, DbThamGia>();
    for (const c of dedupContracts) {
      if (c.tenantId && validTenantIds.has(c.tenantId)) {
        tgMap.set(`${c.id}::${c.tenantId}`, {
          so_hop_dong: c.id,
          ma_khach: c.tenantId,
          vai_tro: 'Khách chính'
        });
      }
      if (c.status !== 'expired') {
        const roomOccupants = normalizedTenants.filter(
          (t) => t.status !== 'ended' && t.roomId === c.roomId
        );
        for (const occ of roomOccupants) {
          const key = `${c.id}::${occ.id}`;
          if (!tgMap.has(key)) {
            tgMap.set(key, {
              so_hop_dong: c.id,
              ma_khach: occ.id,
              vai_tro: occ.isPrimary !== false && occ.id === c.tenantId ? 'Khách chính' : 'Người ở cùng'
            });
          }
        }
      }
    }
    const tgRows = Array.from(tgMap.values());
    if (tgRows.length > 0) {
      const { error: tgErr } = await supabase.from('thamgia').insert(tgRows);
      if (tgErr) throw buildSupabaseError(tgErr, SupabaseOperationType.INSERT, 'thamgia');
    }
  }

  // Maintenance tickets
  const normalizedMaintenance: MaintenanceTicket[] = data.maintenance
    .map((m, idx) => {
      const maPhong = roomIdMap.get(m.roomId) || sanitizeRoomCode(m.roomCode).slice(0, 10);
      if (!validRoomIds.has(maPhong)) return null;
      const maSuCo = /^SC[A-Z0-9_-]{1,8}$/i.test(m.id) ? m.id : `SC${String(idx + 1).padStart(3, '0')}`;
      return { ...m, id: maSuCo, roomId: maPhong, roomCode: maPhong };
    })
    .filter((m): m is MaintenanceTicket => m !== null);

  if (normalizedMaintenance.length > 0) {
    const scRows: DbSuCoBaoTri[] = normalizedMaintenance.map((m) => ({
      ma_su_co: m.id,
      ma_phong: m.roomId,
      tieu_de: m.title,
      chi_phi: Math.max(0, Math.round(Number(m.cost) || 0)),
      ben_chiu_chi_phi: uiMaintenancePayerToDb(m.payer),
      trang_thai: uiMaintenanceStatusToDb(m.status)
    }));
    const { error: scErr } = await supabase
      .from('sucobaotri')
      .upsert(scRows, { onConflict: 'ma_su_co' });
    if (scErr) throw buildSupabaseError(scErr, SupabaseOperationType.INSERT, 'sucobaotri');
  }

  // Invoices & sudung
  const invoiceIdMap = new Map<string, string>();
  const normalizedInvoices: Invoice[] = [];
  for (let idx = 0; idx < data.invoices.length; idx++) {
    const inv = data.invoices[idx];
    const maPhong = roomIdMap.get(inv.roomId) || sanitizeRoomCode(inv.roomCode).slice(0, 10);
    if (!validRoomIds.has(maPhong)) continue;
    const baseCode = (inv.invoiceCode || `HD${String(idx + 1).padStart(3, '0')}`)
      .trim()
      .slice(0, 10);
    const maHoaDon = normalizedInvoices.some((x) => x.id === baseCode)
      ? `${baseCode.slice(0, 7)}${String(idx + 1).padStart(3, '0')}`.slice(0, 10)
      : baseCode;
    invoiceIdMap.set(inv.id, maHoaDon);
    normalizedInvoices.push({
      ...inv,
      id: maHoaDon,
      invoiceCode: maHoaDon,
      roomId: maPhong
    });
  }

  // Save companion maps before writing invoices & cashflow
  const serviceExtras: BrowserCompanionState['serviceExtras'] = {};
  for (const s of normalizedServices) {
    serviceExtras[s.id.slice(0, 10)] = {
      unit: s.unit,
      iconName: s.iconName
    };
  }
  const roomExtras: BrowserCompanionState['roomExtras'] = {};
  for (const r of normalizedRooms) {
    roomExtras[r.id] = {
      maxOccupants: r.maxOccupants,
      deposit: r.deposit,
      note: r.note,
      initialElectricReading: r.initialElectricReading,
      initialWaterReading: r.initialWaterReading
    };
  }
  const tenantExtras: BrowserCompanionState['tenantExtras'] = {};
  for (const t of normalizedTenants) {
    tenantExtras[t.id] = {
      email: t.email,
      startDate: t.startDate,
      endDate: t.endDate,
      lastRoomCode: t.lastRoomCode,
      vehicleType: t.vehicleType,
      vehicleName: t.vehicleName,
      status: t.status
    };
  }
  const contractExtras: BrowserCompanionState['contractExtras'] = {};
  for (const c of dedupContracts) {
    contractExtras[c.id] = {
      rentalPrice: c.rentalPrice,
      status: c.status,
      note: c.note,
      initialElectricReading: c.initialElectricReading,
      initialWaterReading: c.initialWaterReading
    };
  }
  const maintenanceExtras: BrowserCompanionState['maintenanceExtras'] = {};
  for (const m of normalizedMaintenance) {
    maintenanceExtras[m.id] = {
      description: m.description,
      priority: m.priority,
      reportedDate: m.reportedDate,
      completedDate: m.completedDate,
      syncedToFinance: m.syncedToFinance,
      syncedToInvoiceId: m.syncedToInvoiceId
    };
  }

  saveBrowserCompanion(uid, {
    initialized: true,
    settings: normalizeSettingsWithServices(data.settings, normalizedServices),
    notifications: data.notifications,
    buildingBills: data.buildingBills,
    serviceExtras,
    roomExtras,
    tenantExtras,
    contractExtras,
    maintenanceExtras,
    invoiceExtras: {},
    cashflowExtras: {},
    roomPriceLogs: [],
    extraUtilities: []
  });

  if (normalizedInvoices.length > 0) {
    await upsertInvoicesToSupabase(uid, normalizedInvoices, dedupContracts, normalizedServices);
  }

  // Price history
  const normalizedPriceLogs: PriceChangeLog[] = data.priceHistory.map((p, idx) => ({
    ...p,
    id: /^LS[A-Z0-9_-]{1,8}$/i.test(p.id) ? p.id : `LS${String(idx + 1).padStart(3, '0')}`,
    targetId: p.targetType === 'service' ? serviceIdMap.get(p.targetId) || p.targetId : roomIdMap.get(p.targetId) || p.targetId
  }));
  if (normalizedPriceLogs.length > 0) {
    await upsertPriceLogsToSupabase(uid, normalizedPriceLogs, normalizedServices);
  }

  // Cashflow
  const validInvoiceIds = new Set(normalizedInvoices.map((i) => i.id));
  const normalizedCashflow: CashflowItem[] = data.cashflow.map((cf, idx) => ({
    ...cf,
    id: /^PTC[A-Z0-9_-]{1,7}$/i.test(cf.id) ? cf.id : `PTC${String(idx + 1).padStart(4, '0')}`,
    refInvoiceId: cf.refInvoiceId ? invoiceIdMap.get(cf.refInvoiceId) || undefined : undefined,
    refContractId: cf.refContractId ? contractIdMap.get(cf.refContractId) || undefined : undefined,
    refRoomId: cf.refRoomId ? roomIdMap.get(cf.refRoomId) || undefined : undefined
  }));
  if (normalizedCashflow.length > 0) {
    await upsertCashflowToSupabase(uid, normalizedCashflow, validInvoiceIds);
  }
}

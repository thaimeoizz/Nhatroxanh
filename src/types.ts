export type RoomStatus = 'rented' | 'available' | 'maintenance';

export type WaterBillingMode = 'meter' | 'per_person' | 'per_room';
export type TrashBillingMode = 'per_room' | 'per_person';

export interface Room {
  id: string;
  code: string; // P101
  name: string; // Phòng 101
  price: number; // 3000000
  status: RoomStatus;
  tenantId?: string;
  tenantName?: string;
  floor: number;
  area: number; // m2
  maxOccupants: number;
  deposit: number;
  amenities: string[];
  note?: string;
  initialElectricReading?: number;
  initialWaterReading?: number;
}

export type VehicleType = 'none' | 'motorbike' | 'electric_bike' | 'bicycle';

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  idCard: string; // CCCD
  email?: string;
  roomId?: string;
  roomCode?: string;
  lastRoomCode?: string;
  startDate: string;
  endDate?: string;
  deposit: number;
  hometown?: string;
  isPrimary?: boolean;
  vehicleType?: VehicleType;
  vehicleName?: string;
  plateNumber?: string;
  status: 'active' | 'temporary' | 'ended';
}

export interface RoomOccupantInput {
  id?: string;
  name: string;
  phone: string;
  idCard: string;
  email?: string;
  hometown?: string;
  vehicleType: VehicleType;
  vehicleName?: string;
  plateNumber?: string;
  isPrimary?: boolean;
}

export interface RoomRentalSyncPayload {
  leaseStartDate: string;
  leaseEndDate: string;
  occupants: RoomOccupantInput[];
  initialElectricReading?: number;
  initialWaterReading?: number;
}

export interface Contract {
  id: string;
  contractCode: string;
  roomId: string;
  roomCode: string;
  tenantId: string;
  tenantName: string;
  startDate: string;
  endDate: string;
  rentalPrice: number;
  deposit: number;
  status: 'active' | 'expiring' | 'expired';
  note?: string;
  initialElectricReading?: number;
  initialWaterReading?: number;
}

export interface UtilityReading {
  id: string;
  roomId: string;
  roomCode: string;
  month: string; // "04/2025"
  oldElectric: number;
  newElectric: number;
  oldWater: number;
  newWater: number;
  electricMeterReset?: boolean;
  waterMeterReset?: boolean;
  recordedDate: string;
  isBilled: boolean;
  invoiceId?: string;
}

export interface InvoiceAdjustment {
  id: string;
  label: string;
  amount: number; // positive = surcharge, negative = discount
}

export interface InvoicePaymentRecord {
  id: string;
  amount: number;
  date: string; // DD/MM/YYYY
  isoDate: string; // YYYY-MM-DD
  method: 'cash' | 'transfer';
  note?: string;
}

export interface UtilityCloseEntry {
  roomId: string;
  month: string;
  dueDate: string;
  oldElectric: number;
  newElectric: number;
  electricUsageOverride?: number;
  electricMeterReset?: boolean;
  oldWater: number;
  newWater: number;
  waterUsageOverride?: number;
  waterMeterReset?: boolean;
  includeWifiOverride?: boolean;
  proRataDays?: number;
  proRataTotalDays?: number;
  adjustments?: InvoiceAdjustment[];
  note?: string;
}

export interface UtilityCloseResult {
  createdCount: number;
  updatedCount: number;
  skippedPaidCount: number;
  closedRoomCodes: string[];
}

export interface Invoice {
  id: string;
  invoiceCode: string; // HD001
  roomId: string;
  roomCode: string; // Phòng 101
  tenantName: string;
  month: string;
  roomPrice: number;
  fullMonthRoomPrice?: number;
  proRataDays?: number;
  proRataTotalDays?: number;
  electricCost: number;
  electricUsage: number;
  electricRate?: number;
  oldElectric?: number;
  newElectric?: number;
  electricMeterReset?: boolean;
  waterCost: number;
  waterUsage: number;
  waterRate?: number;
  oldWater?: number;
  newWater?: number;
  waterMeterReset?: boolean;
  waterBillingMode?: WaterBillingMode;
  occupantCount?: number;
  serviceCost: number;
  wifiCost?: number;
  wifiRate?: number;
  hasWifi?: boolean;
  parkingCost?: number;
  parkingUnitFee?: number;
  parkingSummary?: string;
  trashCost?: number;
  trashRate?: number;
  trashBillingMode?: TrashBillingMode;
  adjustments?: InvoiceAdjustment[];
  adjustmentTotal?: number;
  note?: string;
  total: number;
  paidAmount?: number;
  payments?: InvoicePaymentRecord[];
  dueDate: string; // 25/04/2025
  status: 'unpaid' | 'partial' | 'paid' | 'overdue';
  isMeterPending?: boolean;
  createdAt?: string;
  pricedAt?: string; // DD/MM/YYYY HH:mm - mốc thời điểm chốt đơn giá
  paidDate?: string;
  paymentMethod?: 'cash' | 'transfer';
}

export interface PriceChangeLog {
  id: string;
  targetType: 'service' | 'room';
  targetId: string;
  targetName: string;
  unit: string;
  oldPrice: number;
  newPrice: number;
  effectiveAt: string; // DD/MM/YYYY HH:mm
  isoTimestamp: string;
  source: 'services' | 'settings' | 'rooms';
}

export interface CashflowItem {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  description: string;
  refInvoiceId?: string;
  refPaymentId?: string;
  refContractId?: string;
  refRoomId?: string;
  refTicketId?: string;
  refBuildingBillId?: string;
  depositAction?: 'collect' | 'refund' | 'deduction';
  createdAt?: number;
}

export interface DepositSettlementOptions {
  createRefundVoucher: boolean;
  depositAmount: number;
  damageDeduction: number;
  deductionNote?: string;
  tenantName?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  iconName: string;
}

export type MaintenancePriority = 'low' | 'medium' | 'high';
export type MaintenanceStatus = 'open' | 'in_progress' | 'completed';
export type MaintenancePayer = 'landlord' | 'tenant';

export interface MaintenanceTicket {
  id: string;
  roomId: string;
  roomCode: string;
  roomName: string;
  title: string;
  description?: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  cost: number;
  payer: MaintenancePayer;
  reportedDate: string; // YYYY-MM-DD
  completedDate?: string; // YYYY-MM-DD
  syncedToFinance?: boolean;
  syncedToInvoiceId?: string;
}

export interface BuildingUtilityBill {
  id: string; // bill_YYYY_MM
  month: string; // MM/YYYY
  electricUsage: number; // kWh
  electricCost: number; // VNĐ
  waterUsage: number; // m3
  waterCost: number; // VNĐ
  note?: string;
  syncedToFinance?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'payment' | 'contract' | 'utility' | 'maintenance' | 'system';
}

export type SmartReminderGroup = 'invoice' | 'utility' | 'contract';

export interface SmartReminder {
  id: string;
  group: SmartReminderGroup;
  category: 'invoice_overdue' | 'invoice_due_soon' | 'utility_pending' | 'contract_expiring';
  categoryLabel: string;
  title: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  targetTab: 'invoices' | 'contracts';
  meta?: string;
}

export interface BuildingSettings {
  buildingName: string;
  tagline: string;
  address: string;
  phone: string;
  bankName: string;
  bankBin?: string; // 6-digit VietQR BIN e.g. "970422"
  bankAccount: string;
  bankOwner: string;
  electricRate: number; // 3.500đ / kWh
  waterRate: number; // 25.000đ / m3
  waterBillingMode?: WaterBillingMode;
  waterPerPersonRate?: number; // e.g. 100.000đ / người
  waterPerRoomRate?: number; // e.g. 150.000đ / phòng
  trashRate: number; // 50.000đ / phòng hoặc người
  trashBillingMode?: TrashBillingMode;
  internetRate: number; // 100.000đ / phòng
  billingCloseDay?: number; // e.g. 25
  defaultDueDay?: number; // e.g. 28
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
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
}

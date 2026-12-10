import { BuildingSettings, Room, ServiceItem, Tenant, VehicleType } from '../types';
import { sanitizeRoomCode } from './roomValidation';

export interface VehicleOption {
  value: VehicleType;
  label: string;
  shortLabel: string;
  needsPlate: boolean;
  defaultMonthlyFee: number;
}

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    value: 'none',
    label: 'Không đi xe',
    shortLabel: 'Không đi xe',
    needsPlate: false,
    defaultMonthlyFee: 0
  },
  {
    value: 'motorbike',
    label: 'Xe máy (100.000đ/tháng)',
    shortLabel: 'Xe máy',
    needsPlate: true,
    defaultMonthlyFee: 100000
  },
  {
    value: 'electric_bike',
    label: 'Xe điện — xe đạp/máy điện (100.000đ/tháng)',
    shortLabel: 'Xe điện',
    needsPlate: true,
    defaultMonthlyFee: 100000
  },
  {
    value: 'bicycle',
    label: 'Xe đạp (Miễn phí)',
    shortLabel: 'Xe đạp',
    needsPlate: false,
    defaultMonthlyFee: 0
  }
];

export const PARKING_POLICY_NOTE =
  'Khu trọ nhận Xe máy & Xe điện (100.000đ/xe/tháng), Xe đạp (miễn phí) — không nhận ô tô.';

export function getVehicleOption(type?: VehicleType | string): VehicleOption {
  const normalized = normalizeVehicleType(type);
  return VEHICLE_OPTIONS.find((opt) => opt.value === normalized) || VEHICLE_OPTIONS[0];
}

/**
 * Chuẩn hóa loại phương tiện (tương thích ngược: dữ liệu cũ có 'car' sẽ chuyển an toàn về 'motorbike').
 */
export function normalizeVehicleType(type?: VehicleType | string): VehicleType {
  if (type === 'none' || type === 'motorbike' || type === 'electric_bike' || type === 'bicycle') {
    return type;
  }
  if (type === 'car') {
    return 'motorbike';
  }
  return 'none';
}

/**
 * Tương thích ngược với dữ liệu cũ: nếu chưa có vehicleType nhưng có biển số -> mặc định Xe máy,
 * ngược lại mặc định Không đi xe.
 */
export function resolveTenantVehicleType(
  tenant: Pick<Tenant, 'vehicleType' | 'plateNumber'>
): VehicleType {
  if (tenant.vehicleType) return normalizeVehicleType(tenant.vehicleType);
  if (tenant.plateNumber && tenant.plateNumber.trim()) return 'motorbike';
  return 'none';
}

export function formatTenantVehicle(
  tenant: Pick<Tenant, 'vehicleType' | 'vehicleName' | 'plateNumber'>
): string {
  const type = resolveTenantVehicleType(tenant);
  if (type === 'none') return 'Không đi xe';

  const opt = getVehicleOption(type);
  const parts: string[] = [opt.shortLabel];
  if (tenant.vehicleName?.trim()) {
    parts[0] = `${opt.shortLabel} (${tenant.vehicleName.trim()})`;
  }
  if (opt.needsPlate && tenant.plateNumber?.trim()) {
    parts.push(tenant.plateNumber.trim().toUpperCase());
  }
  return parts.join(' • ');
}

/**
 * Lấy danh sách toàn bộ khách đang lưu trú (chưa kết thúc) của một phòng,
 * ưu tiên khách thuê chính đứng đầu.
 */
export function getActiveTenantsForRoom(
  tenants: Tenant[],
  room: Pick<Room, 'id' | 'code' | 'tenantId'>
): Tenant[] {
  const cleanCode = sanitizeRoomCode(room.code);
  const active = tenants.filter(
    (t) =>
      t.status !== 'ended' &&
      (t.roomId === room.id || (t.roomCode && sanitizeRoomCode(t.roomCode) === cleanCode))
  );

  return active.sort((a, b) => {
    const aPrimary = a.isPrimary || a.id === room.tenantId ? 1 : 0;
    const bPrimary = b.isPrimary || b.id === room.tenantId ? 1 : 0;
    return bPrimary - aPrimary;
  });
}

export interface VehicleFeeBreakdownItem {
  type: VehicleType;
  label: string;
  count: number;
  unitFee: number;
  subtotal: number;
}

export interface RoomVehicleSummary {
  totalVehicles: number;
  billableVehicles: number;
  summaryText: string;
  parkingFee: number;
  parkingUnitFee: number;
  breakdown: VehicleFeeBreakdownItem[];
}

export function getParkingUnitFee(services?: ServiceItem[]): number {
  const parkingService = services?.find(
    (s) => s.id === 's5' || s.name.toLowerCase().includes('xe')
  );
  return parkingService ? parkingService.price : 100000;
}

/**
 * Thống kê tổng phương tiện của các khách trong phòng và tính phí giữ xe tự động:
 * Xe máy = 100k/xe, Xe điện = 100k/xe, Xe đạp = 0đ, Không đi xe = 0đ (không nhận ô tô).
 */
export function getRoomVehicleSummary(
  roomTenants: Tenant[],
  services?: ServiceItem[]
): RoomVehicleSummary {
  const parkingUnitFee = getParkingUnitFee(services);

  const counts: Record<VehicleType, number> = {
    none: 0,
    motorbike: 0,
    electric_bike: 0,
    bicycle: 0
  };

  for (const tenant of roomTenants) {
    const type = resolveTenantVehicleType(tenant);
    counts[type] += 1;
  }

  const breakdown: VehicleFeeBreakdownItem[] = [];
  const summaryParts: string[] = [];
  let totalVehicles = 0;
  let billableVehicles = 0;
  let parkingFee = 0;

  (['motorbike', 'electric_bike', 'bicycle'] as VehicleType[]).forEach((type) => {
    const count = counts[type];
    if (count > 0) {
      const opt = getVehicleOption(type);
      const unitFee = type === 'motorbike' || type === 'electric_bike' ? parkingUnitFee : 0;
      const subtotal = count * unitFee;
      totalVehicles += count;
      if (unitFee > 0) {
        billableVehicles += count;
      }
      parkingFee += subtotal;
      summaryParts.push(`${count} ${opt.shortLabel}`);
      breakdown.push({
        type,
        label: opt.shortLabel,
        count,
        unitFee,
        subtotal
      });
    }
  });

  return {
    totalVehicles,
    billableVehicles,
    summaryText: summaryParts.length > 0 ? summaryParts.join(', ') : 'Không đi xe',
    parkingFee,
    parkingUnitFee,
    breakdown
  };
}

/**
 * Kiểm tra phòng có sử dụng tiện nghi Wifi hay không (tự động nhận diện theo cấu hình phòng).
 */
export function roomHasWifiAmenity(room: Pick<Room, 'amenities'>): boolean {
  return (room.amenities || []).some((item) => item.trim().toLowerCase() === 'wifi');
}

export interface RoomMonthlyFeeBreakdown {
  roomTenants: Tenant[];
  occupantCount: number;
  billableOccupants: number;
  hasWifi: boolean;
  wifiFee: number;
  trashFee: number;
  trashBillingMode: 'per_room' | 'per_person';
  waterBillingMode: 'meter' | 'per_person' | 'per_room';
  fixedWaterFee: number;
  parkingFee: number;
  totalServiceFee: number;
  vehicleSummary: RoomVehicleSummary;
}

/**
 * Bộ tính toán chi phí dịch vụ tự động thống nhất cho một phòng:
 * - Tự nhận diện Wifi theo tiện nghi của phòng (tính theo phòng/tháng)
 * - Tự nhận diện phí giữ xe từ toàn bộ khách thuê & người ở cùng (Xe máy & Xe điện)
 * - Tính phí vệ sinh & rác linh hoạt theo Phòng hoặc theo Đầu người
 * - Tính sẵn tiền nước khoán (nếu tòa nhà chọn nước theo Đầu người hoặc Khoán theo phòng)
 */
export function getRoomMonthlyFeeBreakdown(
  room: Pick<Room, 'id' | 'code' | 'tenantId' | 'amenities'>,
  tenants: Tenant[],
  settings: Pick<
    BuildingSettings,
    | 'internetRate'
    | 'trashRate'
    | 'trashBillingMode'
    | 'waterBillingMode'
    | 'waterPerPersonRate'
    | 'waterPerRoomRate'
  >,
  services?: ServiceItem[],
  includeWifiOverride?: boolean
): RoomMonthlyFeeBreakdown {
  const roomTenants = getActiveTenantsForRoom(tenants, room);
  const vehicleSummary = getRoomVehicleSummary(roomTenants, services);
  const occupantCount = roomTenants.length;
  const billableOccupants = Math.max(1, occupantCount);

  const hasWifi =
    includeWifiOverride !== undefined ? includeWifiOverride : roomHasWifiAmenity(room);
  const wifiFee = hasWifi ? settings.internetRate : 0;

  const trashBillingMode = settings.trashBillingMode || 'per_room';
  const trashFee =
    trashBillingMode === 'per_person'
      ? settings.trashRate * billableOccupants
      : settings.trashRate;

  const waterBillingMode = settings.waterBillingMode || 'meter';
  let fixedWaterFee = 0;
  if (waterBillingMode === 'per_person') {
    fixedWaterFee = (settings.waterPerPersonRate ?? 100000) * billableOccupants;
  } else if (waterBillingMode === 'per_room') {
    fixedWaterFee = settings.waterPerRoomRate ?? 150000;
  }

  const parkingFee = vehicleSummary.parkingFee;
  const totalServiceFee = wifiFee + trashFee + parkingFee;

  return {
    roomTenants,
    occupantCount,
    billableOccupants,
    hasWifi,
    wifiFee,
    trashFee,
    trashBillingMode,
    waterBillingMode,
    fixedWaterFee,
    parkingFee,
    totalServiceFee,
    vehicleSummary
  };
}


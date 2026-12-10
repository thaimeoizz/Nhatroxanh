import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Check,
  AlertCircle,
  Sparkles,
  Plus,
  Trash2,
  CalendarDays,
  Users,
  Car,
  AlertTriangle,
  Crown
} from 'lucide-react';
import {
  Contract,
  Room,
  RoomOccupantInput,
  RoomRentalSyncPayload,
  RoomStatus,
  Tenant,
  VehicleType
} from '../types';
import {
  findRoomDuplicates,
  getNextAvailableRoomSuggestion,
  RoomMutationResult,
  sanitizeRoomCode,
  sanitizeRoomName
} from '../utils/roomValidation';
import {
  findActiveContractForRoom,
  formatDateVN,
  getDaysRemaining,
  getRelativeIsoDate,
  parseLocalDate
} from '../utils/contractUtils';
import {
  getActiveTenantsForRoom,
  getVehicleOption,
  PARKING_POLICY_NOTE,
  resolveTenantVehicleType,
  VEHICLE_OPTIONS
} from '../utils/vehicleUtils';

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomData: any, rentalSync?: RoomRentalSyncPayload) => RoomMutationResult | void;
  initialRoom?: Room | null;
  initialForceRented?: boolean;
  existingRooms: Room[];
  existingTenants: Tenant[];
  existingContracts: Contract[];
}

const AVAILABLE_AMENITIES = [
  'Máy lạnh',
  'Tủ lạnh',
  'Gác lửng',
  'Bình nóng lạnh',
  'Máy giặt riêng',
  'Ban công',
  'Wifi',
  'Tủ quần áo',
  'Bếp nấu'
];

const createEmptyOccupant = (isPrimary = false): RoomOccupantInput => ({
  name: '',
  phone: '',
  idCard: '',
  email: '',
  hometown: '',
  vehicleType: 'none',
  vehicleName: '',
  plateNumber: '',
  isPrimary
});

const addMonthsToIso = (isoDate: string, months: number): string => {
  const base = parseLocalDate(isoDate) || new Date();
  const targetMonthIndex = base.getMonth() + months;
  const targetYear = base.getFullYear() + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(base.getDate(), lastDayOfTargetMonth);
  const y = targetYear;
  const m = String(normalizedMonth + 1).padStart(2, '0');
  const d = String(clampedDay).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const RoomModal: React.FC<RoomModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRoom,
  initialForceRented = false,
  existingRooms,
  existingTenants,
  existingContracts
}) => {
  const isEditing = Boolean(initialRoom);
  const isQuickRentFlow = Boolean(initialRoom && initialForceRented && initialRoom.status !== 'rented');
  const primaryOccupantInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    price: 3000000,
    deposit: 3000000,
    floor: 1,
    area: 25,
    maxOccupants: 2,
    status: 'available' as RoomStatus,
    amenities: ['Máy lạnh', 'Gác lửng', 'Bình nóng lạnh'] as string[],
    note: ''
  });

  const [leaseStartDate, setLeaseStartDate] = useState<string>(() => getRelativeIsoDate(0));
  const [leaseEndDate, setLeaseEndDate] = useState<string>(() =>
    addMonthsToIso(getRelativeIsoDate(0), 12)
  );
  const [initialElectricReading, setInitialElectricReading] = useState<string>('');
  const [initialWaterReading, setInitialWaterReading] = useState<string>('');
  const [occupants, setOccupants] = useState<RoomOccupantInput[]>([createEmptyOccupant(true)]);

  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setSubmitted(false);
    setSubmitError(null);
    const todayIso = getRelativeIsoDate(0);

    if (initialRoom) {
      const targetStatus: RoomStatus = initialForceRented ? 'rented' : initialRoom.status;
      setFormData({
        code: initialRoom.code,
        name: initialRoom.name,
        price: initialRoom.price,
        deposit: initialRoom.deposit || initialRoom.price,
        floor: initialRoom.floor,
        area: initialRoom.area || 25,
        maxOccupants: initialRoom.maxOccupants || 2,
        status: targetStatus,
        amenities: initialRoom.amenities || ['Máy lạnh', 'Gác lửng'],
        note: initialRoom.note || ''
      });

      const activeContract = findActiveContractForRoom(existingContracts, initialRoom);
      if (activeContract && !initialForceRented) {
        setLeaseStartDate(activeContract.startDate);
        setLeaseEndDate(activeContract.endDate);
      } else {
        setLeaseStartDate(todayIso);
        setLeaseEndDate(addMonthsToIso(todayIso, 12));
      }

      const initElec =
        initialRoom.initialElectricReading ?? activeContract?.initialElectricReading;
      const initWat =
        initialRoom.initialWaterReading ?? activeContract?.initialWaterReading;
      setInitialElectricReading(initElec !== undefined ? String(initElec) : '');
      setInitialWaterReading(initWat !== undefined ? String(initWat) : '');

      const activeTenants = getActiveTenantsForRoom(existingTenants, initialRoom);
      if (activeTenants.length > 0 && !initialForceRented) {
        setOccupants(
          activeTenants.map((t, idx) => ({
            id: t.id,
            name: t.name,
            phone: t.phone || '',
            idCard: t.idCard || '',
            email: t.email || '',
            hometown: t.hometown || '',
            vehicleType: resolveTenantVehicleType(t),
            vehicleName: t.vehicleName || '',
            plateNumber: t.plateNumber || '',
            isPrimary: idx === 0
          }))
        );
      } else if (initialRoom.status === 'rented' && initialRoom.tenantName && !initialForceRented) {
        setOccupants([
          {
            ...createEmptyOccupant(true),
            name: initialRoom.tenantName
          }
        ]);
      } else {
        setOccupants([createEmptyOccupant(true)]);
      }

      if (initialForceRented) {
        setTimeout(() => {
          primaryOccupantInputRef.current?.focus();
          primaryOccupantInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    } else {
      setFormData({
        code: '',
        name: '',
        price: 3000000,
        deposit: 3000000,
        floor: 1,
        area: 25,
        maxOccupants: 2,
        status: 'available',
        amenities: ['Máy lạnh', 'Gác lửng', 'Bình nóng lạnh'],
        note: ''
      });
      setLeaseStartDate(todayIso);
      setLeaseEndDate(addMonthsToIso(todayIso, 12));
      setInitialElectricReading('');
      setInitialWaterReading('');
      setOccupants([createEmptyOccupant(true)]);
    }
  }, [initialRoom, initialForceRented, isOpen, existingTenants, existingContracts]);

  const { codeConflict, nameConflict, hasDuplicate } = useMemo(
    () => findRoomDuplicates(existingRooms, formData.code, formData.name, initialRoom?.id),
    [existingRooms, formData.code, formData.name, initialRoom?.id]
  );

  const suggestedRoom = useMemo(
    () => getNextAvailableRoomSuggestion(existingRooms, formData.floor, initialRoom?.id),
    [existingRooms, formData.floor, initialRoom?.id]
  );

  const leaseDateRangeError = useMemo(() => {
    if (formData.status !== 'rented') return null;
    if (!leaseStartDate || !leaseEndDate) {
      return 'Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc thuê.';
    }
    const start = parseLocalDate(leaseStartDate);
    const end = parseLocalDate(leaseEndDate);
    if (!start || !end) return 'Định dạng ngày thuê không hợp lệ.';
    if (end.getTime() < start.getTime()) {
      return 'Ngày kết thúc hợp đồng phải lớn hơn hoặc bằng ngày bắt đầu thuê.';
    }
    return null;
  }, [formData.status, leaseStartDate, leaseEndDate]);

  const leaseSummary = useMemo(() => {
    const start = parseLocalDate(leaseStartDate);
    const end = parseLocalDate(leaseEndDate);
    if (!start || !end || end.getTime() < start.getTime()) return null;
    const totalDays = Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    const daysRemaining = getDaysRemaining(leaseEndDate);
    return {
      totalDays,
      daysRemaining,
      formattedRange: `${formatDateVN(leaseStartDate)} → ${formatDateVN(leaseEndDate)}`
    };
  }, [leaseStartDate, leaseEndDate]);

  if (!isOpen) return null;

  const isCodeEmpty = !formData.code.trim();
  const isNameEmpty = !formData.name.trim();
  const isRented = formData.status === 'rented';
  const isOverCapacity = isRented && occupants.length > formData.maxOccupants;

  const codeError = codeConflict
    ? `Mã phòng "${sanitizeRoomCode(formData.code)}" đã tồn tại (${codeConflict.name}).`
    : submitted && isCodeEmpty
      ? 'Vui lòng nhập mã phòng.'
      : null;

  const nameError = nameConflict
    ? `Tên phòng "${sanitizeRoomName(formData.name)}" đã tồn tại (${nameConflict.code}).`
    : submitted && isNameEmpty
      ? 'Vui lòng nhập tên phòng.'
      : null;

  const applySuggestion = () => {
    setFormData((prev) => ({
      ...prev,
      code: suggestedRoom.code,
      name: suggestedRoom.name
    }));
    setSubmitError(null);
  };

  const handleStatusChange = (nextStatus: RoomStatus) => {
    setFormData((prev) => ({ ...prev, status: nextStatus }));
    if (nextStatus === 'rented' && occupants.length === 0) {
      setOccupants([createEmptyOccupant(true)]);
    }
    setSubmitError(null);
  };

  const applyDurationPreset = (months: number) => {
    const baseStart = leaseStartDate || getRelativeIsoDate(0);
    setLeaseStartDate(baseStart);
    setLeaseEndDate(addMonthsToIso(baseStart, months));
    setSubmitError(null);
  };

  const handleAddOccupant = () => {
    setOccupants((prev) => [...prev, createEmptyOccupant(prev.length === 0)]);
    setSubmitError(null);
  };

  const handleRemoveOccupant = (index: number) => {
    setOccupants((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, idx) => idx !== index);
      return next.map((occ, idx) => ({ ...occ, isPrimary: idx === 0 }));
    });
    setSubmitError(null);
  };

  const handleSetPrimaryOccupant = (index: number) => {
    if (index === 0) return;
    setOccupants((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const rest = prev.filter((_, idx) => idx !== index);
      return [target, ...rest].map((occ, idx) => ({ ...occ, isPrimary: idx === 0 }));
    });
  };

  const handleUpdateOccupant = <K extends keyof RoomOccupantInput>(
    index: number,
    field: K,
    value: RoomOccupantInput[K]
  ) => {
    setOccupants((prev) =>
      prev.map((occ, idx) => {
        if (idx !== index) return occ;
        if (field === 'vehicleType') {
          const nextType = value as VehicleType;
          const opt = getVehicleOption(nextType);
          return {
            ...occ,
            vehicleType: nextType,
            plateNumber: opt.needsPlate ? occ.plateNumber || '' : '',
            vehicleName: nextType === 'none' ? '' : occ.vehicleName || ''
          };
        }
        return { ...occ, [field]: value };
      })
    );
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError(null);

    if (isCodeEmpty || isNameEmpty || hasDuplicate) {
      return;
    }

    if (isRented) {
      if (leaseDateRangeError) {
        setSubmitError(leaseDateRangeError);
        return;
      }

      const emptyNameIndex = occupants.findIndex((o) => !o.name.trim());
      if (occupants.length === 0 || emptyNameIndex !== -1) {
        setSubmitError(
          emptyNameIndex === 0
            ? 'Vui lòng nhập họ và tên cho Khách thuê chính.'
            : `Vui lòng nhập họ và tên cho Người ở cùng #${emptyNameIndex + 1} (hoặc xóa thẻ trống).`
        );
        return;
      }
    }

    const cleanCode = sanitizeRoomCode(formData.code);
    const cleanName = sanitizeRoomName(formData.name);

    const sanitizedOccupants: RoomOccupantInput[] = isRented
      ? occupants.map((occ, idx) => {
          const opt = getVehicleOption(occ.vehicleType);
          return {
            ...occ,
            name: occ.name.trim(),
            phone: occ.phone.trim(),
            idCard: occ.idCard.trim(),
            email: occ.email?.trim() || '',
            hometown: occ.hometown?.trim() || '',
            vehicleType: occ.vehicleType,
            vehicleName: occ.vehicleType === 'none' ? '' : occ.vehicleName?.trim() || '',
            plateNumber: opt.needsPlate ? (occ.plateNumber?.trim().toUpperCase() || '') : '',
            isPrimary: idx === 0
          };
        })
      : [];

    const rentalSync: RoomRentalSyncPayload | undefined = isRented
      ? {
          leaseStartDate,
          leaseEndDate,
          occupants: sanitizedOccupants
        }
      : undefined;

    const primaryTenantName = isRented ? sanitizedOccupants[0]?.name : undefined;

    const parsedInitElectric =
      isRented && initialElectricReading.trim() !== '' && Number(initialElectricReading) >= 0
        ? Number(initialElectricReading)
        : undefined;
    const parsedInitWater =
      isRented && initialWaterReading.trim() !== '' && Number(initialWaterReading) >= 0
        ? Number(initialWaterReading)
        : undefined;

    const payload =
      isEditing && initialRoom
        ? {
            ...initialRoom,
            ...formData,
            code: cleanCode,
            name: cleanName,
            tenantName: primaryTenantName,
            initialElectricReading: parsedInitElectric,
            initialWaterReading: parsedInitWater
          }
        : {
            ...formData,
            code: cleanCode,
            name: cleanName,
            tenantName: primaryTenantName,
            initialElectricReading: parsedInitElectric,
            initialWaterReading: parsedInitWater
          };

    const result = onSave(payload, rentalSync);
    if (result?.pendingConfirmation) {
      return;
    }
    if (result && !result.success) {
      setSubmitError(result.error || 'Không thể lưu phòng do dữ liệu bị trùng lặp.');
      return;
    }

    onClose();
  };

  const toggleAmenity = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item]
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Sticky Header */}
        <div className="bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {isQuickRentFlow
                ? `Cho thuê phòng: ${initialRoom?.name} (${initialRoom?.code})`
                : isEditing
                  ? `Chỉnh sửa phòng: ${initialRoom?.name}`
                  : 'Thêm phòng mới'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isQuickRentFlow
                ? 'Nhập thời hạn hợp đồng, thông tin khách thuê và phương tiện — tự động tạo hợp đồng & hóa đơn chờ điện nước'
                : 'Cấu hình thông tin phòng, thời gian thuê, khách thuê và phương tiện đi lại'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto p-6 space-y-5">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Room Identity */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mã phòng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  aria-invalid={Boolean(codeError)}
                  value={formData.code}
                  onChange={(e) => {
                    setFormData({ ...formData, code: e.target.value.toUpperCase() });
                    setSubmitError(null);
                  }}
                  placeholder={`Ví dụ: ${suggestedRoom.code}`}
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-hidden transition-colors ${
                    codeError
                      ? 'border-red-400 bg-red-50/40 text-red-900 focus:border-red-500'
                      : 'border-slate-200 focus:border-blue-500'
                  }`}
                />
                {codeError && (
                  <p className="mt-1.5 flex items-start gap-1 text-xs font-medium text-red-600">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{codeError}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên phòng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  aria-invalid={Boolean(nameError)}
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    setSubmitError(null);
                  }}
                  placeholder={`Ví dụ: ${suggestedRoom.name}`}
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-hidden transition-colors ${
                    nameError
                      ? 'border-red-400 bg-red-50/40 text-red-900 focus:border-red-500'
                      : 'border-slate-200 focus:border-blue-500'
                  }`}
                />
                {nameError && (
                  <p className="mt-1.5 flex items-start gap-1 text-xs font-medium text-red-600">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>
            </div>

            {(!isEditing || hasDuplicate) && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-100 text-xs">
                <div className="flex items-center gap-1.5 text-blue-800">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>
                    Gợi ý mã kế tiếp (Tầng {formData.floor}):{' '}
                    <strong className="font-semibold">
                      {suggestedRoom.code} — {suggestedRoom.name}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={applySuggestion}
                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors cursor-pointer"
                >
                  Dùng gợi ý
                </button>
              </div>
            )}
          </div>

          {/* Pricing & Dimensions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Giá thuê (VNĐ/tháng)
              </label>
              <input
                type="number"
                step="50000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tiền đặt cọc (VNĐ)
              </label>
              <input
                type="number"
                step="50000"
                value={formData.deposit}
                onChange={(e) => setFormData({ ...formData, deposit: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tầng</label>
              <select
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              >
                <option value={1}>Tầng 1</option>
                <option value={2}>Tầng 2</option>
                <option value={3}>Tầng 3</option>
                <option value={4}>Tầng 4</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diện tích (m²)</label>
              <input
                type="number"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tối đa (người)</label>
              <input
                type="number"
                min={1}
                value={formData.maxOccupants}
                onChange={(e) =>
                  setFormData({ ...formData, maxOccupants: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Trạng thái</label>
              <select
                value={formData.status}
                onChange={(e) => handleStatusChange(e.target.value as RoomStatus)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
              >
                <option value="available">Trống (Sẵn sàng)</option>
                <option value="rented">Đang thuê</option>
                <option value="maintenance">Đang bảo trì</option>
              </select>
            </div>
          </div>

          {/* Rental Duration + Occupants + Vehicles (only when status === 'rented') */}
          {isRented && (
            <div className="space-y-4 pt-1">
              {/* Section 1: Lease Period */}
              <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                      <CalendarDays className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                        Thời gian thuê & Hợp đồng
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Tự động đồng bộ sang mục Hợp đồng và đếm ngày còn lại
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[3, 6, 12].map((months) => (
                      <button
                        key={months}
                        type="button"
                        onClick={() => applyDurationPreset(months)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        {months} tháng
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ngày bắt đầu thuê <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={leaseStartDate}
                      onChange={(e) => {
                        setLeaseStartDate(e.target.value);
                        setSubmitError(null);
                      }}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ngày kết thúc hợp đồng <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={leaseEndDate}
                      onChange={(e) => {
                        setLeaseEndDate(e.target.value);
                        setSubmitError(null);
                      }}
                      className={`w-full px-3 py-2 bg-white border rounded-lg text-sm focus:outline-hidden ${
                        leaseDateRangeError
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-blue-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Chỉ số bàn giao điện nước ban đầu */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chỉ số điện bàn giao (kWh)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={initialElectricReading}
                      onChange={(e) => setInitialElectricReading(e.target.value)}
                      placeholder="VD: 1250 (dùng làm Số cũ kỳ đầu)"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chỉ số nước bàn giao (m³)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={initialWaterReading}
                      onChange={(e) => setInitialWaterReading(e.target.value)}
                      placeholder="VD: 84.5 (dùng làm Số cũ kỳ đầu)"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                {leaseDateRangeError ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{leaseDateRangeError}</span>
                  </p>
                ) : (
                  leaseSummary && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/80 border border-blue-100 text-xs">
                      <span className="text-slate-600">
                        Thời hạn: <strong className="text-slate-800">{leaseSummary.formattedRange}</strong>{' '}
                        ({leaseSummary.totalDays} ngày)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                          leaseSummary.daysRemaining < 0
                            ? 'bg-rose-100 text-rose-700'
                            : leaseSummary.daysRemaining <= 30
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {leaseSummary.daysRemaining < 0
                          ? `Quá hạn ${Math.abs(leaseSummary.daysRemaining)} ngày`
                          : leaseSummary.daysRemaining === 0
                            ? 'Hết hạn hôm nay'
                            : `Còn ${leaseSummary.daysRemaining} ngày`}
                      </span>
                    </div>
                  )
                )}
              </div>

              {/* Section 2: Occupants & Vehicles */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                          Khách thuê & Người ở cùng
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            isOverCapacity
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200/80 text-slate-700'
                          }`}
                        >
                          {occupants.length}/{formData.maxOccupants} người
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Bấm dấu + để thêm người ở cùng và khai báo phương tiện từng người
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddOccupant}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm người ở cùng</span>
                  </button>
                </div>

                {/* Capacity Warning Banner */}
                {isOverCapacity && (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Số người ở (<strong>{occupants.length} người</strong>) đang vượt mức tối đa của phòng (
                        <strong>{formData.maxOccupants} người</strong>).
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, maxOccupants: occupants.length }))
                      }
                      className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      Tăng tối đa lên {occupants.length} người
                    </button>
                  </div>
                )}

                {/* Occupant Cards */}
                <div className="space-y-3">
                  {occupants.map((occ, idx) => {
                    const isPrimary = idx === 0;
                    const vehicleOpt = getVehicleOption(occ.vehicleType);
                    const hasNameError = submitted && !occ.name.trim();

                    return (
                      <div
                        key={occ.id || `occupant-${idx}`}
                        className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                isPrimary
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {isPrimary && <Crown className="w-3 h-3" />}
                              {isPrimary ? 'Khách thuê chính (Đại diện HĐ)' : `Người ở cùng #${idx + 1}`}
                            </span>
                          </div>
                          {!isPrimary && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryOccupant(idx)}
                                className="px-2 py-1 rounded-md text-[11px] font-medium text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                              >
                                Đặt làm khách chính
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveOccupant(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                title="Xóa người ở cùng này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Personal Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Họ và tên <span className="text-red-500">*</span>
                            </label>
                            <input
                              ref={isPrimary ? primaryOccupantInputRef : undefined}
                              type="text"
                              value={occ.name}
                              onChange={(e) => handleUpdateOccupant(idx, 'name', e.target.value)}
                              placeholder={isPrimary ? 'Ví dụ: Nguyễn Văn An' : 'Ví dụ: Trần Minh Đức'}
                              className={`w-full px-3 py-1.5 border rounded-lg text-xs sm:text-sm focus:outline-hidden ${
                                hasNameError
                                  ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                                  : 'border-slate-200 focus:border-blue-500'
                              }`}
                            />
                            {hasNameError && (
                              <p className="mt-1 text-[11px] font-medium text-red-600">
                                Vui lòng nhập họ tên.
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Số điện thoại
                            </label>
                            <input
                              type="tel"
                              value={occ.phone}
                              onChange={(e) => handleUpdateOccupant(idx, 'phone', e.target.value)}
                              placeholder="Ví dụ: 0912 345 678"
                              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-hidden focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Số CCCD / CMND
                            </label>
                            <input
                              type="text"
                              value={occ.idCard}
                              onChange={(e) => handleUpdateOccupant(idx, 'idCard', e.target.value)}
                              placeholder="Ví dụ: 001201009876"
                              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-hidden focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Quê quán / Thường trú
                            </label>
                            <input
                              type="text"
                              value={occ.hometown || ''}
                              onChange={(e) => handleUpdateOccupant(idx, 'hometown', e.target.value)}
                              placeholder="Ví dụ: Nam Định"
                              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-hidden focus:border-blue-500"
                            />
                          </div>
                        </div>

                        {/* Vehicle Info */}
                        <div className="pt-2 border-t border-slate-100">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] mb-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                              <Car className="w-3.5 h-3.5 text-slate-400" />
                              <span>Phương tiện đi lại</span>
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {PARKING_POLICY_NOTE}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <select
                                value={occ.vehicleType}
                                onChange={(e) =>
                                  handleUpdateOccupant(
                                    idx,
                                    'vehicleType',
                                    e.target.value as VehicleType
                                  )
                                }
                                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm bg-white focus:outline-hidden focus:border-blue-500"
                              >
                                {VEHICLE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {occ.vehicleType === 'none' ? (
                              <div className="sm:col-span-2 flex items-center px-3 py-1.5 rounded-lg bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                                Khách không đi xe — không tính phí giữ xe
                              </div>
                            ) : (
                              <>
                                {vehicleOpt.needsPlate && (
                                  <div>
                                    <input
                                      type="text"
                                      value={occ.plateNumber || ''}
                                      onChange={(e) =>
                                        handleUpdateOccupant(
                                          idx,
                                          'plateNumber',
                                          e.target.value.toUpperCase()
                                        )
                                      }
                                      placeholder="Biển số (VD: 59P1-123.45)"
                                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-hidden focus:border-blue-500"
                                    />
                                  </div>
                                )}
                                <div className={vehicleOpt.needsPlate ? '' : 'sm:col-span-2'}>
                                  <input
                                    type="text"
                                    value={occ.vehicleName || ''}
                                    onChange={(e) =>
                                      handleUpdateOccupant(idx, 'vehicleName', e.target.value)
                                    }
                                    placeholder={
                                      occ.vehicleType === 'bicycle'
                                        ? 'Tên/Mô tả xe (VD: Xe đạp thể thao đen)'
                                        : 'Dòng xe (VD: Honda Vision, VinFast Evo)'
                                    }
                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-hidden focus:border-blue-500"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Amenities */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Tiện nghi phòng</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AVAILABLE_AMENITIES.map((amenity) => {
                const checked = formData.amenities.includes(amenity);
                return (
                  <button
                    type="button"
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left flex items-center justify-between transition-colors cursor-pointer ${
                      checked
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{amenity}</span>
                    {checked && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ghi chú</label>
            <textarea
              rows={2}
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="Ghi chú thêm về phòng (cửa sổ, ban công, tình trạng...)"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={hasDuplicate}
              className={`px-5 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors ${
                hasDuplicate
                  ? 'bg-slate-300 cursor-not-allowed'
                  : isQuickRentFlow
                    ? 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'
                    : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
              }`}
            >
              {isQuickRentFlow
                ? 'Xác nhận cho thuê & tạo hợp đồng'
                : isEditing
                  ? 'Lưu thay đổi'
                  : 'Thêm phòng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

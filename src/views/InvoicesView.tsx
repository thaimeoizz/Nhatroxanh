import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  CheckCircle2,
  Lock,
  Zap,
  Droplets,
  Wifi,
  Car,
  Calendar,
  History,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  X,
  Banknote,
  ArrowRightLeft,
  Save,
  CheckCheck,
  SlidersHorizontal,
  Plus,
  Download,
  RefreshCw,
  Clock
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import {
  Invoice,
  InvoiceAdjustment,
  Room,
  UtilityCloseEntry,
  WaterBillingMode
} from '../types';
import {
  compareMonthYearDesc,
  findActiveContractForRoom,
  getCurrentMonthYear,
  getDaysInMonthYear,
  getDefaultDueDateForMonth,
  getEffectiveInvoiceStatus,
  getInvoicePaidAmount,
  getInvoiceRemainingAmount,
  getPreviousMeterReadings,
  shiftMonthYear,
  suggestProRataDays
} from '../utils/contractUtils';
import {
  getParkingUnitFee,
  getRoomMonthlyFeeBreakdown
} from '../utils/vehicleUtils';
import { exportInvoicesToCsv } from '../utils/exportUtils';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

interface InvoicesViewProps {
  onViewInvoice: (invoice: Invoice) => void;
}

type MainSubTab = 'period' | 'history';
type StatusFilter = 'all' | 'pending_meter' | 'overdue' | 'unpaid' | 'paid';

interface RowDraft {
  oldElectric: string;
  newElectric: string;
  electricMeterReset: boolean;
  electricUsageOverride: string;
  oldWater: string;
  newWater: string;
  waterMeterReset: boolean;
  waterUsageOverride: string;
  includeWifiOverride?: boolean;
  useProRata: boolean;
  proRataDays: string;
  proRataTotalDays: number;
  adjustments: InvoiceAdjustment[];
  note: string;
}

interface PeriodRow {
  rowKey: string;
  room?: Room;
  roomId: string;
  roomCode: string;
  roomName: string;
  tenantName: string;
  roomPrice: number;
  liveRoomPrice: number;
  invoice?: Invoice;
  statusCategory: 'paid' | 'partial' | 'overdue' | 'unpaid' | 'pending_meter';
  isClosed: boolean;
  electricRate: number;
  waterRate: number;
  waterBillingMode: WaterBillingMode;
  liveWaterBillingMode: WaterBillingMode;
  occupantCount: number;
  fixedWaterFee: number;
  baseOldElectric: string;
  baseNewElectric: string;
  baseElectricReset: boolean;
  baseElectricUsageOverride: string;
  baseOldWater: string;
  baseNewWater: string;
  baseWaterReset: boolean;
  baseWaterUsageOverride: string;
  meterSourceLabel: string;
  defaultHasWifi: boolean;
  wifiFee: number;
  parkingFee: number;
  liveParkingFee: number;
  parkingSummary: string;
  trashFee: number;
  liveTrashFee: number;
  trashBillingMode: 'per_room' | 'per_person';
  baseUseProRata: boolean;
  baseProRataDays: string;
  baseProRataTotalDays: number;
  suggestedProRata: { isPartialMonth: boolean; days: number; totalDays: number };
  baseAdjustments: InvoiceAdjustment[];
  baseNote: string;
  hasHistoricalRates: boolean;
}

const parseNum = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

export const InvoicesView: React.FC<InvoicesViewProps> = ({ onViewInvoice }) => {
  const {
    rooms,
    tenants,
    contracts,
    invoices,
    utilities,
    services,
    settings,
    payInvoice,
    deleteInvoice,
    closeMonthlyUtilities
  } = useRental();

  const currentMonth = getCurrentMonthYear();
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [activeSubTab, setActiveSubTab] = useState<MainSubTab>('period');

  // === Tab 1 (Kỳ chốt sổ) state ===
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [defaultDueDate, setDefaultDueDate] = useState(() =>
    getDefaultDueDateForMonth(currentMonth, settings.defaultDueDay || 28)
  );
  const [drafts, setDrafts] = useState<Record<string, RowDraft>>({});

  // Reset drafts & update defaultDueDate when changing selectedMonth
  useEffect(() => {
    setDrafts({});
    setDefaultDueDate(getDefaultDueDateForMonth(selectedMonth, settings.defaultDueDay || 28));
  }, [selectedMonth, settings.defaultDueDay]);

  // === Tab 2 (Lịch sử theo tháng) state ===
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('all');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<StatusFilter>('all');
  const [historySearch, setHistorySearch] = useState('');
  const [collapsedMonths, setCollapsedMonths] = useState<Record<string, boolean>>({});

  // === Shared Modals & Feedback ===
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  // Payment modal state (supports partial payment)
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [payMethod, setPayMethod] = useState<'transfer' | 'cash'>('transfer');
  const [payAmountText, setPayAmountText] = useState<string>('');
  const [payNote, setPayNote] = useState<string>('');

  // Customization modal state (Pro-rata, Adjustments, Meter Reset, Note)
  const [customizingRowKey, setCustomizingRowKey] = useState<string | null>(null);
  const [newAdjLabel, setNewAdjLabel] = useState('');
  const [newAdjAmount, setNewAdjAmount] = useState('');
  const [newAdjKind, setNewAdjKind] = useState<'surcharge' | 'discount'>('surcharge');

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  };

  const openPayModal = (inv: Invoice) => {
    const remaining = getInvoiceRemainingAmount(inv);
    setPayingInvoice(inv);
    setPayMethod('transfer');
    setPayAmountText(String(remaining > 0 ? remaining : inv.total));
    setPayNote('');
  };

  const liveWaterMode: WaterBillingMode = settings.waterBillingMode || 'meter';
  const daysInSelectedMonth = getDaysInMonthYear(selectedMonth);

  // === Build unified rows for Selected Month ===
  const periodRows = useMemo<PeriodRow[]>(() => {
    const monthInvoices = invoices.filter((inv) => inv.month.trim() === selectedMonth);
    const invoiceByRoomId = new Map<string, Invoice>();
    monthInvoices.forEach((inv) => {
      if (!invoiceByRoomId.has(inv.roomId)) {
        invoiceByRoomId.set(inv.roomId, inv);
      }
    });

    const utilityByRoomId = new Map<string, (typeof utilities)[number]>();
    for (const u of utilities) {
      if (u.month.trim() === selectedMonth && !utilityByRoomId.has(u.roomId)) {
        utilityByRoomId.set(u.roomId, u);
      }
    }

    const rentedRooms = rooms.filter((r) => r.status === 'rented');
    const seenRoomIds = new Set<string>();
    const rows: PeriodRow[] = [];

    const buildRow = (room?: Room, inv?: Invoice): PeriodRow => {
      const roomId = room?.id || inv?.roomId || '';
      const utilityMatch = utilityByRoomId.get(roomId);
      const activeContract = room ? findActiveContractForRoom(contracts, room) : undefined;

      const isPaid = inv?.status === 'paid';
      const isPending = !inv || Boolean(inv.isMeterPending);
      const isClosed = Boolean(inv && !isPending);

      let statusCategory: PeriodRow['statusCategory'] = 'pending_meter';
      if (isPaid) {
        statusCategory = 'paid';
      } else if (isPending) {
        statusCategory = 'pending_meter';
      } else if (inv) {
        statusCategory = getEffectiveInvoiceStatus(inv);
      }

      // Auto-populate old meter readings from previous period or handover reading when pending
      const prevMeters = room
        ? getPreviousMeterReadings(room, selectedMonth, utilities, invoices, activeContract)
        : { oldElectric: 0, oldWater: 0, sourceLabel: '' };

      const hasPrevSource =
        prevMeters.sourceLabel === 'Chỉ số bàn giao phòng' ||
        prevMeters.sourceLabel.startsWith('Tự lấy từ kỳ');

      const baseOldE =
        !isPending && inv?.oldElectric !== undefined
          ? String(inv.oldElectric)
          : !isPending && utilityMatch
          ? String(utilityMatch.oldElectric)
          : hasPrevSource
          ? String(prevMeters.oldElectric)
          : '';
      const baseNewE =
        !isPending && inv?.newElectric !== undefined
          ? String(inv.newElectric)
          : !isPending && utilityMatch
          ? String(utilityMatch.newElectric)
          : '';

      const baseOldW =
        !isPending && inv?.oldWater !== undefined
          ? String(inv.oldWater)
          : !isPending && utilityMatch
          ? String(utilityMatch.oldWater)
          : hasPrevSource
          ? String(prevMeters.oldWater)
          : '';
      const baseNewW =
        !isPending && inv?.newWater !== undefined
          ? String(inv.newWater)
          : !isPending && utilityMatch
          ? String(utilityMatch.newWater)
          : '';

      const baseElectricReset = Boolean(inv?.electricMeterReset || utilityMatch?.electricMeterReset);
      const baseWaterReset = Boolean(inv?.waterMeterReset || utilityMatch?.waterMeterReset);
      const baseElectricUsageOverride =
        baseElectricReset && inv ? String(inv.electricUsage) : '';
      const baseWaterUsageOverride =
        baseWaterReset && inv ? String(inv.waterUsage) : '';

      const snapshotElectricRate =
        isClosed && inv
          ? inv.electricRate ??
            (inv.electricUsage > 0
              ? Math.round(inv.electricCost / inv.electricUsage)
              : settings.electricRate)
          : settings.electricRate;
      const snapshotWaterRate =
        isClosed && inv
          ? inv.waterRate ??
            (inv.waterUsage > 0
              ? Math.round(inv.waterCost / inv.waterUsage)
              : settings.waterRate)
          : settings.waterRate;

      const suggestedProRata = suggestProRataDays(activeContract?.startDate, selectedMonth);
      const baseUseProRata = Boolean(
        inv?.proRataDays &&
          inv?.proRataTotalDays &&
          inv.proRataDays < inv.proRataTotalDays
      );
      const baseProRataTotalDays = inv?.proRataTotalDays || daysInSelectedMonth;
      const baseProRataDays = baseUseProRata
        ? String(inv?.proRataDays)
        : String(suggestedProRata.days);
      const baseAdjustments: InvoiceAdjustment[] = inv?.adjustments ? [...inv.adjustments] : [];
      const baseNote = inv?.note || '';

      if (room) {
        const fees = getRoomMonthlyFeeBreakdown(room, tenants, settings, services);
        const defaultHasWifi = inv?.hasWifi !== undefined ? inv.hasWifi : fees.hasWifi;
        const wifiFee =
          isClosed && inv?.wifiCost !== undefined
            ? inv.wifiCost
            : defaultHasWifi
            ? settings.internetRate
            : 0;
        const parkingFee =
          isClosed && inv?.parkingCost !== undefined ? inv.parkingCost : fees.parkingFee;
        const parkingSummary =
          isClosed && inv?.parkingSummary
            ? inv.parkingSummary
            : fees.vehicleSummary.summaryText;
        const trashFee =
          isClosed && inv?.trashCost !== undefined ? inv.trashCost : fees.trashFee;
        const roomPrice = isClosed && inv ? inv.roomPrice : room.price;
        const rowWaterMode: WaterBillingMode =
          isClosed && inv?.waterBillingMode ? inv.waterBillingMode : fees.waterBillingMode;

        const hasHistoricalRates =
          isClosed &&
          (snapshotElectricRate !== settings.electricRate ||
            (rowWaterMode === 'meter' && snapshotWaterRate !== settings.waterRate) ||
            roomPrice !== room.price ||
            trashFee !== fees.trashFee ||
            parkingFee !== fees.parkingFee ||
            (defaultHasWifi && wifiFee !== settings.internetRate));

        return {
          rowKey: room.id,
          room,
          roomId: room.id,
          roomCode: room.code,
          roomName: room.name,
          tenantName:
            inv?.tenantName || room.tenantName || fees.roomTenants[0]?.name || 'Chưa rõ',
          roomPrice,
          liveRoomPrice: room.price,
          invoice: inv,
          statusCategory,
          isClosed,
          electricRate: snapshotElectricRate,
          waterRate: snapshotWaterRate,
          waterBillingMode: rowWaterMode,
          liveWaterBillingMode: fees.waterBillingMode,
          occupantCount: isClosed && inv?.occupantCount ? inv.occupantCount : fees.billableOccupants,
          fixedWaterFee: fees.fixedWaterFee,
          baseOldElectric: baseOldE,
          baseNewElectric: baseNewE,
          baseElectricReset,
          baseElectricUsageOverride,
          baseOldWater: baseOldW,
          baseNewWater: baseNewW,
          baseWaterReset,
          baseWaterUsageOverride,
          meterSourceLabel: hasPrevSource ? prevMeters.sourceLabel : '',
          defaultHasWifi,
          wifiFee,
          parkingFee,
          liveParkingFee: fees.parkingFee,
          parkingSummary,
          trashFee,
          liveTrashFee: fees.trashFee,
          trashBillingMode:
            isClosed && inv?.trashBillingMode ? inv.trashBillingMode : fees.trashBillingMode,
          baseUseProRata,
          baseProRataDays,
          baseProRataTotalDays,
          suggestedProRata,
          baseAdjustments,
          baseNote,
          hasHistoricalRates
        };
      }

      const safeInv = inv!;
      const fallbackWifiFee = safeInv.wifiCost ?? 0;
      const fallbackTrashFee = safeInv.trashCost ?? settings.trashRate;
      const fallbackWaterMode: WaterBillingMode = safeInv.waterBillingMode || 'meter';

      return {
        rowKey: safeInv.id,
        room: undefined,
        roomId: safeInv.roomId,
        roomCode: safeInv.roomCode,
        roomName: safeInv.roomCode,
        tenantName: safeInv.tenantName,
        roomPrice: safeInv.roomPrice,
        liveRoomPrice: safeInv.roomPrice,
        invoice: safeInv,
        statusCategory,
        isClosed,
        electricRate: snapshotElectricRate,
        waterRate: snapshotWaterRate,
        waterBillingMode: fallbackWaterMode,
        liveWaterBillingMode: fallbackWaterMode,
        occupantCount: safeInv.occupantCount || 1,
        fixedWaterFee: safeInv.waterCost || 0,
        baseOldElectric: baseOldE,
        baseNewElectric: baseNewE,
        baseElectricReset,
        baseElectricUsageOverride,
        baseOldWater: baseOldW,
        baseNewWater: baseNewW,
        baseWaterReset,
        baseWaterUsageOverride,
        meterSourceLabel: '',
        defaultHasWifi: Boolean(safeInv.hasWifi),
        wifiFee: fallbackWifiFee,
        parkingFee: safeInv.parkingCost ?? 0,
        liveParkingFee: safeInv.parkingCost ?? 0,
        parkingSummary: safeInv.parkingSummary || '—',
        trashFee: fallbackTrashFee,
        liveTrashFee: settings.trashRate,
        trashBillingMode: safeInv.trashBillingMode || 'per_room',
        baseUseProRata,
        baseProRataDays,
        baseProRataTotalDays,
        suggestedProRata: { isPartialMonth: false, days: daysInSelectedMonth, totalDays: daysInSelectedMonth },
        baseAdjustments,
        baseNote,
        hasHistoricalRates: false
      };
    };

    for (const room of rentedRooms) {
      seenRoomIds.add(room.id);
      rows.push(buildRow(room, invoiceByRoomId.get(room.id)));
    }

    for (const inv of monthInvoices) {
      if (!seenRoomIds.has(inv.roomId)) {
        rows.push(buildRow(undefined, inv));
      }
    }

    const priority: Record<PeriodRow['statusCategory'], number> = {
      pending_meter: 0,
      overdue: 1,
      partial: 2,
      unpaid: 3,
      paid: 4
    };

    return rows.sort((a, b) => {
      const diff = priority[a.statusCategory] - priority[b.statusCategory];
      if (diff !== 0) return diff;
      return a.roomCode.localeCompare(b.roomCode, 'vi');
    });
  }, [rooms, tenants, contracts, invoices, utilities, settings, services, selectedMonth, daysInSelectedMonth]);

  const makeDefaultDraft = (row: PeriodRow): RowDraft => ({
    oldElectric: row.baseOldElectric,
    newElectric: row.baseNewElectric,
    electricMeterReset: row.baseElectricReset,
    electricUsageOverride: row.baseElectricUsageOverride,
    oldWater: row.baseOldWater,
    newWater: row.baseNewWater,
    waterMeterReset: row.baseWaterReset,
    waterUsageOverride: row.baseWaterUsageOverride,
    includeWifiOverride: undefined,
    useProRata: row.baseUseProRata,
    proRataDays: row.baseProRataDays,
    proRataTotalDays: row.baseProRataTotalDays,
    adjustments: row.baseAdjustments,
    note: row.baseNote
  });

  const getEffectiveDraft = (row: PeriodRow): RowDraft => {
    return drafts[row.rowKey] || makeDefaultDraft(row);
  };

  const updateRowDraft = (row: PeriodRow, patch: Partial<RowDraft>) => {
    setDrafts((prev) => {
      const current = prev[row.rowKey] || makeDefaultDraft(row);
      return {
        ...prev,
        [row.rowKey]: { ...current, ...patch }
      };
    });
  };

  const computeRowMetrics = (row: PeriodRow) => {
    const draft = getEffectiveDraft(row);
    const adjustmentsChanged = draft.adjustments !== row.baseAdjustments;
    const isDirty =
      draft.oldElectric !== row.baseOldElectric ||
      draft.newElectric !== row.baseNewElectric ||
      draft.electricMeterReset !== row.baseElectricReset ||
      draft.electricUsageOverride !== row.baseElectricUsageOverride ||
      draft.oldWater !== row.baseOldWater ||
      draft.newWater !== row.baseNewWater ||
      draft.waterMeterReset !== row.baseWaterReset ||
      draft.waterUsageOverride !== row.baseWaterUsageOverride ||
      draft.useProRata !== row.baseUseProRata ||
      draft.proRataDays !== row.baseProRataDays ||
      draft.note !== row.baseNote ||
      adjustmentsChanged ||
      (draft.includeWifiOverride !== undefined &&
        draft.includeWifiOverride !== row.defaultHasWifi);

    const useFrozenSnapshot = row.isClosed && Boolean(row.invoice) && !isDirty;
    const effectiveWaterMode: WaterBillingMode = useFrozenSnapshot
      ? row.waterBillingMode
      : row.liveWaterBillingMode;

    const hasWifi = useFrozenSnapshot
      ? row.defaultHasWifi
      : draft.includeWifiOverride !== undefined
      ? draft.includeWifiOverride
      : row.defaultHasWifi;
    const wifiFee = useFrozenSnapshot ? row.wifiFee : hasWifi ? settings.internetRate : 0;

    // Pro-rata room price calculation
    const parsedProRataDays = parseNum(draft.proRataDays);
    const validProRata =
      draft.useProRata &&
      parsedProRataDays !== null &&
      parsedProRataDays > 0 &&
      parsedProRataDays < draft.proRataTotalDays;

    const appliedRoomPrice = useFrozenSnapshot
      ? row.roomPrice
      : validProRata && parsedProRataDays !== null
      ? Math.round((row.liveRoomPrice * parsedProRataDays) / draft.proRataTotalDays)
      : row.liveRoomPrice;

    const appliedParkingFee = useFrozenSnapshot ? row.parkingFee : row.liveParkingFee;
    const appliedTrashFee = useFrozenSnapshot ? row.trashFee : row.liveTrashFee;
    const serviceTotal =
      useFrozenSnapshot && row.invoice
        ? row.invoice.serviceCost
        : wifiFee + appliedParkingFee + appliedTrashFee;

    const oldE = parseNum(draft.oldElectric);
    const newE = parseNum(draft.newElectric);
    const overrideE = parseNum(draft.electricUsageOverride);
    const oldW = parseNum(draft.oldWater);
    const newW = parseNum(draft.newWater);
    const overrideW = parseNum(draft.waterUsageOverride);

    const hasElectricInputs = draft.electricMeterReset
      ? overrideE !== null && overrideE >= 0 && newE !== null && newE >= 0
      : oldE !== null && newE !== null;
    const electricInvalid = draft.electricMeterReset
      ? (overrideE !== null && overrideE < 0) || (newE !== null && newE < 0)
      : (oldE !== null && oldE < 0) ||
        (newE !== null && newE < 0) ||
        (oldE !== null && newE !== null && newE < oldE);

    const requiresWaterMeter = effectiveWaterMode === 'meter';
    const hasWaterInputs = !requiresWaterMeter
      ? true
      : draft.waterMeterReset
      ? overrideW !== null && overrideW >= 0 && newW !== null && newW >= 0
      : oldW !== null && newW !== null;
    const waterInvalid = !requiresWaterMeter
      ? false
      : draft.waterMeterReset
      ? (overrideW !== null && overrideW < 0) || (newW !== null && newW < 0)
      : (oldW !== null && oldW < 0) ||
        (newW !== null && newW < 0) ||
        (oldW !== null && newW !== null && newW < oldW);

    const electricUsage =
      useFrozenSnapshot && row.invoice
        ? row.invoice.electricUsage
        : draft.electricMeterReset
        ? overrideE !== null && overrideE >= 0
          ? Number(overrideE.toFixed(1))
          : 0
        : hasElectricInputs && !electricInvalid && oldE !== null && newE !== null
        ? Number((newE - oldE).toFixed(1))
        : 0;

    const waterUsage =
      useFrozenSnapshot && row.invoice
        ? row.invoice.waterUsage
        : !requiresWaterMeter
        ? 0
        : draft.waterMeterReset
        ? overrideW !== null && overrideW >= 0
          ? Number(overrideW.toFixed(1))
          : 0
        : hasWaterInputs && !waterInvalid && oldW !== null && newW !== null
        ? Number((newW - oldW).toFixed(1))
        : 0;

    const electricCost =
      useFrozenSnapshot && row.invoice
        ? row.invoice.electricCost
        : Math.round(electricUsage * settings.electricRate);

    const waterCost =
      useFrozenSnapshot && row.invoice
        ? row.invoice.waterCost
        : requiresWaterMeter
        ? Math.round(waterUsage * settings.waterRate)
        : row.fixedWaterFee;

    const adjustmentTotal =
      useFrozenSnapshot && row.invoice
        ? row.invoice.adjustmentTotal ?? 0
        : draft.adjustments.reduce((s, a) => s + (Number(a.amount) || 0), 0);

    const isAllMetersFilled = hasElectricInputs && hasWaterInputs;
    const isValidToClose =
      Boolean(row.room) &&
      row.statusCategory !== 'paid' &&
      isAllMetersFilled &&
      !electricInvalid &&
      !waterInvalid;

    const total =
      useFrozenSnapshot && row.invoice
        ? row.invoice.total
        : Math.max(0, appliedRoomPrice + electricCost + waterCost + serviceTotal + adjustmentTotal);

    const paidAmount = row.invoice ? getInvoicePaidAmount(row.invoice) : 0;
    const remainingAmount = row.invoice ? getInvoiceRemainingAmount(row.invoice) : total;

    const electricSpike = electricUsage > 400;
    const waterSpike = requiresWaterMeter && waterUsage > 25;

    return {
      draft,
      effectiveWaterMode,
      requiresWaterMeter,
      hasWifi,
      wifiFee,
      appliedRoomPrice,
      validProRata,
      parsedProRataDays,
      appliedParkingFee,
      appliedTrashFee,
      serviceTotal,
      adjustmentTotal,
      oldE,
      newE,
      overrideE,
      oldW,
      newW,
      overrideW,
      electricUsage,
      waterUsage,
      electricCost,
      waterCost,
      electricInvalid,
      waterInvalid,
      electricSpike,
      waterSpike,
      isAllMetersFilled,
      isValidToClose,
      isDirty,
      useFrozenSnapshot,
      total,
      paidAmount,
      remainingAmount
    };
  };

  // Tính toán metrics đúng 1 lần duy nhất cho mỗi phòng rồi tái sử dụng ở cả KPI và bảng hiển thị
  const metricsByRowKey = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeRowMetrics>>();
    for (const row of periodRows) {
      map.set(row.rowKey, computeRowMetrics(row));
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodRows, drafts, settings]);

  // === Selected Month KPI Stats ===
  const periodStats = useMemo(() => {
    let totalExpected = 0;
    let paidAmount = 0;
    let paidCount = 0;
    let remainingDebt = 0;
    let unpaidOrPartialCount = 0;
    let overdueCount = 0;
    let pendingMeterCount = 0;
    let readyToBatchCloseCount = 0;

    for (const row of periodRows) {
      const m = metricsByRowKey.get(row.rowKey)!;
      totalExpected += m.total;
      if (row.statusCategory === 'paid') {
        paidAmount += m.total;
        paidCount += 1;
      } else if (row.statusCategory === 'pending_meter') {
        pendingMeterCount += 1;
        if (m.isValidToClose) readyToBatchCloseCount += 1;
      } else {
        paidAmount += m.paidAmount;
        remainingDebt += m.remainingAmount;
        unpaidOrPartialCount += 1;
        if (row.statusCategory === 'overdue') overdueCount += 1;
        if (m.isValidToClose && m.isDirty) readyToBatchCloseCount += 1;
      }
    }

    return {
      totalExpected,
      paidAmount,
      paidCount,
      remainingDebt,
      unpaidOrPartialCount,
      overdueCount,
      pendingMeterCount,
      readyToBatchCloseCount
    };
  }, [periodRows, metricsByRowKey]);

  const deferredSearchTerm = useDeferredValue(searchTerm);

  const filteredPeriodRows = useMemo(() => {
    const q = deferredSearchTerm.trim().toLowerCase();
    return periodRows.filter((row) => {
      if (statusFilter === 'pending_meter' && row.statusCategory !== 'pending_meter') return false;
      if (statusFilter === 'overdue' && row.statusCategory !== 'overdue') return false;
      if (
        statusFilter === 'unpaid' &&
        row.statusCategory !== 'unpaid' &&
        row.statusCategory !== 'partial' &&
        row.statusCategory !== 'overdue'
      ) {
        return false;
      }
      if (statusFilter === 'paid' && row.statusCategory !== 'paid') return false;
      if (!q) return true;
      return (
        row.roomCode.toLowerCase().includes(q) ||
        row.roomName.toLowerCase().includes(q) ||
        row.tenantName.toLowerCase().includes(q) ||
        (row.invoice?.invoiceCode.toLowerCase().includes(q) ?? false)
      );
    });
  }, [periodRows, deferredSearchTerm, statusFilter]);

  const buildCloseEntry = (row: PeriodRow): UtilityCloseEntry | null => {
    const m = computeRowMetrics(row);
    if (!m.isValidToClose) return null;

    const oldElectric = Math.max(0, m.oldE ?? 0);
    const newElectric = Math.max(0, m.newE ?? 0);
    const oldWater = m.requiresWaterMeter ? Math.max(0, m.oldW ?? 0) : 0;
    const newWater = m.requiresWaterMeter ? Math.max(0, m.newW ?? 0) : 0;

    return {
      roomId: row.roomId,
      month: selectedMonth,
      dueDate: row.invoice?.dueDate || defaultDueDate,
      oldElectric,
      newElectric,
      electricMeterReset: m.draft.electricMeterReset || undefined,
      electricUsageOverride:
        m.draft.electricMeterReset && m.overrideE !== null ? m.overrideE : undefined,
      oldWater,
      newWater,
      waterMeterReset: m.requiresWaterMeter && m.draft.waterMeterReset ? true : undefined,
      waterUsageOverride:
        m.requiresWaterMeter && m.draft.waterMeterReset && m.overrideW !== null
          ? m.overrideW
          : undefined,
      includeWifiOverride: m.hasWifi,
      proRataDays:
        m.validProRata && m.parsedProRataDays !== null ? m.parsedProRataDays : undefined,
      proRataTotalDays: m.validProRata ? m.draft.proRataTotalDays : undefined,
      adjustments: m.draft.adjustments.length > 0 ? m.draft.adjustments : undefined,
      note: m.draft.note.trim() || undefined
    };
  };

  const handleCloseSingleRow = (row: PeriodRow) => {
    const entry = buildCloseEntry(row);
    if (!entry) {
      showFeedback(
        'error',
        `Vui lòng nhập đầy đủ & hợp lệ chỉ số điện${
          liveWaterMode === 'meter' ? ', nước' : ''
        } cho ${row.roomName}.`
      );
      return;
    }

    const res = closeMonthlyUtilities([entry]);
    if (res.createdCount > 0 || res.updatedCount > 0) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[row.rowKey];
        return next;
      });
      showFeedback(
        'success',
        `Đã chốt hóa đơn ${row.roomName} kỳ ${selectedMonth} và mở khóa thu tiền.`
      );
    }
  };

  const handleBatchCloseSelectedMonth = () => {
    const entries: UtilityCloseEntry[] = [];
    const clearedKeys: string[] = [];

    for (const row of periodRows) {
      const m = computeRowMetrics(row);
      const shouldInclude =
        row.statusCategory === 'pending_meter'
          ? m.isValidToClose
          : row.statusCategory !== 'paid' && m.isValidToClose && m.isDirty;

      if (shouldInclude) {
        const entry = buildCloseEntry(row);
        if (entry) {
          entries.push(entry);
          clearedKeys.push(row.rowKey);
        }
      }
    }

    if (entries.length === 0) {
      showFeedback(
        'error',
        'Chưa có phòng nào điền đầy đủ & hợp lệ chỉ số để chốt trong kỳ này.'
      );
      return;
    }

    const res = closeMonthlyUtilities(entries);
    setDrafts((prev) => {
      const next = { ...prev };
      clearedKeys.forEach((k) => delete next[k]);
      return next;
    });

    showFeedback(
      'success',
      `Đã chốt hóa đơn cho ${res.closedRoomCodes.length} phòng (${res.closedRoomCodes.join(
        ', '
      )}) kỳ ${selectedMonth}.`
    );
  };

  // === Tab 2: Monthly Grouped History ===
  const allHistoryMonths = useMemo(() => {
    const set = new Set<string>();
    invoices.forEach((inv) => {
      if (inv.month?.trim()) set.add(inv.month.trim());
    });
    return Array.from(set).sort(compareMonthYearDesc);
  }, [invoices]);

  const deferredHistorySearch = useDeferredValue(historySearch);

  const historyGroups = useMemo(() => {
    const q = deferredHistorySearch.trim().toLowerCase();
    const map = new Map<string, Invoice[]>();

    for (const inv of invoices) {
      const m = inv.month.trim() || currentMonth;
      if (historyMonthFilter !== 'all' && m !== historyMonthFilter) continue;

      const invCat: PeriodRow['statusCategory'] =
        inv.status === 'paid'
          ? 'paid'
          : inv.isMeterPending
          ? 'pending_meter'
          : getEffectiveInvoiceStatus(inv);

      if (historyStatusFilter === 'pending_meter' && invCat !== 'pending_meter') continue;
      if (historyStatusFilter === 'overdue' && invCat !== 'overdue') continue;
      if (
        historyStatusFilter === 'unpaid' &&
        invCat !== 'unpaid' &&
        invCat !== 'partial' &&
        invCat !== 'overdue'
      ) {
        continue;
      }
      if (historyStatusFilter === 'paid' && invCat !== 'paid') continue;

      if (q) {
        const matches =
          inv.invoiceCode.toLowerCase().includes(q) ||
          inv.roomCode.toLowerCase().includes(q) ||
          inv.tenantName.toLowerCase().includes(q) ||
          m.toLowerCase().includes(q);
        if (!matches) continue;
      }

      const list = map.get(m) || [];
      list.push(inv);
      map.set(m, list);
    }

    return Array.from(map.entries())
      .sort(([monthA], [monthB]) => compareMonthYearDesc(monthA, monthB))
      .map(([month, monthInvoices]) => {
        const totalAmount = monthInvoices.reduce((s, i) => s + i.total, 0);
        const paidAmount = monthInvoices.reduce((s, i) => s + getInvoicePaidAmount(i), 0);
        const paidCount = monthInvoices.filter((i) => i.status === 'paid').length;
        const unpaidAmount = Math.max(0, totalAmount - paidAmount);
        const pendingCount = monthInvoices.filter(
          (i) => i.status !== 'paid' && i.isMeterPending
        ).length;
        const totalElectric = Number(
          monthInvoices.reduce((s, i) => s + (i.electricUsage || 0), 0).toFixed(1)
        );
        const totalWater = Number(
          monthInvoices.reduce((s, i) => s + (i.waterUsage || 0), 0).toFixed(1)
        );

        return {
          month,
          invoices: monthInvoices,
          totalAmount,
          paidAmount,
          paidCount,
          unpaidAmount,
          unpaidCount: monthInvoices.length - paidCount,
          pendingCount,
          totalElectric,
          totalWater
        };
      });
  }, [invoices, historyMonthFilter, historyStatusFilter, deferredHistorySearch, currentMonth]);

  const handleConfirmDeleteInvoice = () => {
    if (!deletingInvoice) return;
    const target = deletingInvoice;
    deleteInvoice(target.id);
    showFeedback(
      'success',
      getInvoicePaidAmount(target) > 0
        ? `Đã xóa hóa đơn ${target.invoiceCode} (${target.roomCode}) và gỡ các giao dịch Thu chi liên quan.`
        : `Đã xóa hóa đơn ${target.invoiceCode} (${target.roomCode}).`
    );
  };

  const handleConfirmPayInvoice = () => {
    if (!payingInvoice) return;
    const target = payingInvoice;
    const remaining = getInvoiceRemainingAmount(target);
    const parsedAmt = Number(payAmountText.replace(/[^\d]/g, ''));
    if (!Number.isFinite(parsedAmt) || parsedAmt <= 0) {
      showFeedback('error', 'Vui lòng nhập số tiền thu lớn hơn 0 VNĐ.');
      return;
    }
    const clampedAmount = Math.min(parsedAmt, remaining > 0 ? remaining : target.total);
    payInvoice(target.id, payMethod, clampedAmount, payNote.trim() || undefined);
    setPayingInvoice(null);
    const willBeFull = clampedAmount >= remaining;
    showFeedback(
      'success',
      willBeFull
        ? `Đã thu đủ ${clampedAmount.toLocaleString('vi-VN')}đ cho ${target.invoiceCode} (${
            payMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'
          }) và ghi sổ Thu chi.`
        : `Đã ghi nhận thu đợt ${clampedAmount.toLocaleString('vi-VN')}đ cho ${
            target.invoiceCode
          }. Còn nợ ${(remaining - clampedAmount).toLocaleString('vi-VN')}đ.`
    );
  };

  const toggleAllHistoryMonths = (collapse: boolean) => {
    const next: Record<string, boolean> = {};
    allHistoryMonths.forEach((m) => {
      next[m] = collapse;
    });
    setCollapsedMonths(next);
  };

  const isAnyMonthExpanded = historyGroups.some((g) => !collapsedMonths[g.month]);

  // Currently customized row (for Pro-rata / Adjustments / Meter Reset modal)
  const customizingRow = useMemo(
    () => (customizingRowKey ? periodRows.find((r) => r.rowKey === customizingRowKey) || null : null),
    [customizingRowKey, periodRows]
  );

  const handleAddAdjustmentToCustomizing = () => {
    if (!customizingRow) return;
    const cleanAmt = Number(newAdjAmount.replace(/[^\d]/g, ''));
    if (!newAdjLabel.trim() || !cleanAmt || cleanAmt <= 0) return;
    const draft = getEffectiveDraft(customizingRow);
    const signedAmt = newAdjKind === 'discount' ? -cleanAmt : cleanAmt;
    updateRowDraft(customizingRow, {
      adjustments: [
        ...draft.adjustments,
        {
          id: `adj_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          label: newAdjLabel.trim(),
          amount: signedAmt
        }
      ]
    });
    setNewAdjLabel('');
    setNewAdjAmount('');
  };

  const waterHeaderLabel =
    liveWaterMode === 'per_person'
      ? `Nước (Theo người · ${(settings.waterPerPersonRate ?? 100000).toLocaleString('vi-VN')}đ)`
      : liveWaterMode === 'per_room'
      ? `Nước (Khoán phòng · ${(settings.waterPerRoomRate ?? 150000).toLocaleString('vi-VN')}đ)`
      : `Nước (Cũ / Mới · ${settings.waterRate.toLocaleString('vi-VN')}đ/m³)`;

  const handleExportCurrentPeriodCsv = () => {
    const list = periodRows
      .map((r) => r.invoice)
      .filter((inv): inv is Invoice => Boolean(inv));
    if (list.length === 0) {
      showFeedback('error', `Chưa có hóa đơn nào đã tạo trong kỳ ${selectedMonth} để xuất Excel.`);
      return;
    }
    exportInvoicesToCsv(list, selectedMonth);
    showFeedback('success', `Đã xuất ${list.length} hóa đơn kỳ ${selectedMonth} ra tệp Excel (CSV).`);
  };

  const handleExportHistoryCsv = () => {
    const list = historyGroups.flatMap((g) => g.invoices);
    if (list.length === 0) {
      showFeedback('error', 'Không có hóa đơn nào trong danh sách lọc để xuất.');
      return;
    }
    exportInvoicesToCsv(
      list,
      historyMonthFilter === 'all' ? 'tat_ca_cac_ky' : historyMonthFilter
    );
    showFeedback('success', `Đã xuất ${list.length} hóa đơn lịch sử ra tệp Excel (CSV).`);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Top Sub-tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Hóa đơn & Chốt điện nước
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              Điện <span className="font-mono tabular-nums">{settings.electricRate.toLocaleString('vi-VN')}đ</span>/kWh
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Nước{' '}
              {liveWaterMode === 'per_person' ? (
                <span className="font-mono tabular-nums">
                  {(settings.waterPerPersonRate ?? 100000).toLocaleString('vi-VN')}đ/người
                </span>
              ) : liveWaterMode === 'per_room' ? (
                <span className="font-mono tabular-nums">
                  {(settings.waterPerRoomRate ?? 150000).toLocaleString('vi-VN')}đ/phòng
                </span>
              ) : (
                <span className="font-mono tabular-nums">
                  {settings.waterRate.toLocaleString('vi-VN')}đ/m³
                </span>
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Gửi xe{' '}
              <span className="font-mono tabular-nums">
                {getParkingUnitFee(services).toLocaleString('vi-VN')}đ
              </span>
              /xe
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Rác{' '}
              <span className="font-mono tabular-nums">
                {settings.trashRate.toLocaleString('vi-VN')}đ/
                {settings.trashBillingMode === 'per_person' ? 'người' : 'phòng'}
              </span>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Sub-Tab Switcher */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => setActiveSubTab('period')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'period'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Chốt kỳ tháng ({selectedMonth})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('history')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'history'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Lịch sử theo tháng ({allHistoryMonths.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 1: CHỐT KỲ THÁNG (LINH HOẠT CHỌN THÁNG)                    */}
      {/* ================================================================= */}
      {activeSubTab === 'period' && (
        <div className="space-y-5">
          {/* Month Picker Strip */}
          <div className="bg-white rounded-xl border border-slate-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Kỳ hóa đơn:</span>
              <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthYear(m, -1))}
                  className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-colors cursor-pointer"
                  title="Tháng trước"
                  aria-label="Tháng trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 text-xs sm:text-sm font-bold text-slate-900 font-mono tabular-nums">
                  Tháng {selectedMonth}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthYear(m, 1))}
                  className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-colors cursor-pointer"
                  title="Tháng sau"
                  aria-label="Tháng sau"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {selectedMonth !== currentMonth && (
                <button
                  type="button"
                  onClick={() => setSelectedMonth(currentMonth)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer px-1.5"
                >
                  Về tháng hiện tại ({currentMonth})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="whitespace-nowrap">Hạn thu:</span>
                <input
                  type="text"
                  maxLength={30}
                  value={defaultDueDate}
                  onChange={(e) => setDefaultDueDate(e.target.value)}
                  className="w-28 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <button
                type="button"
                onClick={handleExportCurrentPeriodCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Xuất Excel</span>
              </button>
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="text-xs font-medium text-slate-500">
                Tổng dự thu kỳ {selectedMonth}
              </div>
              <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                {periodStats.totalExpected.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {periodRows.length} phòng · {daysInSelectedMonth} ngày/tháng
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="text-xs font-medium text-slate-500">Thực thu trong kỳ</div>
              <div className="text-xl font-bold text-emerald-600 font-mono tabular-nums mt-1">
                {periodStats.paidAmount.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-emerald-700 mt-1">
                {periodStats.paidCount} hóa đơn đã thu đủ (gồm thu 1 phần)
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="text-xs font-medium text-slate-500">Còn phải thu (đã chốt)</div>
              <div className="text-xl font-bold text-rose-600 font-mono tabular-nums mt-1">
                {periodStats.remainingDebt.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-rose-700 mt-1">
                {periodStats.unpaidOrPartialCount} phòng còn nợ
                {periodStats.overdueCount > 0 ? ` · ${periodStats.overdueCount} quá hạn` : ''}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4">
              <div className="text-xs font-medium text-slate-500">Chờ điền chỉ số</div>
              <div className="text-xl font-bold text-amber-600 font-mono tabular-nums mt-1">
                {periodStats.pendingMeterCount} phòng
              </div>
              <div className="text-[11px] text-amber-700 mt-1">
                Tự gợi ý số cũ kỳ trước / bàn giao
              </div>
            </div>
          </div>

          {/* Filter & Batch Action Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm phòng, khách thuê, mã HĐ..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                {(
                  [
                    { id: 'all', label: `Tất cả (${periodRows.length})` },
                    { id: 'pending_meter', label: `Chờ chốt (${periodStats.pendingMeterCount})` },
                    ...(periodStats.overdueCount > 0
                      ? [{ id: 'overdue' as StatusFilter, label: `Quá hạn (${periodStats.overdueCount})` }]
                      : []),
                    { id: 'unpaid', label: `Chưa thu / Nợ (${periodStats.unpaidOrPartialCount})` },
                    { id: 'paid', label: `Đã thu (${periodStats.paidCount})` }
                  ] as Array<{ id: StatusFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === tab.id
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleBatchCloseSelectedMonth}
              disabled={periodStats.readyToBatchCloseCount === 0}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Chốt tất cả đã điền ({periodStats.readyToBatchCloseCount})</span>
            </button>
          </div>

          {/* Unified Period Table */}
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-3 px-3.5 min-w-[175px]">Phòng & Trạng thái</th>
                    <th className="py-3 px-3 min-w-[180px]">
                      <span className="inline-flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        Điện (Cũ / Mới)
                      </span>
                    </th>
                    <th className="py-3 px-3 min-w-[180px]">
                      <span className="inline-flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        {waterHeaderLabel}
                      </span>
                    </th>
                    <th className="py-3 px-3 min-w-[205px]">Tiền phòng, Dịch vụ & Điều chỉnh</th>
                    <th className="py-3 px-3 text-right min-w-[130px]">Tổng & Công nợ</th>
                    <th className="py-3 px-3.5 text-right min-w-[205px]">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPeriodRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 text-xs">
                        Không có phòng hoặc hóa đơn nào khớp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    filteredPeriodRows.map((row) => {
                      const m = metricsByRowKey.get(row.rowKey) || computeRowMetrics(row);
                      const isPaid = row.statusCategory === 'paid';
                      const isPending = row.statusCategory === 'pending_meter';
                      const isOverdue = row.statusCategory === 'overdue';
                      const isPartial = row.statusCategory === 'partial';

                      return (
                        <tr
                          key={row.rowKey}
                          className={`transition-colors align-top ${
                            isOverdue
                              ? 'bg-rose-50/25 hover:bg-rose-50/40'
                              : isPending
                              ? 'bg-amber-50/20 hover:bg-amber-50/40'
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          {/* 1. Room & Status */}
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900">{row.roomName}</span>
                              {row.invoice && (
                                <span className="text-[11px] font-mono text-slate-400">
                                  · {row.invoice.invoiceCode}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-600 mt-0.5 truncate max-w-[180px]">
                              {row.tenantName}
                            </div>
                            <div className="mt-1.5 text-[11px] font-semibold">
                              {isPaid ? (
                                <span className="text-emerald-700">
                                  Đã thanh toán · {row.invoice?.paidDate}{' '}
                                  ({row.invoice?.paymentMethod === 'cash' ? 'Tiền mặt' : 'CK'})
                                </span>
                              ) : isPending ? (
                                <span className="text-amber-700">
                                  Chờ chốt chỉ số · Khóa thu
                                </span>
                              ) : isOverdue ? (
                                <span className="text-rose-700 inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  Quá hạn · Hạn {row.invoice?.dueDate || defaultDueDate}
                                </span>
                              ) : isPartial ? (
                                <span className="text-amber-700">
                                  Thu 1 phần · Còn nợ{' '}
                                  <span className="font-mono tabular-nums">
                                    {m.remainingAmount.toLocaleString('vi-VN')}đ
                                  </span>
                                </span>
                              ) : (
                                <span className="text-rose-600">
                                  Chưa thu · Hạn {row.invoice?.dueDate || defaultDueDate}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* 2. Electric Inputs */}
                          <td className="py-3 px-3">
                            {isPaid ? (
                              <div className="space-y-0.5 font-mono tabular-nums">
                                <div className="text-slate-700">
                                  {row.invoice?.electricMeterReset
                                    ? `Thay công tơ → ${row.invoice.newElectric}`
                                    : row.invoice?.oldElectric !== undefined &&
                                      row.invoice?.newElectric !== undefined
                                    ? `${row.invoice.oldElectric} → ${row.invoice.newElectric}`
                                    : `${row.invoice?.electricUsage || 0} kWh`}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {m.electricUsage} kWh · {m.electricCost.toLocaleString('vi-VN')}đ
                                </div>
                              </div>
                            ) : m.draft.electricMeterReset ? (
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-semibold text-indigo-700 flex items-center gap-1">
                                  <RefreshCw className="w-3 h-3" />
                                  <span>Đang bật chế độ thay công tơ</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step="1"
                                    placeholder="kWh thực tế"
                                    value={m.draft.electricUsageOverride}
                                    onChange={(e) =>
                                      updateRowDraft(row, {
                                        electricUsageOverride: e.target.value
                                      })
                                    }
                                    className="w-[82px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border border-indigo-300 bg-indigo-50/40 focus:outline-hidden focus:border-indigo-500"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    step="1"
                                    placeholder="Số mới chốt"
                                    value={m.draft.newElectric}
                                    onChange={(e) =>
                                      updateRowDraft(row, { newElectric: e.target.value })
                                    }
                                    className="w-[82px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border border-slate-200 bg-white focus:outline-hidden focus:border-blue-500"
                                  />
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-slate-600">
                                  {m.electricUsage} kWh · {m.electricCost.toLocaleString('vi-VN')}đ
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step="1"
                                    placeholder="Số cũ"
                                    value={m.draft.oldElectric}
                                    onChange={(e) =>
                                      updateRowDraft(row, { oldElectric: e.target.value })
                                    }
                                    className={`w-[74px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border focus:outline-hidden focus:border-blue-500 ${
                                      m.electricInvalid
                                        ? 'border-rose-400 bg-rose-50'
                                        : isPending && m.draft.oldElectric === ''
                                        ? 'border-amber-300 bg-white'
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  />
                                  <span className="text-slate-400">→</span>
                                  <input
                                    type="number"
                                    min={0}
                                    step="1"
                                    placeholder="Số mới"
                                    value={m.draft.newElectric}
                                    onChange={(e) =>
                                      updateRowDraft(row, { newElectric: e.target.value })
                                    }
                                    className={`w-[74px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border focus:outline-hidden focus:border-blue-500 ${
                                      m.electricInvalid
                                        ? 'border-rose-400 bg-rose-50'
                                        : isPending && m.draft.newElectric === ''
                                        ? 'border-amber-300 bg-white'
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  />
                                </div>
                                {m.electricInvalid ? (
                                  <div className="text-[11px] text-rose-600 font-medium">
                                    Số mới &lt; số cũ (mở Tùy chỉnh nếu thay công tơ)
                                  </div>
                                ) : m.oldE !== null && m.newE !== null ? (
                                  <div
                                    className={`text-[11px] font-mono tabular-nums ${
                                      m.electricSpike
                                        ? 'text-amber-700 font-semibold'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    +{m.electricUsage} kWh · {m.electricCost.toLocaleString('vi-VN')}đ
                                    {m.electricSpike && ' (Cao)'}
                                  </div>
                                ) : row.meterSourceLabel ? (
                                  <div className="text-[11px] text-slate-400">
                                    {row.meterSourceLabel}
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-amber-700/80">
                                    Nhập số cũ & số mới
                                  </div>
                                )}
                              </div>
                            )}
                          </td>

                          {/* 3. Water Inputs or Fixed Mode */}
                          <td className="py-3 px-3">
                            {!m.requiresWaterMeter ? (
                              <div className="space-y-0.5">
                                <div className="font-semibold text-blue-700">
                                  {m.effectiveWaterMode === 'per_person'
                                    ? `Theo đầu người (${row.occupantCount} người)`
                                    : 'Khoán theo phòng'}
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-slate-600">
                                  {m.waterCost.toLocaleString('vi-VN')}đ / tháng
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  Không cần nhập công tơ nước
                                </div>
                              </div>
                            ) : isPaid ? (
                              <div className="space-y-0.5 font-mono tabular-nums">
                                <div className="text-slate-700">
                                  {row.invoice?.waterMeterReset
                                    ? `Thay đồng hồ → ${row.invoice.newWater}`
                                    : row.invoice?.oldWater !== undefined &&
                                      row.invoice?.newWater !== undefined
                                    ? `${row.invoice.oldWater} → ${row.invoice.newWater}`
                                    : `${row.invoice?.waterUsage || 0} m³`}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {m.waterUsage} m³ · {m.waterCost.toLocaleString('vi-VN')}đ
                                </div>
                              </div>
                            ) : m.draft.waterMeterReset ? (
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-semibold text-indigo-700 flex items-center gap-1">
                                  <RefreshCw className="w-3 h-3" />
                                  <span>Thay đồng hồ nước</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.1"
                                    placeholder="m³ thực tế"
                                    value={m.draft.waterUsageOverride}
                                    onChange={(e) =>
                                      updateRowDraft(row, {
                                        waterUsageOverride: e.target.value
                                      })
                                    }
                                    className="w-[82px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border border-indigo-300 bg-indigo-50/40 focus:outline-hidden focus:border-indigo-500"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.1"
                                    placeholder="Số mới chốt"
                                    value={m.draft.newWater}
                                    onChange={(e) =>
                                      updateRowDraft(row, { newWater: e.target.value })
                                    }
                                    className="w-[82px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border border-slate-200 bg-white focus:outline-hidden focus:border-blue-500"
                                  />
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-slate-600">
                                  {m.waterUsage} m³ · {m.waterCost.toLocaleString('vi-VN')}đ
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.1"
                                    placeholder="Số cũ"
                                    value={m.draft.oldWater}
                                    onChange={(e) =>
                                      updateRowDraft(row, { oldWater: e.target.value })
                                    }
                                    className={`w-[74px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border focus:outline-hidden focus:border-blue-500 ${
                                      m.waterInvalid
                                        ? 'border-rose-400 bg-rose-50'
                                        : isPending && m.draft.oldWater === ''
                                        ? 'border-amber-300 bg-white'
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  />
                                  <span className="text-slate-400">→</span>
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.1"
                                    placeholder="Số mới"
                                    value={m.draft.newWater}
                                    onChange={(e) =>
                                      updateRowDraft(row, { newWater: e.target.value })
                                    }
                                    className={`w-[74px] px-2 py-1 text-xs font-mono tabular-nums rounded-md border focus:outline-hidden focus:border-blue-500 ${
                                      m.waterInvalid
                                        ? 'border-rose-400 bg-rose-50'
                                        : isPending && m.draft.newWater === ''
                                        ? 'border-amber-300 bg-white'
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  />
                                </div>
                                {m.waterInvalid ? (
                                  <div className="text-[11px] text-rose-600 font-medium">
                                    Số mới &lt; số cũ
                                  </div>
                                ) : m.oldW !== null && m.newW !== null ? (
                                  <div
                                    className={`text-[11px] font-mono tabular-nums ${
                                      m.waterSpike
                                        ? 'text-amber-700 font-semibold'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    +{m.waterUsage} m³ · {m.waterCost.toLocaleString('vi-VN')}đ
                                    {m.waterSpike && ' (Cao)'}
                                  </div>
                                ) : row.meterSourceLabel ? (
                                  <div className="text-[11px] text-slate-400">
                                    {row.meterSourceLabel}
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-amber-700/80">
                                    Nhập số cũ & số mới
                                  </div>
                                )}
                              </div>
                            )}
                          </td>

                          {/* 4. Room Price, Services & Adjustments */}
                          <td className="py-3 px-3 space-y-1 text-slate-600">
                            <div className="flex items-center justify-between gap-2">
                              <span>
                                Phòng
                                {m.validProRata && m.parsedProRataDays !== null && (
                                  <span className="ml-1 text-[10px] font-semibold text-indigo-700">
                                    ({m.parsedProRataDays}/{m.draft.proRataTotalDays} ngày)
                                  </span>
                                )}
                                :
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-slate-800">
                                {m.appliedRoomPrice.toLocaleString('vi-VN')}đ
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1">
                                <Wifi className="w-3 h-3 text-slate-400" />
                                Wifi:
                              </span>
                              {isPaid ? (
                                <span className="font-mono tabular-nums">
                                  {m.wifiFee > 0 ? `${m.wifiFee.toLocaleString('vi-VN')}đ` : 'Không dùng'}
                                </span>
                              ) : (
                                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={m.hasWifi}
                                    onChange={(e) =>
                                      updateRowDraft(row, {
                                        includeWifiOverride: e.target.checked
                                      })
                                    }
                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                  />
                                  <span className="font-mono tabular-nums">
                                    {m.hasWifi ? `${m.wifiFee.toLocaleString('vi-VN')}đ` : '0đ'}
                                  </span>
                                </label>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 truncate" title={row.parkingSummary}>
                                <Car className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">Xe + Rác:</span>
                              </span>
                              <span className="font-mono tabular-nums shrink-0">
                                {(m.appliedParkingFee + m.appliedTrashFee).toLocaleString('vi-VN')}đ
                              </span>
                            </div>

                            {m.adjustmentTotal !== 0 && (
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span className="text-indigo-700">
                                  {m.adjustmentTotal > 0 ? 'Phụ thu' : 'Giảm trừ'} ({m.draft.adjustments.length}):
                                </span>
                                <span
                                  className={`font-mono tabular-nums ${
                                    m.adjustmentTotal > 0 ? 'text-indigo-700' : 'text-emerald-700'
                                  }`}
                                >
                                  {m.adjustmentTotal > 0 ? '+' : ''}
                                  {m.adjustmentTotal.toLocaleString('vi-VN')}đ
                                </span>
                              </div>
                            )}

                            {!isPaid && row.room && (
                              <button
                                type="button"
                                onClick={() => setCustomizingRowKey(row.rowKey)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline pt-0.5 cursor-pointer"
                              >
                                <SlidersHorizontal className="w-3 h-3" />
                                <span>
                                  Lẻ ngày / Phụ thu / Thay công tơ
                                  {row.suggestedProRata.isPartialMonth && !m.validProRata
                                    ? ` (Gợi ý ${row.suggestedProRata.days} ngày)`
                                    : ''}
                                </span>
                              </button>
                            )}
                          </td>

                          {/* 5. Total & Balance */}
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            <div
                              className={`text-sm font-bold ${
                                isPaid
                                  ? 'text-emerald-700'
                                  : isPending
                                  ? 'text-slate-700'
                                  : 'text-slate-900'
                              }`}
                            >
                              {m.total.toLocaleString('vi-VN')}đ
                            </div>
                            {m.paidAmount > 0 && !isPaid && (
                              <div className="text-[11px] text-emerald-700 mt-0.5">
                                Đã thu: {m.paidAmount.toLocaleString('vi-VN')}đ
                              </div>
                            )}
                            {!isPaid && !isPending && (
                              <div className="text-[11px] font-semibold text-rose-600 mt-0.5">
                                Còn: {m.remainingAmount.toLocaleString('vi-VN')}đ
                              </div>
                            )}
                            {isPending && (
                              <div className="text-[10px] text-amber-700 font-sans mt-0.5">
                                Tạm tính
                              </div>
                            )}
                          </td>

                          {/* 6. Actions */}
                          <td className="py-3 px-3.5 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {!isPaid && (isPending || m.isDirty) && (
                                <button
                                  type="button"
                                  onClick={() => handleCloseSingleRow(row)}
                                  disabled={!m.isValidToClose}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>{isPending ? 'Chốt sổ' : 'Cập nhật'}</span>
                                </button>
                              )}

                              {!isPaid && !isPending && row.invoice && !m.isDirty && (
                                <button
                                  type="button"
                                  onClick={() => openPayModal(row.invoice!)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{isPartial ? 'Thu tiếp' : 'Thu tiền'}</span>
                                </button>
                              )}

                              {isPending && (
                                <span
                                  title="Cần chốt chỉ số trước khi thu tiền"
                                  className="inline-flex items-center gap-1 px-2 py-1.5 bg-slate-100 text-slate-400 rounded-lg text-[11px] font-medium cursor-not-allowed whitespace-nowrap"
                                >
                                  <Lock className="w-3 h-3" />
                                  <span>Khóa thu</span>
                                </span>
                              )}

                              {row.invoice && (
                                <button
                                  type="button"
                                  onClick={() => onViewInvoice(row.invoice!)}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                  title="Xem phiếu thu, mã VietQR & gửi Zalo"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}

                              {row.invoice && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingInvoice(row.invoice!)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Xóa hóa đơn"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: LỊCH SỬ THEO THÁNG                                      */}
      {/* ================================================================= */}
      {activeSubTab === 'history' && (
        <div className="space-y-5">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Tìm mã HĐ, phòng, khách thuê..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <select
                value={historyMonthFilter}
                onChange={(e) => setHistoryMonthFilter(e.target.value)}
                className="px-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                <option value="all">Tất cả các kỳ ({allHistoryMonths.length} tháng)</option>
                {allHistoryMonths.map((m) => (
                  <option key={m} value={m}>
                    Tháng {m} {m === currentMonth ? '(Hiện tại)' : ''}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'overdue', label: 'Quá hạn' },
                    { id: 'unpaid', label: 'Chưa thu / Nợ' },
                    { id: 'pending_meter', label: 'Chờ chốt' },
                    { id: 'paid', label: 'Đã thu' }
                  ] as Array<{ id: StatusFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHistoryStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      historyStatusFilter === tab.id
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start lg:self-auto">
              <button
                type="button"
                onClick={handleExportHistoryCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Xuất Excel</span>
              </button>
              {historyGroups.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleAllHistoryMonths(isAnyMonthExpanded)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isAnyMonthExpanded ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
                </button>
              )}
            </div>
          </div>

          {historyGroups.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200/80 py-12 text-center text-xs text-slate-400">
              Không tìm thấy hóa đơn lịch sử nào phù hợp bộ lọc.
            </div>
          ) : (
            <div className="space-y-4">
              {historyGroups.map((group) => {
                const isCollapsed = Boolean(collapsedMonths[group.month]);
                return (
                  <section
                    key={group.month}
                    className="bg-white rounded-xl border border-slate-200/80 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMonths((prev) => ({
                          ...prev,
                          [group.month]: !prev[group.month]
                        }))
                      }
                      className="w-full px-4 sm:px-5 py-3.5 bg-slate-50/90 hover:bg-slate-100/70 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              Tháng {group.month}
                            </h3>
                            {group.month === currentMonth && (
                              <span className="text-[11px] font-semibold text-blue-700">
                                · Kỳ hiện tại
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                            <span>{group.invoices.length} hóa đơn</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700">{group.paidCount} đã thu đủ</span>
                            {group.unpaidCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-rose-600">{group.unpaidCount} chưa xong</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Điện {group.totalElectric} kWh / Nước {group.totalWater} m³
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums pl-6 md:pl-0">
                        <div>
                          <span className="text-slate-500 font-sans">Tổng: </span>
                          <strong className="text-slate-900">
                            {group.totalAmount.toLocaleString('vi-VN')}đ
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 font-sans">Đã thu: </span>
                          <strong className="text-emerald-700">
                            {group.paidAmount.toLocaleString('vi-VN')}đ
                          </strong>
                        </div>
                        {group.unpaidAmount > 0 && (
                          <div>
                            <span className="text-slate-500 font-sans">Còn nợ: </span>
                            <strong className="text-rose-600">
                              {group.unpaidAmount.toLocaleString('vi-VN')}đ
                            </strong>
                          </div>
                        )}
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-white border-b border-slate-100 text-slate-500 font-semibold">
                            <tr>
                              <th className="py-2.5 px-4">Mã HĐ</th>
                              <th className="py-2.5 px-4">Phòng & Khách thuê</th>
                              <th className="py-2.5 px-4">Điện / Nước</th>
                              <th className="py-2.5 px-4 text-right">Tổng tiền</th>
                              <th className="py-2.5 px-4 text-right">Đã thu / Còn nợ</th>
                              <th className="py-2.5 px-4">Trạng thái</th>
                              <th className="py-2.5 px-4 text-right">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {group.invoices.map((inv) => {
                              const effStatus = inv.isMeterPending && inv.status !== 'paid'
                                ? 'pending_meter'
                                : getEffectiveInvoiceStatus(inv);
                              const paid = getInvoicePaidAmount(inv);
                              const rem = getInvoiceRemainingAmount(inv);

                              return (
                                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                                    {inv.invoiceCode}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="font-semibold text-slate-800">{inv.roomCode}</div>
                                    <div className="text-[11px] text-slate-500">{inv.tenantName}</div>
                                  </td>
                                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                                    <div>Điện: {inv.electricUsage} kWh</div>
                                    <div className="text-[11px] text-slate-500">
                                      Nước:{' '}
                                      {inv.waterBillingMode === 'per_person'
                                        ? `${inv.occupantCount || 1} người`
                                        : inv.waterBillingMode === 'per_room'
                                        ? 'Khoán phòng'
                                        : `${inv.waterUsage} m³`}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                                    {inv.total.toLocaleString('vi-VN')}đ
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                                    <div className="text-emerald-700 font-semibold">
                                      {paid.toLocaleString('vi-VN')}đ
                                    </div>
                                    {rem > 0 && (
                                      <div className="text-[11px] text-rose-600">
                                        Nợ: {rem.toLocaleString('vi-VN')}đ
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 font-semibold">
                                    {effStatus === 'paid' ? (
                                      <span className="text-emerald-700">
                                        Đã thu · {inv.paidDate}
                                      </span>
                                    ) : effStatus === 'pending_meter' ? (
                                      <span className="text-amber-700">Chờ chốt chỉ số</span>
                                    ) : effStatus === 'overdue' ? (
                                      <span className="text-rose-700">
                                        Quá hạn · {inv.dueDate}
                                      </span>
                                    ) : effStatus === 'partial' ? (
                                      <span className="text-amber-700">Thu 1 phần</span>
                                    ) : (
                                      <span className="text-rose-600">Chưa thu</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      {inv.status !== 'paid' && !inv.isMeterPending && (
                                        <button
                                          type="button"
                                          onClick={() => openPayModal(inv)}
                                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
                                        >
                                          {effStatus === 'partial' ? 'Thu tiếp' : 'Thu tiền'}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => onViewInvoice(inv)}
                                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                        title="Xem chi tiết"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeletingInvoice(inv)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                        title="Xóa hóa đơn"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 1: TÙY CHỈNH HÓA ĐƠN (LẺ NGÀY / PHỤ THU / THAY CÔNG TƠ)       */}
      {/* ================================================================= */}
      {customizingRow &&
        (() => {
          const draft = getEffectiveDraft(customizingRow);
          const m = metricsByRowKey.get(customizingRow.rowKey) || computeRowMetrics(customizingRow);
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
              <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Tùy chỉnh hóa đơn · {customizingRow.roomName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kỳ {selectedMonth} · Tính lẻ ngày, phụ thu / giảm trừ hoặc thay công tơ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomizingRowKey(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 space-y-5 text-xs">
                  {/* Section A: Pro-rata room rent */}
                  <div className="space-y-2.5 pb-4 border-b border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 font-bold text-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.useProRata}
                          onChange={(e) =>
                            updateRowDraft(customizingRow, { useProRata: e.target.checked })
                          }
                          className="rounded border-slate-300 text-blue-600 cursor-pointer"
                        />
                        <span>Tính tiền phòng lẻ ngày (Pro-rata)</span>
                      </label>
                      {customizingRow.suggestedProRata.isPartialMonth && (
                        <button
                          type="button"
                          onClick={() =>
                            updateRowDraft(customizingRow, {
                              useProRata: true,
                              proRataDays: String(customizingRow.suggestedProRata.days),
                              proRataTotalDays: customizingRow.suggestedProRata.totalDays
                            })
                          }
                          className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          Áp dụng gợi ý ({customizingRow.suggestedProRata.days}/
                          {customizingRow.suggestedProRata.totalDays} ngày)
                        </button>
                      )}
                    </div>

                    {draft.useProRata && (
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Số ngày ở thực tế
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={draft.proRataTotalDays}
                            value={draft.proRataDays}
                            onChange={(e) =>
                              updateRowDraft(customizingRow, { proRataDays: e.target.value })
                            }
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Tổng ngày của kỳ {selectedMonth}
                          </label>
                          <input
                            type="number"
                            min={28}
                            max={31}
                            value={draft.proRataTotalDays}
                            onChange={(e) =>
                              updateRowDraft(customizingRow, {
                                proRataTotalDays: Math.max(1, Number(e.target.value) || daysInSelectedMonth)
                              })
                            }
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                          />
                        </div>
                        <div className="col-span-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 flex items-center justify-between">
                          <span className="text-slate-600">
                            Tiền phòng sau khi quy đổi lẻ ngày:
                          </span>
                          <strong className="font-mono tabular-nums text-blue-700">
                            {m.appliedRoomPrice.toLocaleString('vi-VN')}đ
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Section B: Adjustments (Surcharges & Discounts) */}
                  <div className="space-y-2.5 pb-4 border-b border-slate-100">
                    <div className="font-bold text-slate-900">
                      Phụ thu & Giảm trừ phát sinh
                    </div>

                    {draft.adjustments.length > 0 && (
                      <div className="space-y-1.5">
                        {draft.adjustments.map((adj) => (
                          <div
                            key={adj.id}
                            className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2"
                          >
                            <span className="text-slate-800 font-medium truncate">
                              {adj.label}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`font-mono tabular-nums font-bold ${
                                  adj.amount >= 0 ? 'text-indigo-700' : 'text-emerald-700'
                                }`}
                              >
                                {adj.amount >= 0 ? '+' : ''}
                                {adj.amount.toLocaleString('vi-VN')}đ
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateRowDraft(customizingRow, {
                                    adjustments: draft.adjustments.filter((a) => a.id !== adj.id)
                                  })
                                }
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-12 gap-2">
                      <select
                        value={newAdjKind}
                        onChange={(e) =>
                          setNewAdjKind(e.target.value as 'surcharge' | 'discount')
                        }
                        className="col-span-4 px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700 font-medium"
                      >
                        <option value="surcharge">Phụ thu (+)</option>
                        <option value="discount">Giảm trừ (-)</option>
                      </select>
                      <input
                        type="text"
                        value={newAdjLabel}
                        onChange={(e) => setNewAdjLabel(e.target.value)}
                        placeholder="Nội dung (VD: Đền vòi nước...)"
                        className="col-span-5 px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newAdjAmount}
                        onChange={(e) => setNewAdjAmount(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="Số tiền"
                        className="col-span-3 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddAdjustmentToCustomizing}
                      disabled={!newAdjLabel.trim() || !newAdjAmount}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 rounded-lg font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm dòng điều chỉnh</span>
                    </button>
                  </div>

                  {/* Section C: Meter Reset / Rollover */}
                  <div className="space-y-2.5 pb-4 border-b border-slate-100">
                    <div className="font-bold text-slate-900">
                      Thay công tơ / Quay vòng chỉ số
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Bật tùy chọn này nếu tháng này phòng thay đồng hồ mới (số mới nhỏ hơn số cũ) để nhập trực tiếp số tiêu thụ thực tế.
                    </p>
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={draft.electricMeterReset}
                          onChange={(e) =>
                            updateRowDraft(customizingRow, {
                              electricMeterReset: e.target.checked
                            })
                          }
                          className="rounded border-slate-300 text-indigo-600 cursor-pointer"
                        />
                        <span>Thay công tơ Điện (nhập trực tiếp kWh tiêu thụ)</span>
                      </label>
                      {m.requiresWaterMeter && (
                        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium block">
                          <input
                            type="checkbox"
                            checked={draft.waterMeterReset}
                            onChange={(e) =>
                              updateRowDraft(customizingRow, {
                                waterMeterReset: e.target.checked
                              })
                            }
                            className="rounded border-slate-300 text-indigo-600 cursor-pointer"
                          />
                          <span>Thay đồng hồ Nước (nhập trực tiếp m³ tiêu thụ)</span>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Section D: Invoice Note */}
                  <div>
                    <label className="block font-bold text-slate-900 mb-1.5">
                      Ghi chú in trên hóa đơn / tin nhắn Zalo
                    </label>
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={draft.note}
                      onChange={(e) =>
                        updateRowDraft(customizingRow, { note: e.target.value })
                      }
                      placeholder="VD: Đã giảm 200k hỗ trợ sửa đường ống..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-600">
                    Tổng dự kiến:{' '}
                    <strong className="font-mono tabular-nums text-slate-900 text-sm">
                      {m.total.toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomizingRowKey(null)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Xong (Quay lại bảng chốt)
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* ================================================================= */}
      {/* MODAL 2: THU TIỀN HÓA ĐƠN (HỖ TRỢ THU TỪNG PHẦN / CÔNG NỢ)         */}
      {/* ================================================================= */}
      {payingInvoice &&
        (() => {
          const paidSoFar = getInvoicePaidAmount(payingInvoice);
          const remaining = getInvoiceRemainingAmount(payingInvoice);
          const parsedPay = Number(payAmountText.replace(/[^\d]/g, '')) || 0;
          const afterRemaining = Math.max(0, remaining - parsedPay);

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Thu tiền hóa đơn {payingInvoice.invoiceCode}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {payingInvoice.roomCode} · {payingInvoice.tenantName} · Kỳ {payingInvoice.month}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPayingInvoice(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  {/* Balance Summary */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1.5 font-mono tabular-nums">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-sans">Tổng hóa đơn:</span>
                      <span className="font-semibold text-slate-900">
                        {payingInvoice.total.toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                    {paidSoFar > 0 && (
                      <div className="flex items-center justify-between text-emerald-700">
                        <span className="font-sans">Đã thu các đợt trước:</span>
                        <span className="font-semibold">
                          -{paidSoFar.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 text-rose-600 font-bold text-sm">
                      <span className="font-sans text-xs">Còn phải thu:</span>
                      <span>{remaining.toLocaleString('vi-VN')}đ</span>
                    </div>
                  </div>

                  {/* Editable Payment Amount */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">
                        Số tiền thu đợt này (VNĐ)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPayAmountText(String(Math.round(remaining / 2)))}
                          className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          Thu 50%
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => setPayAmountText(String(remaining))}
                          className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Thu đủ 100%
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={payAmountText}
                      onChange={(e) => setPayAmountText(e.target.value.replace(/[^\d]/g, ''))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums font-bold focus:outline-hidden focus:border-emerald-500"
                    />
                    <div className="text-[11px] mt-1 flex items-center justify-between">
                      <span className="text-slate-500 font-mono tabular-nums">
                        = {parsedPay.toLocaleString('vi-VN')}đ
                      </span>
                      {parsedPay > 0 && afterRemaining > 0 ? (
                        <span className="text-amber-700 font-semibold font-mono tabular-nums">
                          Còn nợ lại: {afterRemaining.toLocaleString('vi-VN')}đ
                        </span>
                      ) : parsedPay >= remaining && remaining > 0 ? (
                        <span className="text-emerald-700 font-semibold">
                          Hoàn tất 100% hóa đơn
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Method */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Hình thức nhận tiền
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPayMethod('transfer')}
                        className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border font-semibold transition-colors cursor-pointer ${
                          payMethod === 'transfer'
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                        <span>Chuyển khoản</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayMethod('cash')}
                        className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border font-semibold transition-colors cursor-pointer ${
                          payMethod === 'cash'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Banknote className="w-4 h-4" />
                        <span>Tiền mặt</span>
                      </button>
                    </div>
                  </div>

                  {/* Note */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Ghi chú đợt thu (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="VD: Khách chuyển trước 2 triệu, hẹn cuối tuần đóng nốt..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPayingInvoice(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPayInvoice}
                    disabled={parsedPay <= 0}
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 rounded-lg shadow-xs cursor-pointer"
                  >
                    Xác nhận thu tiền
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Delete Invoice Confirm Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingInvoice)}
        title={`Xóa hóa đơn ${deletingInvoice?.invoiceCode || ''}?`}
        message={
          deletingInvoice
            ? `Bạn chắc chắn muốn xóa hóa đơn ${deletingInvoice.invoiceCode} (${deletingInvoice.roomCode} - kỳ ${deletingInvoice.month})?${
                getInvoicePaidAmount(deletingInvoice) > 0
                  ? ' Các phiếu thu đã đồng bộ sang Sổ thu chi của hóa đơn này cũng sẽ được gỡ bỏ tự động.'
                  : ''
              }`
            : ''
        }
        confirmLabel="Xác nhận xóa"
        onClose={() => setDeletingInvoice(null)}
        onConfirm={handleConfirmDeleteInvoice}
      />
    </div>
  );
};

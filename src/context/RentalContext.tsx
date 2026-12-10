import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, startTransition } from 'react';
import type { User } from 'firebase/auth';
import {
  deleteCashflowFromSupabase,
  deleteContractFromSupabase,
  deleteInvoiceFromSupabase,
  deleteMaintenanceFromSupabase,
  deleteRoomFromSupabase,
  deleteTenantsFromSupabase,
  findServiceByRole,
  loadAllFromSupabase,
  loadBrowserCompanion,
  LoadedSupabaseWorkspace,
  normalizeSettingsWithServices,
  replaceAllSupabaseWorkspace,
  saveBrowserCompanion,
  shortDbId,
  upsertCashflowToSupabase,
  upsertContractToSupabase,
  upsertInvoicesToSupabase,
  upsertMaintenanceToSupabase,
  upsertPriceLogsToSupabase,
  upsertRoomToSupabase,
  upsertServicesToSupabase,
  upsertTenantsToSupabase
} from '../services/supabaseRepository';
import {
  Room,
  Tenant,
  Invoice,
  Contract,
  UtilityReading,
  CashflowItem,
  ServiceItem,
  AppNotification,
  BuildingSettings,
  RoomRentalSyncPayload,
  UtilityCloseEntry,
  UtilityCloseResult,
  PriceChangeLog,
  DepositSettlementOptions,
  MaintenanceTicket,
  BuildingUtilityBill,
  SmartReminder,
  BackupPayload,
  InvoicePaymentRecord,
  InvoiceAdjustment
} from '../types';
import {
  initialRooms,
  initialTenants,
  initialInvoices,
  initialContracts,
  initialUtilities,
  initialCashflow,
  initialServices,
  initialNotifications,
  initialSettings,
  initialPriceHistory,
  initialMaintenance,
  initialBuildingBills
} from '../mockData';
import {
  findRoomDuplicates,
  RoomMutationResult,
  sanitizeRoomCode,
  sanitizeRoomName
} from '../utils/roomValidation';
import {
  findUnpaidInvoicesForRoom,
  getCurrentMonthYear,
  getDaysInMonthYear,
  getDaysRemaining,
  getDefaultDueDateForMonth,
  getInvoicePaidAmount,
  getInvoiceRemainingAmount,
  getNowDateTimeVN,
  getTodayIso,
  getTodayVN,
  isInvoiceOverdue,
  parseLocalDate
} from '../utils/contractUtils';
import {
  getCashflowOrderTimestamp,
  getTenantArchiveRetentionInfo,
  sortCashflowDesc
} from '../utils/ledgerUtils';
import {
  getParkingUnitFee,
  getRoomMonthlyFeeBreakdown,
  normalizeVehicleType
} from '../utils/vehicleUtils';
import {
  computeCurrentMonthMetrics,
  computeHeldDepositMetrics,
  HeldDepositMetrics,
  MonthlyRevenuePoint
} from '../utils/reportAnalytics';
import { computeSmartReminders } from '../utils/reminderUtils';
import { resolveBankBin } from '../utils/vietqrBanks';

export interface RoomTransitionOptions {
  settleUnpaidInvoices?: boolean;
  paymentMethod?: 'cash' | 'transfer';
  depositSettlement?: DepositSettlementOptions;
}

const LEGACY_STORAGE_KEYS = {
  ROOMS: 'nhatroxanh_rooms_v1',
  TENANTS: 'nhatroxanh_tenants_v1',
  INVOICES: 'nhatroxanh_invoices_v1',
  CONTRACTS: 'nhatroxanh_contracts_v1',
  UTILITIES: 'nhatroxanh_utilities_v1',
  CASHFLOW: 'nhatroxanh_cashflow_v1',
  SERVICES: 'nhatroxanh_services_v1',
  PRICE_HISTORY: 'nhatroxanh_price_history_v1',
  NOTIFICATIONS: 'nhatroxanh_notifications_v1',
  SETTINGS: 'nhatroxanh_settings_v1'
};

function sanitizeDocId(raw: string, fallbackPrefix: string): string {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  if (cleaned.length >= 1 && cleaned.length <= 128) return cleaned;
  return `${fallbackPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function safeStr(value: unknown, maxLen: number, fallback = ''): string {
  const s = typeof value === 'string' ? value : value === undefined || value === null ? fallback : String(value);
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function safeNonEmptyStr(value: unknown, maxLen: number, fallback: string): string {
  const s = safeStr(value, maxLen).trim();
  return s.length > 0 ? s : fallback.slice(0, maxLen);
}

function safeNonNeg(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function safeOptEnum<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

function normalizeSettings(raw?: Partial<BuildingSettings>): BuildingSettings {
  const merged = { ...initialSettings, ...(raw || {}) };
  return {
    ...merged,
    bankBin: merged.bankBin || resolveBankBin(merged.bankName),
    waterBillingMode: merged.waterBillingMode || 'meter',
    waterPerPersonRate: merged.waterPerPersonRate ?? 100000,
    waterPerRoomRate: merged.waterPerRoomRate ?? 150000,
    trashBillingMode: merged.trashBillingMode || 'per_room',
    billingCloseDay: merged.billingCloseDay ?? 25,
    defaultDueDay: merged.defaultDueDay ?? 28
  };
}

function hydrateInvoiceSnapshots(list: Invoice[]): Invoice[] {
  return list.map((inv) => {
    const isClosed = inv.status === 'paid' || !inv.isMeterPending;
    if (!isClosed) return inv;

    const electricRate =
      inv.electricRate ??
      (inv.electricUsage > 0
        ? Math.round(inv.electricCost / inv.electricUsage)
        : initialSettings.electricRate);
    const waterRate =
      inv.waterRate ??
      (inv.waterUsage > 0
        ? Math.round(inv.waterCost / inv.waterUsage)
        : initialSettings.waterRate);
    const wifiRate =
      inv.wifiRate ??
      (inv.hasWifi && inv.wifiCost !== undefined && inv.wifiCost > 0
        ? inv.wifiCost
        : initialSettings.internetRate);
    const trashRate =
      inv.trashRate ??
      (inv.trashCost !== undefined ? inv.trashCost : initialSettings.trashRate);
    const parkingUnitFee = inv.parkingUnitFee ?? 100000;

    return {
      ...inv,
      electricRate,
      waterRate,
      wifiRate,
      trashRate,
      parkingUnitFee
    };
  });
}

function checkHasLegacyLocalData(): boolean {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEYS.ROOMS);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

interface RentalContextType {
  user: User;
  isLoadingCloud: boolean;
  isSyncingCloud: boolean;
  needsOnboarding: boolean;
  hasLegacyLocalData: boolean;
  migrateLegacyLocalData: () => Promise<void>;
  seedSampleCloudData: () => Promise<void>;
  startEmptyCloudWorkspace: () => Promise<void>;
  exportFullBackupJson: () => BackupPayload;
  importBackupJson: (payload: BackupPayload) => Promise<{
    success: boolean;
    error?: string;
    counts?: { rooms: number; invoices: number; cashflow: number };
  }>;

  rooms: Room[];
  tenants: Tenant[];
  invoices: Invoice[];
  contracts: Contract[];
  utilities: UtilityReading[];
  cashflow: CashflowItem[];
  services: ServiceItem[];
  priceHistory: PriceChangeLog[];
  maintenance: MaintenanceTicket[];
  buildingBills: BuildingUtilityBill[];
  notifications: AppNotification[];
  smartReminders: SmartReminder[];
  settings: BuildingSettings;
  activeTab: string;
  searchQuery: string;
  setActiveTab: (tab: string) => void;
  setSearchQuery: (query: string) => void;
  addRoom: (room: Omit<Room, 'id'>, rentalSync?: RoomRentalSyncPayload) => RoomMutationResult;
  updateRoom: (
    room: Room,
    options?: RoomTransitionOptions,
    rentalSync?: RoomRentalSyncPayload
  ) => RoomMutationResult;
  deleteRoom: (id: string, options?: RoomTransitionOptions) => void;
  addTenant: (tenant: Omit<Tenant, 'id'>) => void;
  updateTenant: (tenant: Tenant) => void;
  deleteTenant: (id: string) => void;
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceCode'>) => void;
  updateInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  payInvoice: (
    id: string,
    method?: 'cash' | 'transfer',
    amount?: number,
    note?: string
  ) => void;
  addContract: (contract: Omit<Contract, 'id' | 'contractCode'>) => void;
  updateContract: (contract: Contract) => void;
  deleteContract: (
    id: string,
    options?: { depositSettlement?: DepositSettlementOptions }
  ) => {
    roomReleased: boolean;
    roomName?: string;
    refundCreated?: boolean;
    refundAmount?: number;
  };
  addUtility: (reading: Omit<UtilityReading, 'id'>) => void;
  closeMonthlyUtilities: (entries: UtilityCloseEntry[]) => UtilityCloseResult;
  addCashflow: (item: Omit<CashflowItem, 'id'>) => void;
  updateCashflow: (item: CashflowItem) => void;
  deleteCashflow: (id: string) => void;
  addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id'>) => void;
  updateMaintenanceTicket: (ticket: MaintenanceTicket) => void;
  deleteMaintenanceTicket: (id: string) => void;
  syncTicketToFinance: (ticketId: string) => { success: boolean; message: string };
  syncTicketToInvoice: (
    ticketId: string,
    targetMonth?: string
  ) => { success: boolean; message: string };
  saveBuildingUtilityBill: (
    bill: Omit<BuildingUtilityBill, 'id'> & { id?: string }
  ) => BuildingUtilityBill;
  syncBuildingBillToFinance: (billId: string) => { success: boolean; message: string };
  updateSettings: (settings: BuildingSettings) => void;
  updateServicePrice: (serviceId: string, price: number) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  resetToDefaultData: () => Promise<void>;
  clearAllOperationalData: () => Promise<void>;
  // Computed values
  totalRooms: number;
  rentedRoomsCount: number;
  availableRoomsCount: number;
  unpaidInvoicesCount: number;
  overdueInvoicesCount: number;
  occupancyRate: number;
  currentMonthRevenue: number;
  previousMonthRevenue: number;
  revenueGrowthPercent: number | null;
  recentMonthlyRevenues: MonthlyRevenuePoint[];
  depositMetrics: HeldDepositMetrics;
}

const RentalContext = createContext<RentalContextType | undefined>(undefined);

interface RentalProviderProps {
  user: User;
  children: React.ReactNode;
}

export const RentalProvider: React.FC<RentalProviderProps> = ({ user, children }) => {
  const uid = user.uid;

  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [utilities, setUtilities] = useState<UtilityReading[]>([]);
  const [cashflow, setCashflow] = useState<CashflowItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [priceHistory, setPriceHistory] = useState<PriceChangeLog[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceTicket[]>([]);
  const [buildingBills, setBuildingBills] = useState<BuildingUtilityBill[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [settings, setSettings] = useState<BuildingSettings>(initialSettings);

  const [isLoadingCloud, setIsLoadingCloud] = useState<boolean>(true);
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const [userDocInitialized, setUserDocInitialized] = useState<boolean>(true);
  const [hasLegacyLocalData] = useState<boolean>(() => checkHasLegacyLocalData());
  const [cloudError, setCloudError] = useState<Error | null>(null);

  const [activeTab, setActiveTabState] = useState<string>('dashboard');
  const [searchQuery, setSearchQueryState] = useState<string>('');

  const setActiveTab = useCallback((tab: string) => {
    startTransition(() => {
      setActiveTabState(tab);
    });
  }, []);

  const setSearchQuery = useCallback((q: string) => {
    startTransition(() => {
      setSearchQueryState(q);
    });
  }, []);

  // Throw Supabase errors cleanly to ErrorBoundary
  if (cloudError) {
    throw cloudError;
  }

  // Serialized queue so parent -> child PostgreSQL FK writes never race each other
  const syncChainRef = useRef<Promise<void>>(Promise.resolve());
  const syncHaltedRef = useRef<boolean>(false);

  const enqueueDbSync = useCallback((task: () => Promise<void>) => {
    syncChainRef.current = syncChainRef.current
      .then(() => {
        if (syncHaltedRef.current) return;
        return task();
      })
      .catch((error) => {
        syncHaltedRef.current = true;
        setCloudError(error instanceof Error ? error : new Error(String(error)));
        syncChainRef.current = Promise.resolve();
      });
  }, []);

  const applyLoadedWorkspace = useCallback((loaded: LoadedSupabaseWorkspace) => {
    setRooms(loaded.rooms);
    setTenants(
      loaded.tenants.map((t) => ({
        ...t,
        vehicleType: t.vehicleType ? normalizeVehicleType(t.vehicleType) : t.vehicleType
      }))
    );
    setContracts(loaded.contracts);
    setInvoices(hydrateInvoiceSnapshots(loaded.invoices));
    setUtilities(loaded.utilities);
    setCashflow([...loaded.cashflow].sort(sortCashflowDesc));
    setServices(loaded.services);
    setPriceHistory(loaded.priceHistory);
    setMaintenance(loaded.maintenance);
    setBuildingBills(loaded.buildingBills);
    setNotifications(loaded.notifications);
    setSettings(loaded.settings);
    setUserDocInitialized(loaded.isInitialized);
  }, []);

  // Load initial data from the 11 Supabase PostgreSQL tables (auto-init default services if empty)
  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      setIsLoadingCloud(true);
      syncHaltedRef.current = false;
      try {
        let loaded = await loadAllFromSupabase(uid);
        if (!active) return;

        if (!loaded.hasRemoteServices) {
          const defaultServices = initialServices.map((s, idx) => ({
            ...s,
            id: `DV${String(idx + 1).padStart(2, '0')}`
          }));
          await upsertServicesToSupabase(defaultServices, uid);
          saveBrowserCompanion(uid, {
            initialized: true,
            settings: normalizeSettingsWithServices(loaded.settings, defaultServices)
          });
          loaded = await loadAllFromSupabase(uid);
          if (!active) return;
        } else {
          saveBrowserCompanion(uid, { initialized: true });
        }

        applyLoadedWorkspace(loaded);
        if ((loaded.cleanedDuplicateCashflowCount || 0) > 0) {
          const cleanedCount = loaded.cleanedDuplicateCashflowCount!;
          setNotifications((prev) => [
            {
              id: `notif_dedup_${Date.now()}`,
              title: 'Đã dọn phiếu chi sửa chữa bị lặp',
              message: `Hệ thống đã tự động gộp và xóa ${cleanedCount} phiếu chi sửa chữa bị ghi trùng lặp trước đó trong Sổ Thu chi.`,
              time: getNowDateTimeVN(),
              read: false,
              type: 'system'
            },
            ...prev
          ]);
        }
        setIsLoadingCloud(false);
      } catch (error) {
        if (!active) return;
        setIsLoadingCloud(false);
        setCloudError(error instanceof Error ? error : new Error(String(error)));
      }
    };

    void loadInitialData();

    return () => {
      active = false;
    };
  }, [uid, applyLoadedWorkspace]);

  const needsOnboarding = false;

  // Tự động dọn dẹp hồ sơ khách đã trả phòng quá 1 năm (365 ngày) và bổ sung ngày trả phòng cho hồ sơ cũ
  const archiveRetentionUidRef = useRef<string | null>(null);
  useEffect(() => {
    if (isLoadingCloud || needsOnboarding) return;
    if (archiveRetentionUidRef.current === uid) return;
    archiveRetentionUidRef.current = uid;

    const endedTenants = tenants.filter((t) => t.status === 'ended');
    if (endedTenants.length === 0) return;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayIso = getTodayIso(now);

    const expiredIds = new Set<string>();
    const updatedMap = new Map<string, Tenant>();

    for (const t of endedTenants) {
      let resolvedEndDate = t.endDate;
      let resolvedLastRoomCode = t.lastRoomCode || t.roomCode;

      if (!resolvedEndDate || !resolvedLastRoomCode) {
        const matchedContracts = contracts
          .filter((c) => c.tenantId === t.id)
          .sort((a, b) => (parseLocalDate(b.endDate)?.getTime() || 0) - (parseLocalDate(a.endDate)?.getTime() || 0));
        const latestContract = matchedContracts[0];

        if (!resolvedLastRoomCode && latestContract?.roomCode) {
          resolvedLastRoomCode = latestContract.roomCode;
        }
        if (!resolvedEndDate) {
          const contractEndMs = parseLocalDate(latestContract?.endDate)?.getTime();
          if (contractEndMs && contractEndMs <= todayStart) {
            resolvedEndDate = latestContract!.endDate;
          } else {
            resolvedEndDate = todayIso;
          }
        }
      }

      const retention = getTenantArchiveRetentionInfo({ endDate: resolvedEndDate }, now);
      if (retention.isExpired) {
        expiredIds.add(t.id);
      } else if (
        t.endDate !== resolvedEndDate ||
        (resolvedLastRoomCode && t.lastRoomCode !== resolvedLastRoomCode) ||
        t.roomId !== undefined ||
        t.roomCode !== undefined
      ) {
        const cleanedArchived: Tenant = {
          ...t,
          roomId: undefined,
          roomCode: undefined,
          lastRoomCode: resolvedLastRoomCode,
          endDate: resolvedEndDate,
          isPrimary: false
        };
        updatedMap.set(t.id, cleanedArchived);
      }
    }

    if (expiredIds.size > 0 || updatedMap.size > 0) {
      setTenants((prev) =>
        prev
          .filter((t) => !expiredIds.has(t.id))
          .map((t) => updatedMap.get(t.id) || t)
      );
      const toDelete = Array.from(expiredIds);
      const toUpsert = Array.from(updatedMap.values());
      enqueueDbSync(async () => {
        if (toDelete.length > 0) await deleteTenantsFromSupabase(uid, toDelete);
        if (toUpsert.length > 0) await upsertTenantsToSupabase(uid, toUpsert);
      });
    }
  }, [isLoadingCloud, needsOnboarding, uid, tenants, contracts, enqueueDbSync]);

  // Bulk populate helper (used by seed, migration, backup restore, clear operational)
  const replaceCloudWorkspace = useCallback(
    async (data: {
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
    }) => {
      setIsSyncingCloud(true);
      syncHaltedRef.current = false;
      setCloudError(null);
      try {
        await replaceAllSupabaseWorkspace(uid, data);
        const fresh = await loadAllFromSupabase(uid);
        applyLoadedWorkspace(fresh);
      } catch (error) {
        setCloudError(error instanceof Error ? error : new Error(String(error)));
        throw error;
      } finally {
        setIsSyncingCloud(false);
      }
    },
    [uid, applyLoadedWorkspace]
  );

  const seedSampleCloudData = useCallback(async () => {
    await replaceCloudWorkspace({
      settings: initialSettings,
      rooms: initialRooms,
      tenants: initialTenants,
      contracts: initialContracts,
      invoices: initialInvoices,
      utilities: initialUtilities,
      cashflow: initialCashflow,
      services: initialServices,
      priceHistory: initialPriceHistory,
      maintenance: initialMaintenance,
      buildingBills: initialBuildingBills,
      notifications: initialNotifications
    });
  }, [replaceCloudWorkspace]);

  const startEmptyCloudWorkspace = useCallback(async () => {
    setIsSyncingCloud(true);
    syncHaltedRef.current = false;
    setCloudError(null);
    try {
      const defaultServices = initialServices.map((s, idx) => ({
        ...s,
        id: `DV${String(idx + 1).padStart(2, '0')}`
      }));
      await upsertServicesToSupabase(defaultServices, uid);
      saveBrowserCompanion(uid, {
        initialized: true,
        settings: normalizeSettingsWithServices(initialSettings, defaultServices)
      });
      const fresh = await loadAllFromSupabase(uid);
      applyLoadedWorkspace(fresh);
    } catch (error) {
      setCloudError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      setIsSyncingCloud(false);
    }
  }, [uid, applyLoadedWorkspace]);

  const migrateLegacyLocalData = useCallback(async () => {
    const readKey = <T,>(key: string, fallback: T): T => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
      } catch {
        return fallback;
      }
    };

    const legacyRooms = readKey<Room[]>(LEGACY_STORAGE_KEYS.ROOMS, initialRooms);
    const legacyTenants = readKey<Tenant[]>(LEGACY_STORAGE_KEYS.TENANTS, []);
    const legacyContracts = readKey<Contract[]>(LEGACY_STORAGE_KEYS.CONTRACTS, []);
    const legacyInvoices = readKey<Invoice[]>(LEGACY_STORAGE_KEYS.INVOICES, []);
    const legacyUtilities = readKey<UtilityReading[]>(LEGACY_STORAGE_KEYS.UTILITIES, []);
    const legacyCashflow = readKey<CashflowItem[]>(LEGACY_STORAGE_KEYS.CASHFLOW, []);
    const legacyServices = readKey<ServiceItem[]>(LEGACY_STORAGE_KEYS.SERVICES, initialServices);
    const legacyPriceHistory = readKey<PriceChangeLog[]>(LEGACY_STORAGE_KEYS.PRICE_HISTORY, []);
    const legacyNotifs = readKey<AppNotification[]>(LEGACY_STORAGE_KEYS.NOTIFICATIONS, []);
    const legacySettings = normalizeSettings(
      readKey<BuildingSettings>(LEGACY_STORAGE_KEYS.SETTINGS, initialSettings)
    );

    await replaceCloudWorkspace({
      settings: legacySettings,
      rooms: legacyRooms,
      tenants: legacyTenants,
      contracts: legacyContracts,
      invoices: hydrateInvoiceSnapshots(legacyInvoices),
      utilities: legacyUtilities,
      cashflow: legacyCashflow,
      services: legacyServices,
      priceHistory: legacyPriceHistory,
      maintenance: [],
      buildingBills: [],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          title: 'Đồng bộ dữ liệu lên đám mây thành công',
          message: `Đã chuyển ${legacyRooms.length} phòng và toàn bộ dữ liệu cũ từ trình duyệt lên tài khoản Google của bạn.`,
          time: 'Vừa xong',
          read: false,
          type: 'system'
        },
        ...legacyNotifs.slice(0, 20)
      ]
    });
  }, [replaceCloudWorkspace]);

  const exportFullBackupJson = useCallback((): BackupPayload => {
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      settings,
      rooms,
      tenants,
      contracts,
      invoices,
      utilities,
      cashflow,
      services,
      priceHistory,
      maintenance,
      buildingBills
    };
  }, [
    buildingBills,
    cashflow,
    contracts,
    invoices,
    maintenance,
    priceHistory,
    rooms,
    services,
    settings,
    tenants,
    utilities
  ]);

  const importBackupJson = useCallback(
    async (payload: BackupPayload) => {
      const legacyWrapped = (payload as unknown as { data?: Partial<BackupPayload> })?.data;
      const d: Partial<BackupPayload> | undefined =
        payload && Array.isArray(payload.rooms)
          ? payload
          : legacyWrapped && Array.isArray(legacyWrapped.rooms)
          ? legacyWrapped
          : undefined;

      if (!d || !Array.isArray(d.rooms)) {
        return {
          success: false,
          error: 'Tệp sao lưu không hợp lệ hoặc bị hỏng cấu trúc JSON.'
        };
      }

      try {
        await replaceCloudWorkspace({
          settings: normalizeSettings(d.settings || initialSettings),
          rooms: Array.isArray(d.rooms) ? d.rooms : [],
          tenants: Array.isArray(d.tenants) ? d.tenants : [],
          contracts: Array.isArray(d.contracts) ? d.contracts : [],
          invoices: Array.isArray(d.invoices) ? hydrateInvoiceSnapshots(d.invoices) : [],
          utilities: Array.isArray(d.utilities) ? d.utilities : [],
          cashflow: Array.isArray(d.cashflow) ? d.cashflow : [],
          services:
            Array.isArray(d.services) && d.services.length > 0 ? d.services : initialServices,
          priceHistory: Array.isArray(d.priceHistory) ? d.priceHistory : [],
          maintenance: Array.isArray(d.maintenance) ? d.maintenance : [],
          buildingBills: Array.isArray(d.buildingBills) ? d.buildingBills : [],
          notifications: [
            {
              id: `notif_${Date.now()}`,
              title: 'Khôi phục dữ liệu sao lưu thành công',
              message: `Đã khôi phục ${d.rooms.length} phòng, ${(d.invoices || []).length} hóa đơn và ${(d.cashflow || []).length} giao dịch thu chi.`,
              time: 'Vừa xong',
              read: false,
              type: 'system'
            }
          ]
        });

        return {
          success: true,
          counts: {
            rooms: d.rooms.length,
            invoices: (d.invoices || []).length,
            cashflow: (d.cashflow || []).length
          }
        };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Không thể khôi phục tệp sao lưu.'
        };
      }
    },
    [replaceCloudWorkspace]
  );

  // Notification push helper (stored in browser companion per user preference)
  const pushNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
      const entry: AppNotification = {
        ...notif,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: safeStr(notif.title, 160),
        message: safeStr(notif.message, 600),
        time: safeStr(getNowDateTimeVN(), 60),
        read: false
      };
      setNotifications((prev) => {
        const next = [entry, ...prev].slice(0, 100);
        saveBrowserCompanion(uid, { notifications: next });
        return next;
      });
    },
    [uid]
  );

  const appendPriceChangeLogs = (
    entries: Array<Omit<PriceChangeLog, 'id' | 'effectiveAt' | 'isoTimestamp'>>,
    servicesSnapshot: ServiceItem[] = services
  ) => {
    const valid = entries.filter((e) => e.oldPrice !== e.newPrice);
    if (valid.length === 0) return;

    const now = new Date();
    const effectiveAt = getNowDateTimeVN(now);
    const isoTimestamp = now.toISOString();
    const baseTs = now.getTime();

    const newLogs: PriceChangeLog[] = valid.map((entry, idx) => ({
      ...entry,
      id: shortDbId('LS', baseTs + idx),
      effectiveAt,
      isoTimestamp
    }));

    setPriceHistory((prev) => [...newLogs, ...prev]);
    enqueueDbSync(() => upsertPriceLogsToSupabase(uid, newLogs, servicesSnapshot));
  };

  // Derived KPIs & Analytics
  const { totalRooms, rentedRoomsCount, availableRoomsCount, occupancyRate } = useMemo(() => {
    const total = rooms.length;
    let rented = 0;
    let available = 0;
    for (const r of rooms) {
      if (r.status === 'rented') rented++;
      else if (r.status === 'available') available++;
    }
    return {
      totalRooms: total,
      rentedRoomsCount: rented,
      availableRoomsCount: available,
      occupancyRate: total > 0 ? Math.round((rented / total) * 100) : 0
    };
  }, [rooms]);

  const { unpaidInvoicesCount, overdueInvoicesCount } = useMemo(() => {
    let unpaid = 0;
    let overdue = 0;
    const now = new Date();
    for (const inv of invoices) {
      if (inv.status !== 'paid') unpaid++;
      if (isInvoiceOverdue(inv, now)) overdue++;
    }
    return { unpaidInvoicesCount: unpaid, overdueInvoicesCount: overdue };
  }, [invoices]);

  const {
    currentMonthRevenue,
    previousMonthRevenue,
    revenueGrowthPercent,
    recentFiveMonths: recentMonthlyRevenues
  } = useMemo(() => computeCurrentMonthMetrics(cashflow, invoices), [cashflow, invoices]);

  const depositMetrics = useMemo(
    () => computeHeldDepositMetrics(rooms, contracts, cashflow),
    [rooms, contracts, cashflow]
  );

  const smartReminders = useMemo(
    () =>
      computeSmartReminders({
        rooms,
        invoices,
        contracts,
        settings
      }),
    [rooms, invoices, contracts, settings]
  );

  const getNextInvoiceCode = (list: Invoice[]): string => {
    const usedIds = new Set(list.flatMap((inv) => [inv.id, inv.invoiceCode]));
    let seq = list.reduce((max, inv) => {
      const m = /^HD(\d+)$/i.exec(inv.invoiceCode.trim());
      return m ? Math.max(max, Number(m[1])) : max;
    }, list.length);
    let candidate = `HD${String(seq + 1).padStart(3, '0')}`;
    while (usedIds.has(candidate)) {
      seq += 1;
      candidate = `HD${String(seq + 1).padStart(3, '0')}`;
    }
    return candidate;
  };

  const getNextContractCode = (list: Contract[]): string => {
    const usedIds = new Set(list.flatMap((c) => [c.id, c.contractCode]));
    let seq = list.reduce((max, c) => {
      const m = /HDT-(\d+)/i.exec(c.contractCode.trim());
      return m ? Math.max(max, Number(m[1])) : max;
    }, Math.max(100, list.length + 100));
    let candidate = `HDT-${seq + 1}`;
    while (usedIds.has(candidate)) {
      seq += 1;
      candidate = `HDT-${seq + 1}`;
    }
    return candidate;
  };

  const ensureCurrentMonthPendingInvoice = (
    room: Room,
    tenantPool: Tenant[],
    createIfMissing: boolean = true,
    tenantNameOverride?: string,
    contractsOverride?: Contract[]
  ): boolean => {
    const activeContractsList = contractsOverride || contracts;
    const currentMonth = getCurrentMonthYear();
    const fees = getRoomMonthlyFeeBreakdown(room, tenantPool, settings, services);
    const primaryName =
      tenantNameOverride?.trim() ||
      room.tenantName ||
      fees.roomTenants[0]?.name ||
      'Khách thuê';
    const waterCostInitial = fees.waterBillingMode === 'meter' ? 0 : fees.fixedWaterFee;
    const fixedTotal = room.price + waterCostInitial + fees.totalServiceFee;
    const dueDay = settings.defaultDueDay || 28;

    const existing = invoices.find(
      (inv) => inv.roomId === room.id && inv.month.trim() === currentMonth
    );

    if (existing) {
      if (existing.isMeterPending && existing.status !== 'paid') {
        const updatedInv: Invoice = {
          ...existing,
          roomCode: room.name,
          tenantName: primaryName,
          roomPrice: room.price,
          electricRate: settings.electricRate,
          waterRate:
            fees.waterBillingMode === 'per_person'
              ? settings.waterPerPersonRate ?? 100000
              : fees.waterBillingMode === 'per_room'
              ? settings.waterPerRoomRate ?? 150000
              : settings.waterRate,
          waterBillingMode: fees.waterBillingMode,
          waterCost: waterCostInitial,
          occupantCount: fees.billableOccupants,
          wifiRate: settings.internetRate,
          trashRate: settings.trashRate,
          trashBillingMode: fees.trashBillingMode,
          parkingUnitFee: fees.vehicleSummary.parkingUnitFee,
          serviceCost: fees.totalServiceFee,
          wifiCost: fees.wifiFee,
          hasWifi: fees.hasWifi,
          parkingCost: fees.parkingFee,
          parkingSummary: fees.vehicleSummary.summaryText,
          trashCost: fees.trashFee,
          total: fixedTotal
        };
        setInvoices((prev) => prev.map((i) => (i.id === existing.id ? updatedInv : i)));
        enqueueDbSync(() => upsertInvoicesToSupabase(uid, [updatedInv], activeContractsList, services));
      }
      return false;
    }

    if (!createIfMissing) return false;

    const invoiceCode = getNextInvoiceCode(invoices);
    const newInvoice: Invoice = {
      id: invoiceCode,
      invoiceCode,
      roomId: room.id,
      roomCode: room.name,
      tenantName: primaryName,
      month: currentMonth,
      roomPrice: room.price,
      electricUsage: 0,
      electricCost: 0,
      electricRate: settings.electricRate,
      waterUsage: 0,
      waterCost: waterCostInitial,
      waterRate:
        fees.waterBillingMode === 'per_person'
          ? settings.waterPerPersonRate ?? 100000
          : fees.waterBillingMode === 'per_room'
          ? settings.waterPerRoomRate ?? 150000
          : settings.waterRate,
      waterBillingMode: fees.waterBillingMode,
      occupantCount: fees.billableOccupants,
      serviceCost: fees.totalServiceFee,
      wifiCost: fees.wifiFee,
      wifiRate: settings.internetRate,
      hasWifi: fees.hasWifi,
      parkingCost: fees.parkingFee,
      parkingUnitFee: fees.vehicleSummary.parkingUnitFee,
      parkingSummary: fees.vehicleSummary.summaryText,
      trashCost: fees.trashFee,
      trashRate: settings.trashRate,
      trashBillingMode: fees.trashBillingMode,
      total: fixedTotal,
      paidAmount: 0,
      dueDate: getDefaultDueDateForMonth(currentMonth, dueDay),
      createdAt: getTodayVN(),
      isMeterPending: true,
      status: 'unpaid'
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    enqueueDbSync(() => upsertInvoicesToSupabase(uid, [newInvoice], activeContractsList, services));
    return true;
  };

  const recordDepositIncome = (params: {
    room: Pick<Room, 'id' | 'code' | 'name'>;
    tenantName: string;
    deposit: number;
    contractId?: string;
    contractCode?: string;
  }): boolean => {
    const safeDeposit = Math.max(0, Math.round(Number(params.deposit) || 0));
    if (safeDeposit <= 0) return false;

    if (
      params.contractId &&
      cashflow.some(
        (cf) => cf.depositAction === 'collect' && cf.refContractId === params.contractId
      )
    ) {
      return false;
    }

    const cleanTenant = params.tenantName.trim() || 'Khách thuê';
    const contractSuffix = params.contractCode ? ` (${params.contractCode})` : '';
    const nowTs = Date.now();
    const newEntry: CashflowItem = {
      id: shortDbId('PTC', nowTs),
      type: 'income',
      category: 'Tiền cọc',
      amount: safeDeposit,
      date: getTodayIso(),
      description: `Thu tiền cọc ${params.room.name} (${params.room.code}) - Khách thuê: ${cleanTenant}${contractSuffix}`,
      refContractId: params.contractId,
      refRoomId: params.room.id,
      depositAction: 'collect',
      createdAt: nowTs
    };

    setCashflow((prev) => [newEntry, ...prev].sort(sortCashflowDesc));
    enqueueDbSync(() => upsertCashflowToSupabase(uid, [newEntry]));
    return true;
  };

  const recordDepositRefund = (params: {
    room: Pick<Room, 'id' | 'code' | 'name'>;
    contract?: Pick<Contract, 'id' | 'contractCode' | 'tenantName'>;
    settlement?: DepositSettlementOptions;
  }): { refundCreated: boolean; refundAmount: number; damageDeduction: number } => {
    const settlement = params.settlement;
    if (!settlement || !settlement.createRefundVoucher) {
      return { refundCreated: false, refundAmount: 0, damageDeduction: 0 };
    }

    const deposit = Math.max(0, Math.round(Number(settlement.depositAmount) || 0));
    const damageDeduction = Math.max(0, Math.round(Number(settlement.damageDeduction) || 0));
    const refundAmount = Math.max(0, deposit - damageDeduction);
    const cleanTenant =
      settlement.tenantName?.trim() || params.contract?.tenantName?.trim() || 'Khách thuê';
    const contractSuffix = params.contract?.contractCode
      ? ` (${params.contract.contractCode})`
      : '';
    const noteText = settlement.deductionNote?.trim();
    const isoToday = getTodayIso();
    const baseTs = Date.now();

    const entriesToAdd: CashflowItem[] = [];

    if (refundAmount > 0) {
      const deductionDetail =
        damageDeduction > 0
          ? ` [Cọc ${deposit.toLocaleString('vi-VN')}đ - Khấu trừ đền bù ${damageDeduction.toLocaleString('vi-VN')}đ${
              noteText ? `: ${noteText}` : ''
            }]`
          : ' (Hoàn đủ 100% tiền cọc)';

      entriesToAdd.push({
        id: shortDbId('PTC', baseTs),
        type: 'expense',
        category: 'Hoàn trả cọc',
        amount: refundAmount,
        date: isoToday,
        description: `Hoàn trả tiền cọc ${params.room.name} (${params.room.code}) - Khách thuê: ${cleanTenant}${contractSuffix}${deductionDetail}`,
        refContractId: params.contract?.id,
        refRoomId: params.room.id,
        depositAction: 'refund',
        createdAt: baseTs
      });
    }

    // Nếu có khoản khấu trừ đền bù hư hại từ cọc -> hạch toán riêng như thu đền bù vận hành
    if (damageDeduction > 0) {
      entriesToAdd.push({
        id: shortDbId('PTC', baseTs + 1),
        type: 'income',
        category: 'Khấu trừ đền bù cọc',
        amount: damageDeduction,
        date: isoToday,
        description: `Khấu trừ đền bù từ cọc ${params.room.name} (${params.room.code}) - ${cleanTenant}${
          noteText ? `: ${noteText}` : ''
        }`,
        refContractId: params.contract?.id,
        refRoomId: params.room.id,
        depositAction: 'deduction',
        createdAt: baseTs + 1
      });
    }

    if (entriesToAdd.length > 0) {
      setCashflow((prev) => [...entriesToAdd, ...prev].sort(sortCashflowDesc));
      enqueueDbSync(() => upsertCashflowToSupabase(uid, entriesToAdd));
    }

    return {
      refundCreated: refundAmount > 0,
      refundAmount,
      damageDeduction
    };
  };

  const syncRoomTenantsAndContract = (
    room: Room,
    rentalSync: RoomRentalSyncPayload
  ): {
    primaryTenantId?: string;
    primaryTenantName?: string;
    occupantCount: number;
    preparedTenants: Tenant[];
    depositRecorded: boolean;
    nextContracts: Contract[];
  } => {
    const validOccupants = rentalSync.occupants
      .map((occ) => ({
        ...occ,
        name: occ.name.trim(),
        phone: occ.phone.trim(),
        idCard: occ.idCard.trim(),
        email: occ.email?.trim() || undefined,
        hometown: occ.hometown?.trim() || undefined,
        vehicleName: occ.vehicleType === 'none' ? undefined : occ.vehicleName?.trim() || undefined,
        plateNumber:
          occ.vehicleType === 'none' || occ.vehicleType === 'bicycle'
            ? undefined
            : occ.plateNumber?.trim().toUpperCase() || undefined
      }))
      .filter((occ) => occ.name.length > 0);

    const nowTs = Date.now();
    const cleanCode = sanitizeRoomCode(room.code);
    const leaseStart = rentalSync.leaseStartDate || getTodayIso();
    const leaseEnd =
      rentalSync.leaseEndDate ||
      new Date(nowTs + 365 * 24 * 3600 * 1000).toISOString().split('T')[0];

    const preparedTenants: Tenant[] = validOccupants.map((occ, idx) => ({
      id: occ.id || shortDbId('KH', nowTs + idx),
      name: occ.name,
      phone: occ.phone,
      idCard: occ.idCard,
      email: occ.email,
      roomId: room.id,
      roomCode: cleanCode,
      startDate: leaseStart,
      deposit: idx === 0 ? room.deposit : 0,
      hometown: occ.hometown,
      isPrimary: idx === 0,
      vehicleType: occ.vehicleType || 'none',
      vehicleName: occ.vehicleName,
      plateNumber: occ.plateNumber,
      status: 'active'
    }));

    const primary = preparedTenants[0];
    let depositRecorded = false;
    let nextContractsList = contracts;

    const updatedMap = new Map(preparedTenants.map((t) => [t.id, t]));
    const nextTenants: Tenant[] = [];
    const changedTenants: Tenant[] = [];

    for (const existing of tenants) {
      const replacement = updatedMap.get(existing.id);
      if (replacement) {
        const merged: Tenant = {
          ...existing,
          ...replacement,
          endDate: undefined,
          lastRoomCode: undefined
        };
        nextTenants.push(merged);
        changedTenants.push(merged);
        updatedMap.delete(existing.id);
      } else if (
        existing.status !== 'ended' &&
        (existing.roomId === room.id ||
          (existing.roomCode && sanitizeRoomCode(existing.roomCode) === cleanCode))
      ) {
        const ended: Tenant = {
          ...existing,
          status: 'ended',
          roomId: undefined,
          roomCode: undefined,
          lastRoomCode: existing.roomCode || existing.lastRoomCode || cleanCode,
          endDate: existing.endDate || getTodayIso(),
          isPrimary: false
        };
        nextTenants.push(ended);
        changedTenants.push(ended);
      } else {
        nextTenants.push(existing);
      }
    }

    for (const added of updatedMap.values()) {
      nextTenants.push(added);
      changedTenants.push(added);
    }

    setTenants(nextTenants);
    if (changedTenants.length > 0) {
      enqueueDbSync(() => upsertTenantsToSupabase(uid, changedTenants));
    }

    if (primary) {
      const daysLeft = getDaysRemaining(leaseEnd);
      const nextStatus: Contract['status'] = daysLeft <= 30 ? 'expiring' : 'active';
      const roommatesCount = Math.max(0, preparedTenants.length - 1);
      const roommateNote =
        roommatesCount > 0
          ? `Tổng ${preparedTenants.length} người ở (gồm ${roommatesCount} người ở cùng)`
          : undefined;
      const participants = preparedTenants.map((t, idx) => ({
        tenantId: t.id,
        isPrimary: idx === 0
      }));

      const existingActive = contracts.find(
        (c) =>
          c.status !== 'expired' &&
          (c.roomId === room.id || sanitizeRoomCode(c.roomCode) === cleanCode)
      );

      if (existingActive) {
        const tenantChanged = existingActive.tenantId !== primary.id;
        const updatedContract: Contract = {
          ...existingActive,
          roomId: room.id,
          roomCode: cleanCode,
          tenantId: primary.id,
          tenantName: primary.name,
          startDate: leaseStart,
          endDate: leaseEnd,
          rentalPrice: tenantChanged ? room.price : existingActive.rentalPrice,
          deposit: tenantChanged ? room.deposit : existingActive.deposit,
          status: nextStatus,
          note: roommateNote || existingActive.note,
          initialElectricReading:
            room.initialElectricReading ?? existingActive.initialElectricReading,
          initialWaterReading:
            room.initialWaterReading ?? existingActive.initialWaterReading
        };

        nextContractsList = contracts.map((c) => (c.id === existingActive.id ? updatedContract : c));
        setContracts(nextContractsList);
        enqueueDbSync(() => upsertContractToSupabase(uid, updatedContract, participants));

        if (tenantChanged && room.deposit > 0) {
          depositRecorded = recordDepositIncome({
            room,
            tenantName: primary.name,
            deposit: room.deposit,
            contractId: `${existingActive.id}_${primary.id}`,
            contractCode: existingActive.contractCode
          });
        }
      } else {
        const newContractCode = getNextContractCode(contracts);
        const newContract: Contract = {
          id: newContractCode,
          contractCode: newContractCode,
          roomId: room.id,
          roomCode: cleanCode,
          tenantId: primary.id,
          tenantName: primary.name,
          startDate: leaseStart,
          endDate: leaseEnd,
          rentalPrice: room.price,
          deposit: room.deposit,
          status: nextStatus,
          note: roommateNote,
          initialElectricReading: room.initialElectricReading,
          initialWaterReading: room.initialWaterReading
        };
        nextContractsList = [newContract, ...contracts];
        setContracts(nextContractsList);
        enqueueDbSync(() => upsertContractToSupabase(uid, newContract, participants));

        if (room.deposit > 0) {
          depositRecorded = recordDepositIncome({
            room,
            tenantName: primary.name,
            deposit: room.deposit,
            contractId: newContract.id,
            contractCode: newContractCode
          });
        }
      }
    }

    return {
      primaryTenantId: primary?.id,
      primaryTenantName: primary?.name,
      occupantCount: preparedTenants.length,
      preparedTenants,
      depositRecorded,
      nextContracts: nextContractsList
    };
  };

  const detachRoomTenants = (room: Pick<Room, 'id' | 'code'>) => {
    const cleanCode = sanitizeRoomCode(room.code);
    const affected: Tenant[] = [];
    const nextTenants = tenants.map((t) => {
      if (
        t.status !== 'ended' &&
        (t.roomId === room.id ||
          (t.roomCode && sanitizeRoomCode(t.roomCode) === cleanCode))
      ) {
        const ended: Tenant = {
          ...t,
          status: 'ended',
          roomId: undefined,
          roomCode: undefined,
          lastRoomCode: t.roomCode || t.lastRoomCode || cleanCode,
          endDate: t.endDate || getTodayIso(),
          isPrimary: false
        };
        affected.push(ended);
        return ended;
      }
      return t;
    });
    if (affected.length > 0) {
      setTenants(nextTenants);
      enqueueDbSync(() => upsertTenantsToSupabase(uid, affected));
    }
  };

  const addRoom = (
    roomData: Omit<Room, 'id'>,
    rentalSync?: RoomRentalSyncPayload
  ): RoomMutationResult => {
    const cleanCode = sanitizeRoomCode(roomData.code);
    const cleanName = sanitizeRoomName(roomData.name);

    if (!cleanCode || !cleanName) {
      return { success: false, error: 'Vui lòng nhập đầy đủ mã phòng và tên phòng.' };
    }

    const { codeConflict, nameConflict } = findRoomDuplicates(rooms, cleanCode, cleanName);
    if (codeConflict && nameConflict) {
      return {
        success: false,
        error: `Mã phòng "${cleanCode}" và tên phòng "${cleanName}" đã tồn tại trên hệ thống.`
      };
    }
    if (codeConflict) {
      return {
        success: false,
        error: `Mã phòng "${cleanCode}" đã tồn tại (${codeConflict.name}).`
      };
    }
    if (nameConflict) {
      return {
        success: false,
        error: `Tên phòng "${cleanName}" đã tồn tại (${nameConflict.code}).`
      };
    }

    const newRoomId = cleanCode;
    const baseRoom: Room = {
      ...roomData,
      code: cleanCode,
      name: cleanName,
      id: newRoomId
    };

    // Upsert phongtro FIRST so FK hopdong.ma_phong -> phongtro.ma_phong is always satisfied
    enqueueDbSync(() => upsertRoomToSupabase(uid, baseRoom));

    let finalRoom: Room = baseRoom;
    let syncedOccupantCount = 0;
    let effectiveTenants: Tenant[] = tenants;
    let nextContractsSnapshot: Contract[] = contracts;
    let depositRecorded = false;

    if (baseRoom.status === 'rented' && rentalSync && rentalSync.occupants.length > 0) {
      const synced = syncRoomTenantsAndContract(baseRoom, rentalSync);
      syncedOccupantCount = synced.occupantCount;
      effectiveTenants = synced.preparedTenants;
      nextContractsSnapshot = synced.nextContracts;
      depositRecorded = synced.depositRecorded;
      finalRoom = {
        ...baseRoom,
        tenantId: synced.primaryTenantId,
        tenantName: synced.primaryTenantName || baseRoom.tenantName
      };
    } else if (baseRoom.status !== 'rented') {
      finalRoom = {
        ...baseRoom,
        tenantId: undefined,
        tenantName: undefined
      };
    }

    if (finalRoom.status === 'rented' && !depositRecorded && finalRoom.deposit > 0) {
      depositRecorded = recordDepositIncome({
        room: finalRoom,
        tenantName: finalRoom.tenantName || 'Khách thuê',
        deposit: finalRoom.deposit
      });
    }

    setRooms((prev) =>
      [...prev, finalRoom].sort((a, b) =>
        a.floor !== b.floor ? a.floor - b.floor : a.code.localeCompare(b.code, 'vi')
      )
    );

    if (finalRoom.status === 'rented') {
      ensureCurrentMonthPendingInvoice(
        finalRoom,
        effectiveTenants,
        true,
        undefined,
        nextContractsSnapshot
      );
    }

    const depositMsg =
      depositRecorded && finalRoom.deposit > 0
        ? ` Đã ghi nhận tiền cọc ${finalRoom.deposit.toLocaleString('vi-VN')}đ vào Quỹ cọc.`
        : '';

    pushNotification({
      title: 'Thêm phòng mới',
      message:
        finalRoom.status === 'rented'
          ? syncedOccupantCount > 0
            ? `Đã thêm ${finalRoom.name} (${finalRoom.code}) kèm ${syncedOccupantCount} khách thuê, hợp đồng và hóa đơn tháng ${getCurrentMonthYear()}.${depositMsg}`
            : `Đã thêm ${finalRoom.name} (${finalRoom.code}) và hóa đơn tháng ${getCurrentMonthYear()}.${depositMsg}`
          : `Đã thêm thành công ${finalRoom.name} (${finalRoom.code})`,
      type: 'system'
    });

    return { success: true };
  };

  const settleRoomInvoices = (
    room: Pick<Room, 'id' | 'code' | 'name'>,
    method: 'cash' | 'transfer' = 'transfer'
  ): number => {
    const targetInvoices = findUnpaidInvoicesForRoom(invoices, room);
    if (targetInvoices.length === 0) return 0;

    const paidDate = getTodayVN();
    const isoDate = getTodayIso();
    const nowTs = Date.now();

    const updatedInvoices: Invoice[] = [];
    const newCashflowItems: CashflowItem[] = [];

    targetInvoices.forEach((inv, idx) => {
      const remaining = getInvoiceRemainingAmount(inv);
      const paymentId = `pay_${nowTs}_${idx}`;
      const newPayments: InvoicePaymentRecord[] = [
        ...(inv.payments || []),
        ...(remaining > 0
          ? [
              {
                id: paymentId,
                amount: remaining,
                date: paidDate,
                isoDate,
                method,
                note: 'Quyết toán khi trả/xóa phòng'
              }
            ]
          : [])
      ];

      updatedInvoices.push({
        ...inv,
        status: 'paid',
        paidAmount: inv.total,
        payments: newPayments,
        paidDate,
        paymentMethod: method
      });

      if (remaining > 0) {
        newCashflowItems.push({
          id: shortDbId('PTC', nowTs + idx),
          type: 'income',
          category: 'Tiền phòng',
          amount: remaining,
          date: isoDate,
          description: `Thu hóa đơn ${inv.invoiceCode} - ${inv.roomCode} (quyết toán trả/xóa phòng)`,
          refInvoiceId: inv.id,
          refPaymentId: paymentId,
          createdAt: nowTs + idx
        });
      }
    });

    const updatedMap = new Map(updatedInvoices.map((i) => [i.id, i]));
    setInvoices((prev) => prev.map((inv) => updatedMap.get(inv.id) || inv));
    if (newCashflowItems.length > 0) {
      setCashflow((prev) => [...newCashflowItems, ...prev].sort(sortCashflowDesc));
    }

    const updatedInvIds = new Set(updatedInvoices.map((i) => i.id));
    enqueueDbSync(async () => {
      await upsertInvoicesToSupabase(uid, updatedInvoices, contracts, services);
      if (newCashflowItems.length > 0) {
        await upsertCashflowToSupabase(uid, newCashflowItems, updatedInvIds);
      }
    });

    return targetInvoices.length;
  };

  const terminateRoomContracts = (room: Pick<Room, 'id' | 'code'>, reason: string) => {
    const cleanCode = sanitizeRoomCode(room.code);
    const todayVN = getTodayVN();
    const affected: Contract[] = [];

    const nextContracts = contracts.map((c) => {
      if (
        c.status !== 'expired' &&
        (c.roomId === room.id || sanitizeRoomCode(c.roomCode) === cleanCode)
      ) {
        const daysLeft = getDaysRemaining(c.endDate);
        const autoNote =
          daysLeft > 0
            ? `Kết thúc sớm ngày ${todayVN} (còn ${daysLeft} ngày — ${reason})`
            : `Kết thúc ngày ${todayVN} (${reason})`;
        const updated: Contract = {
          ...c,
          status: 'expired',
          note: c.note ? `${c.note} • ${autoNote}` : autoNote
        };
        affected.push(updated);
        return updated;
      }
      return c;
    });

    if (affected.length > 0) {
      setContracts(nextContracts);
      enqueueDbSync(async () => {
        for (const c of affected) {
          await upsertContractToSupabase(uid, c);
        }
      });
    }
  };

  const updateRoom = (
    updated: Room,
    options?: RoomTransitionOptions,
    rentalSync?: RoomRentalSyncPayload
  ): RoomMutationResult => {
    const cleanCode = sanitizeRoomCode(updated.code);
    const cleanName = sanitizeRoomName(updated.name);

    if (!cleanCode || !cleanName) {
      return { success: false, error: 'Vui lòng nhập đầy đủ mã phòng và tên phòng.' };
    }

    const { codeConflict, nameConflict } = findRoomDuplicates(
      rooms,
      cleanCode,
      cleanName,
      updated.id
    );
    if (codeConflict && nameConflict) {
      return {
        success: false,
        error: `Mã phòng "${cleanCode}" và tên phòng "${cleanName}" đã thuộc về phòng khác.`
      };
    }
    if (codeConflict) {
      return {
        success: false,
        error: `Mã phòng "${cleanCode}" đã thuộc về ${codeConflict.name}.`
      };
    }
    if (nameConflict) {
      return {
        success: false,
        error: `Tên phòng "${cleanName}" đã thuộc về phòng ${nameConflict.code}.`
      };
    }

    const previousRoom = rooms.find((r) => r.id === updated.id);
    const isVacatingRoom = previousRoom?.status === 'rented' && updated.status !== 'rented';

    let settledCount = 0;
    let refundResult = { refundCreated: false, refundAmount: 0, damageDeduction: 0 };
    if (isVacatingRoom && previousRoom) {
      if (options?.settleUnpaidInvoices) {
        settledCount = settleRoomInvoices(previousRoom, options.paymentMethod || 'transfer');
      }
      const prevCleanCode = sanitizeRoomCode(previousRoom.code);
      const activeContractForPrev = contracts.find(
        (c) =>
          c.status !== 'expired' &&
          (c.roomId === previousRoom.id || sanitizeRoomCode(c.roomCode) === prevCleanCode)
      );
      if (options?.depositSettlement) {
        refundResult = recordDepositRefund({
          room: previousRoom,
          contract: activeContractForPrev,
          settlement: options.depositSettlement
        });
      }
      const vacateReasonBase =
        updated.status === 'maintenance' ? 'chuyển sang bảo trì' : 'chuyển sang phòng trống';
      const refundNote = refundResult.refundCreated
        ? ` • Hoàn cọc ${refundResult.refundAmount.toLocaleString('vi-VN')}đ${
            refundResult.damageDeduction > 0
              ? ` (khấu trừ đền bù ${refundResult.damageDeduction.toLocaleString('vi-VN')}đ)`
              : ''
          }`
        : refundResult.damageDeduction > 0
        ? ` • Khấu trừ đền bù ${refundResult.damageDeduction.toLocaleString('vi-VN')}đ (không hoàn cọc)`
        : '';
      terminateRoomContracts(previousRoom, `${vacateReasonBase}${refundNote}`);
      detachRoomTenants(previousRoom);
    }

    let sanitizedRoom: Room = {
      ...updated,
      code: cleanCode,
      name: cleanName,
      tenantId: updated.status === 'rented' ? updated.tenantId : undefined,
      tenantName: updated.status === 'rented' ? updated.tenantName : undefined
    };

    // Commit room status/price/amenities first before syncing child contracts/invoices
    enqueueDbSync(() => upsertRoomToSupabase(uid, sanitizedRoom));

    let effectiveTenants: Tenant[] = tenants;
    let nextContractsSnapshot: Contract[] = contracts;
    let depositRecorded = false;
    if (sanitizedRoom.status === 'rented' && rentalSync && rentalSync.occupants.length > 0) {
      const synced = syncRoomTenantsAndContract(sanitizedRoom, rentalSync);
      effectiveTenants = synced.preparedTenants;
      nextContractsSnapshot = synced.nextContracts;
      depositRecorded = synced.depositRecorded;
      sanitizedRoom = {
        ...sanitizedRoom,
        tenantId: synced.primaryTenantId,
        tenantName: synced.primaryTenantName || sanitizedRoom.tenantName
      };
    }

    const isNewlyRented =
      previousRoom?.status !== 'rented' && sanitizedRoom.status === 'rented';

    if (isNewlyRented && !depositRecorded && sanitizedRoom.deposit > 0) {
      depositRecorded = recordDepositIncome({
        room: sanitizedRoom,
        tenantName: sanitizedRoom.tenantName || 'Khách thuê',
        deposit: sanitizedRoom.deposit
      });
    }

    setRooms((prev) => prev.map((r) => (r.id === sanitizedRoom.id ? sanitizedRoom : r)));

    if (previousRoom && previousRoom.price !== sanitizedRoom.price) {
      appendPriceChangeLogs([
        {
          targetType: 'room',
          targetId: sanitizedRoom.id,
          targetName: `${sanitizedRoom.name} (${sanitizedRoom.code})`,
          unit: 'Phòng/tháng',
          oldPrice: previousRoom.price,
          newPrice: sanitizedRoom.price,
          source: 'rooms'
        }
      ]);
    }

    if (sanitizedRoom.status === 'rented') {
      ensureCurrentMonthPendingInvoice(
        sanitizedRoom,
        effectiveTenants,
        isNewlyRented,
        undefined,
        nextContractsSnapshot
      );
    }

    if (isVacatingRoom) {
      const targetStatusLabel = sanitizedRoom.status === 'maintenance' ? 'Bảo trì' : 'Trống';
      const refundMsg = refundResult.refundCreated
        ? ` Đã lập phiếu chi hoàn cọc ${refundResult.refundAmount.toLocaleString('vi-VN')}đ.`
        : '';
      pushNotification({
        title: `Đã chuyển phòng sang ${targetStatusLabel}`,
        message:
          settledCount > 0
            ? `Đã quyết toán ${settledCount} hóa đơn, kết thúc hợp đồng và chuyển ${sanitizedRoom.name} (${sanitizedRoom.code}) sang ${targetStatusLabel}.${refundMsg}`
            : `Đã kết thúc hợp đồng và chuyển ${sanitizedRoom.name} (${sanitizedRoom.code}) sang ${targetStatusLabel}.${refundMsg}`,
        type: 'system'
      });
    } else if (isNewlyRented) {
      const depositMsg =
        depositRecorded && sanitizedRoom.deposit > 0
          ? ` Đã ghi nhận tiền cọc ${sanitizedRoom.deposit.toLocaleString('vi-VN')}đ vào Quỹ cọc.`
          : '';
      pushNotification({
        title: 'Cho thuê phòng & ghi nhận tiền cọc',
        message: `${sanitizedRoom.name} (${sanitizedRoom.code}) đã chuyển sang Đang thuê và tự tạo hóa đơn tháng ${getCurrentMonthYear()}.${depositMsg}`,
        type: 'payment'
      });
    }

    return { success: true };
  };

  const deleteRoom = (id: string, options?: RoomTransitionOptions) => {
    const target = rooms.find((r) => r.id === id);
    let settledCount = 0;
    let refundResult = { refundCreated: false, refundAmount: 0, damageDeduction: 0 };

    const cleanTargetCode = target ? sanitizeRoomCode(target.code) : '';
    const relatedContracts = target
      ? contracts.filter(
          (c) => c.roomId === target.id || sanitizeRoomCode(c.roomCode) === cleanTargetCode
        )
      : [];
    const relatedInvoices = target
      ? invoices.filter((i) => i.roomId === target.id)
      : [];

    if (target) {
      if (options?.settleUnpaidInvoices) {
        settledCount = settleRoomInvoices(target, options.paymentMethod || 'transfer');
      }
      if (options?.depositSettlement) {
        const activeContractForTarget = relatedContracts.find((c) => c.status !== 'expired');
        refundResult = recordDepositRefund({
          room: target,
          contract: activeContractForTarget,
          settlement: options.depositSettlement
        });
      }
      detachRoomTenants(target);
    }

    const removedContractIds = new Set(relatedContracts.map((c) => c.id));
    const removedInvoiceIds = new Set(relatedInvoices.map((i) => i.id));

    setRooms((prev) => prev.filter((r) => r.id !== id));
    if (removedContractIds.size > 0) {
      setContracts((prev) => prev.filter((c) => !removedContractIds.has(c.id)));
    }
    if (removedInvoiceIds.size > 0) {
      setInvoices((prev) => prev.filter((i) => !removedInvoiceIds.has(i.id)));
    }
    setMaintenance((prev) => prev.filter((m) => m.roomId !== id));
    setUtilities((prev) => prev.filter((u) => u.roomId !== id));

    enqueueDbSync(() => deleteRoomFromSupabase(uid, id, relatedContracts, relatedInvoices));

    if (target) {
      const refundMsg = refundResult.refundCreated
        ? ` Đã lập phiếu chi hoàn cọc ${refundResult.refundAmount.toLocaleString('vi-VN')}đ.`
        : '';
      pushNotification({
        title: 'Đã xóa phòng',
        message:
          settledCount > 0
            ? `Đã quyết toán ${settledCount} hóa đơn và xóa ${target.name} (${target.code}).${refundMsg}`
            : `Đã xóa ${target.name} (${target.code}).${refundMsg}`,
        type: 'system'
      });
    }
  };

  const addTenant = (tenantData: Omit<Tenant, 'id'>) => {
    const assignedRoom = tenantData.roomId
      ? rooms.find((r) => r.id === tenantData.roomId)
      : undefined;
    const existingActiveInRoom = assignedRoom
      ? tenants.filter((t) => t.status !== 'ended' && t.roomId === assignedRoom.id)
      : [];

    const isPrimary =
      tenantData.isPrimary !== undefined
        ? tenantData.isPrimary
        : existingActiveInRoom.length === 0;

    const newTenant: Tenant = {
      ...tenantData,
      isPrimary,
      vehicleType:
        tenantData.vehicleType || (tenantData.plateNumber?.trim() ? 'motorbike' : 'none'),
      plateNumber:
        tenantData.vehicleType === 'none' || tenantData.vehicleType === 'bicycle'
          ? undefined
          : tenantData.plateNumber?.trim().toUpperCase() || undefined,
      id: shortDbId('KH')
    };

    setTenants((prev) => [...prev, newTenant]);
    enqueueDbSync(() => upsertTenantsToSupabase(uid, [newTenant]));

    if (newTenant.roomId && assignedRoom) {
      const shouldBecomePrimary = isPrimary || !assignedRoom.tenantName;
      const updatedRoom: Room = {
        ...assignedRoom,
        status: 'rented',
        tenantId: shouldBecomePrimary ? newTenant.id : assignedRoom.tenantId,
        tenantName: shouldBecomePrimary ? newTenant.name : assignedRoom.tenantName
      };
      setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
      enqueueDbSync(() => upsertRoomToSupabase(uid, updatedRoom));

      // Keep thamgia + hopdong linked in PostgreSQL so room assignment persists across reloads
      const cleanRoomCode = sanitizeRoomCode(assignedRoom.code);
      const activeContract = contracts.find(
        (c) =>
          c.status !== 'expired' &&
          (c.roomId === assignedRoom.id || sanitizeRoomCode(c.roomCode) === cleanRoomCode)
      );
      const allRoomTenants = [...existingActiveInRoom, newTenant];
      const participants = allRoomTenants.map((t) => ({
        tenantId: t.id,
        isPrimary: t.id === (shouldBecomePrimary ? newTenant.id : updatedRoom.tenantId)
      }));

      if (activeContract) {
        const updatedContract: Contract = shouldBecomePrimary
          ? { ...activeContract, tenantId: newTenant.id, tenantName: newTenant.name }
          : activeContract;
        setContracts((prev) =>
          prev.map((c) => (c.id === updatedContract.id ? updatedContract : c))
        );
        enqueueDbSync(() => upsertContractToSupabase(uid, updatedContract, participants));
      } else {
        const newContractCode = getNextContractCode(contracts);
        const startIso = newTenant.startDate || getTodayIso();
        const endIso = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
        const autoContract: Contract = {
          id: newContractCode,
          contractCode: newContractCode,
          roomId: assignedRoom.id,
          roomCode: cleanRoomCode,
          tenantId: newTenant.id,
          tenantName: newTenant.name,
          startDate: startIso,
          endDate: endIso,
          rentalPrice: assignedRoom.price,
          deposit: newTenant.deposit || assignedRoom.deposit,
          status: 'active'
        };
        setContracts((prev) => [autoContract, ...prev]);
        enqueueDbSync(() => upsertContractToSupabase(uid, autoContract, participants));
      }
    }
  };

  const updateTenant = (updated: Tenant) => {
    const isEnded = updated.status === 'ended';
    const cleaned: Tenant = {
      ...updated,
      roomId: isEnded ? undefined : updated.roomId,
      roomCode: isEnded ? undefined : updated.roomCode,
      lastRoomCode: isEnded ? updated.lastRoomCode || updated.roomCode : undefined,
      endDate: isEnded ? updated.endDate || getTodayIso() : undefined,
      isPrimary: isEnded ? false : updated.isPrimary,
      vehicleType:
        updated.vehicleType || (updated.plateNumber?.trim() ? 'motorbike' : 'none'),
      vehicleName:
        updated.vehicleType === 'none' ? undefined : updated.vehicleName?.trim() || undefined,
      plateNumber:
        updated.vehicleType === 'none' || updated.vehicleType === 'bicycle'
          ? undefined
          : updated.plateNumber?.trim().toUpperCase() || undefined
    };

    const nextTenants = tenants.map((t) => (t.id === cleaned.id ? cleaned : t));
    setTenants(nextTenants);
    enqueueDbSync(() => upsertTenantsToSupabase(uid, [cleaned]));

    if (cleaned.roomId && cleaned.status !== 'ended') {
      const matchedRoom = rooms.find((r) => r.id === cleaned.roomId);
      if (matchedRoom) {
        if (cleaned.isPrimary || matchedRoom.tenantId === cleaned.id || !matchedRoom.tenantName) {
          const updatedRoom: Room = {
            ...matchedRoom,
            status: 'rented',
            tenantId: cleaned.id,
            tenantName: cleaned.name
          };
          setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
          enqueueDbSync(() => upsertRoomToSupabase(uid, updatedRoom));
        }

        const cleanCode = sanitizeRoomCode(matchedRoom.code);
        const activeContract = contracts.find(
          (c) =>
            c.status !== 'expired' &&
            (c.roomId === matchedRoom.id || sanitizeRoomCode(c.roomCode) === cleanCode)
        );
        if (activeContract) {
          const activeInRoom = nextTenants.filter(
            (t) => t.status !== 'ended' && t.roomId === matchedRoom.id
          );
          const participants = activeInRoom.map((t) => ({
            tenantId: t.id,
            isPrimary: Boolean(t.isPrimary)
          }));
          enqueueDbSync(() => upsertContractToSupabase(uid, activeContract, participants));
        }
      }
    }
  };

  const deleteTenant = (id: string) => {
    const target = tenants.find((t) => t.id === id);
    const remainingTenants = tenants.filter((t) => t.id !== id);
    setTenants(remainingTenants);
    enqueueDbSync(() => deleteTenantsFromSupabase(uid, [id]));

    if (target?.roomId) {
      const matchedRoom = rooms.find((r) => r.id === target.roomId);
      if (!matchedRoom) return;
      const othersInRoom = remainingTenants.filter(
        (t) => t.status !== 'ended' && t.roomId === target.roomId
      );

      if (othersInRoom.length > 0) {
        const nextPrimary = othersInRoom.find((t) => t.isPrimary) || othersInRoom[0];
        if (!nextPrimary.isPrimary) {
          const promoted = { ...nextPrimary, isPrimary: true };
          setTenants((prev) => prev.map((t) => (t.id === promoted.id ? promoted : t)));
          enqueueDbSync(() => upsertTenantsToSupabase(uid, [promoted]));
        }
        const updatedRoom: Room = {
          ...matchedRoom,
          status: 'rented',
          tenantId: nextPrimary.id,
          tenantName: nextPrimary.name
        };
        setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
        enqueueDbSync(() => upsertRoomToSupabase(uid, updatedRoom));
      } else {
        const vacatedRoom: Room = {
          ...matchedRoom,
          status: 'available',
          tenantId: undefined,
          tenantName: undefined
        };
        setRooms((prev) => prev.map((r) => (r.id === vacatedRoom.id ? vacatedRoom : r)));
        enqueueDbSync(() => upsertRoomToSupabase(uid, vacatedRoom));
      }
    }
  };

  const addInvoice = (invData: Omit<Invoice, 'id' | 'invoiceCode'>) => {
    const parkingUnitFee = getParkingUnitFee(services);
    const invoiceCode = getNextInvoiceCode(invoices);
    const newInv: Invoice = {
      ...invData,
      electricRate: invData.electricRate ?? settings.electricRate,
      waterRate: invData.waterRate ?? settings.waterRate,
      waterBillingMode: invData.waterBillingMode ?? settings.waterBillingMode ?? 'meter',
      wifiRate: invData.wifiRate ?? settings.internetRate,
      trashRate: invData.trashRate ?? settings.trashRate,
      trashBillingMode: invData.trashBillingMode ?? settings.trashBillingMode ?? 'per_room',
      parkingUnitFee: invData.parkingUnitFee ?? parkingUnitFee,
      paidAmount: invData.paidAmount ?? (invData.status === 'paid' ? invData.total : 0),
      pricedAt: invData.isMeterPending ? undefined : invData.pricedAt || getNowDateTimeVN(),
      id: invoiceCode,
      invoiceCode,
      createdAt: invData.createdAt || getTodayVN()
    };
    setInvoices((prev) => [newInv, ...prev]);
    enqueueDbSync(() => upsertInvoicesToSupabase(uid, [newInv], contracts, services));
  };

  const updateInvoice = (updated: Invoice) => {
    setInvoices((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    enqueueDbSync(() => upsertInvoicesToSupabase(uid, [updated], contracts, services));
  };

  const deleteInvoice = (id: string) => {
    const target = invoices.find((i) => i.id === id);
    if (!target) return;

    setInvoices((prev) => prev.filter((i) => i.id !== id));

    // Gỡ mọi phiếu thu gắn với hóa đơn (kể cả thu từng phần)
    const linkedCashflow = cashflow.filter(
      (cf) =>
        cf.refInvoiceId === target.id ||
        (cf.type === 'income' && cf.description.includes(target.invoiceCode))
    );
    if (linkedCashflow.length > 0) {
      const removeIds = new Set(linkedCashflow.map((c) => c.id));
      setCashflow((prev) => prev.filter((cf) => !removeIds.has(cf.id)));
    }

    enqueueDbSync(() =>
      deleteInvoiceFromSupabase(
        uid,
        id,
        linkedCashflow.map((c) => c.id)
      )
    );

    const linkedUtils = utilities.filter(
      (u) =>
        u.invoiceId === target.id ||
        (u.roomId === target.roomId && u.month.trim() === target.month.trim())
    );
    if (linkedUtils.length > 0) {
      const reopened = linkedUtils.map((u) => ({ ...u, isBilled: false, invoiceId: undefined }));
      const map = new Map(reopened.map((u) => [u.id, u]));
      setUtilities((prev) => prev.map((u) => map.get(u.id) || u));
      const companion = loadBrowserCompanion(uid);
      const existingExtra = (companion.extraUtilities || []).filter((u) => !map.has(u.id));
      saveBrowserCompanion(uid, { extraUtilities: [...reopened, ...existingExtra] });
    }

    pushNotification({
      title: 'Đã xóa hóa đơn',
      message:
        linkedCashflow.length > 0
          ? `Đã xóa hóa đơn ${target.invoiceCode} (${target.roomCode} - T${target.month}) và gỡ ${linkedCashflow.length} phiếu thu liên kết.`
          : `Đã xóa hóa đơn ${target.invoiceCode} (${target.roomCode} - T${target.month}).`,
      type: 'payment'
    });
  };

  /**
   * Thu tiền hóa đơn — hỗ trợ cả THU TOÀN BỘ và THU TỪNG PHẦN (công nợ).
   * Mỗi đợt thu sinh 1 bản ghi trong `invoice.payments` và 1 phiếu Thu tương ứng trong Sổ Thu Chi (`refPaymentId`).
   */
  const payInvoice = (
    id: string,
    method: 'cash' | 'transfer' = 'transfer',
    amount?: number,
    note?: string
  ) => {
    const target = invoices.find((i) => i.id === id);
    if (!target || target.status === 'paid' || target.isMeterPending) {
      return;
    }

    const alreadyPaid = getInvoicePaidAmount(target);
    const remaining = Math.max(0, target.total - alreadyPaid);
    if (remaining <= 0) return;

    const collectAmount =
      amount !== undefined && Number(amount) > 0
        ? Math.min(Math.round(Number(amount)), remaining)
        : remaining;
    if (collectAmount <= 0) return;

    const newPaidAmount = alreadyPaid + collectAmount;
    const isFullyPaid = newPaidAmount >= target.total;
    const paidDate = getTodayVN();
    const isoDate = getTodayIso();
    const methodLabel = method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản';
    const paymentId = `pay_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

    const paymentRecord: InvoicePaymentRecord = {
      id: paymentId,
      amount: collectAmount,
      date: paidDate,
      isoDate,
      method,
      note: note?.trim() || undefined
    };

    const existingPayments = Array.isArray(target.payments) ? target.payments : [];
    const updatedInvoice: Invoice = {
      ...target,
      paidAmount: newPaidAmount,
      payments: [...existingPayments, paymentRecord],
      status: isFullyPaid ? 'paid' : 'partial',
      paidDate,
      paymentMethod: method
    };

    const nowTs = Date.now();
    const cfItem: CashflowItem = {
      id: shortDbId('PTC', nowTs),
      type: 'income',
      category: 'Tiền phòng',
      amount: collectAmount,
      date: isoDate,
      description: isFullyPaid
        ? `Thu hóa đơn ${target.invoiceCode} - ${target.roomCode} (tháng ${target.month} • ${methodLabel}${
            existingPayments.length > 0 ? ' • Tất toán' : ''
          })`
        : `Thu 1 phần hóa đơn ${target.invoiceCode} - ${target.roomCode} (tháng ${target.month} • ${methodLabel}${
            note?.trim() ? ` • ${note.trim()}` : ''
          })`,
      refInvoiceId: target.id,
      refPaymentId: paymentId,
      createdAt: nowTs
    };

    setInvoices((prev) => prev.map((i) => (i.id === id ? updatedInvoice : i)));
    setCashflow((prev) => [cfItem, ...prev].sort(sortCashflowDesc));

    enqueueDbSync(async () => {
      await upsertInvoicesToSupabase(uid, [updatedInvoice], contracts, services);
      await upsertCashflowToSupabase(uid, [cfItem], new Set([updatedInvoice.id]));
    });

    pushNotification({
      title: isFullyPaid
        ? `Đã thu đủ hóa đơn ${target.invoiceCode}`
        : `Thu một phần hóa đơn ${target.invoiceCode}`,
      message: isFullyPaid
        ? `${target.roomCode} đã thanh toán đủ ${collectAmount.toLocaleString('vi-VN')}đ (${methodLabel}).`
        : `${target.roomCode} đã đóng ${collectAmount.toLocaleString('vi-VN')}đ (${methodLabel}). Còn nợ ${(
            target.total - newPaidAmount
          ).toLocaleString('vi-VN')}đ.`,
      type: 'payment'
    });
  };

  const addContract = (contractData: Omit<Contract, 'id' | 'contractCode'>) => {
    const contractCode = getNextContractCode(contracts);
    const newContract: Contract = {
      ...contractData,
      id: contractCode,
      contractCode
    };
    const nextContractsSnapshot = [newContract, ...contracts];
    setContracts(nextContractsSnapshot);

    const matchedRoom = rooms.find((r) => r.id === newContract.roomId);
    let updatedRoomForContract: Room | undefined;
    if (newContract.status !== 'expired' && matchedRoom) {
      updatedRoomForContract = {
        ...matchedRoom,
        status: 'rented',
        price: newContract.rentalPrice || matchedRoom.price,
        deposit: newContract.deposit || matchedRoom.deposit,
        tenantId: matchedRoom.tenantId || newContract.tenantId,
        tenantName: newContract.tenantName || matchedRoom.tenantName,
        initialElectricReading:
          newContract.initialElectricReading ?? matchedRoom.initialElectricReading,
        initialWaterReading:
          newContract.initialWaterReading ?? matchedRoom.initialWaterReading
      };
      setRooms((prev) =>
        prev.map((r) => (r.id === matchedRoom.id ? updatedRoomForContract! : r))
      );
      enqueueDbSync(() => upsertRoomToSupabase(uid, updatedRoomForContract!));
    }

    const validTenantIds = new Set(tenants.map((t) => t.id));
    const participants: Array<{ tenantId: string; isPrimary: boolean }> = [];
    if (newContract.tenantId && validTenantIds.has(newContract.tenantId)) {
      participants.push({ tenantId: newContract.tenantId, isPrimary: true });
    }
    for (const occ of tenants) {
      if (
        occ.status !== 'ended' &&
        occ.roomId === newContract.roomId &&
        occ.id !== newContract.tenantId
      ) {
        participants.push({ tenantId: occ.id, isPrimary: false });
      }
    }
    enqueueDbSync(() =>
      upsertContractToSupabase(uid, newContract, participants.length > 0 ? participants : undefined)
    );

    if (newContract.status !== 'expired') {
      let depositRecorded = false;
      if (newContract.deposit > 0) {
        depositRecorded = recordDepositIncome({
          room: matchedRoom || {
            id: newContract.roomId,
            code: newContract.roomCode,
            name: `Phòng ${newContract.roomCode}`
          },
          tenantName: newContract.tenantName,
          deposit: newContract.deposit,
          contractId: newContract.id,
          contractCode
        });
      }

      if (updatedRoomForContract) {
        ensureCurrentMonthPendingInvoice(
          updatedRoomForContract,
          tenants,
          true,
          newContract.tenantName,
          nextContractsSnapshot
        );

        const depositMsg = depositRecorded
          ? ` Đã ghi nhận cọc ${newContract.deposit.toLocaleString('vi-VN')}đ vào Quỹ cọc.`
          : '';

        pushNotification({
          title: `Tạo hợp đồng ${contractCode}`,
          message: `Đã lập hợp đồng ${contractCode} cho ${updatedRoomForContract.name} (${newContract.tenantName}) và tạo hóa đơn tháng ${getCurrentMonthYear()}.${depositMsg}`,
          type: 'contract'
        });
      }
    }
  };

  const updateContract = (updated: Contract) => {
    setContracts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    enqueueDbSync(() => upsertContractToSupabase(uid, updated));
  };

  const deleteContract = (
    id: string,
    options?: { depositSettlement?: DepositSettlementOptions }
  ): {
    roomReleased: boolean;
    roomName?: string;
    refundCreated?: boolean;
    refundAmount?: number;
  } => {
    const target = contracts.find((c) => c.id === id);
    if (!target) return { roomReleased: false };

    setContracts((prev) => prev.filter((c) => c.id !== id));
    enqueueDbSync(() => deleteContractFromSupabase(uid, id));

    const cleanTargetCode = sanitizeRoomCode(target.roomCode);
    const linkedRoom = rooms.find(
      (r) => r.id === target.roomId || sanitizeRoomCode(r.code) === cleanTargetCode
    );

    if (!linkedRoom) {
      pushNotification({
        title: `Đã xóa hợp đồng ${target.contractCode}`,
        message: `Đã xóa hợp đồng ${target.contractCode} (${target.roomCode} - ${target.tenantName}).`,
        type: 'contract'
      });
      return { roomReleased: false };
    }

    const cleanRoomCode = sanitizeRoomCode(linkedRoom.code);
    const hasOtherActiveContract = contracts.some(
      (c) =>
        c.id !== target.id &&
        c.status !== 'expired' &&
        (c.roomId === linkedRoom.id || sanitizeRoomCode(c.roomCode) === cleanRoomCode)
    );

    if (linkedRoom.status === 'rented' && !hasOtherActiveContract) {
      let refundResult = { refundCreated: false, refundAmount: 0, damageDeduction: 0 };
      if (options?.depositSettlement) {
        refundResult = recordDepositRefund({
          room: linkedRoom,
          contract: target,
          settlement: options.depositSettlement
        });
      }

      const vacatedRoom: Room = {
        ...linkedRoom,
        status: 'available',
        tenantId: undefined,
        tenantName: undefined
      };
      setRooms((prev) => prev.map((r) => (r.id === vacatedRoom.id ? vacatedRoom : r)));
      enqueueDbSync(() => upsertRoomToSupabase(uid, vacatedRoom));
      detachRoomTenants(linkedRoom);

      const refundMsg = refundResult.refundCreated
        ? ` Đã lập phiếu chi hoàn cọc ${refundResult.refundAmount.toLocaleString('vi-VN')}đ.`
        : '';

      pushNotification({
        title: `Đã xóa HĐ ${target.contractCode} & trả phòng trống`,
        message: `Đã xóa hợp đồng ${target.contractCode} và chuyển ${linkedRoom.name} về Phòng trống.${refundMsg}`,
        type: 'contract'
      });
      return {
        roomReleased: true,
        roomName: linkedRoom.name,
        refundCreated: refundResult.refundCreated,
        refundAmount: refundResult.refundAmount
      };
    }

    pushNotification({
      title: `Đã xóa hợp đồng ${target.contractCode}`,
      message: `Đã xóa hợp đồng lịch sử ${target.contractCode} của ${linkedRoom.name}.`,
      type: 'contract'
    });
    return { roomReleased: false, roomName: linkedRoom.name };
  };

  const addUtility = (readingData: Omit<UtilityReading, 'id'>) => {
    const newReading: UtilityReading = {
      ...readingData,
      id: `u_${Date.now()}`
    };
    setUtilities((prev) => [newReading, ...prev]);
    const companion = loadBrowserCompanion(uid);
    saveBrowserCompanion(uid, {
      extraUtilities: [newReading, ...(companion.extraUtilities || [])]
    });
  };

  /**
   * Chốt sổ điện nước & tạo/cập nhật hóa đơn hàng loạt theo kỳ MM/YYYY bất kỳ:
   * - Hỗ trợ thay công tơ / quay vòng (electricMeterReset / waterMeterReset + directUsage)
   * - Hỗ trợ 3 chế độ tiền nước (meter | per_person | per_room) và 2 chế độ phí rác (per_room | per_person)
   * - Hỗ trợ tiền phòng lẻ ngày (proRataDays / proRataTotalDays)
   * - Hỗ trợ phụ thu & giảm trừ chi tiết (adjustments) + ghi chú (note)
   */
  const closeMonthlyUtilities = (entries: UtilityCloseEntry[]): UtilityCloseResult => {
    const todayVN = getTodayVN();
    const nowTs = Date.now();

    let nextUtilities = [...utilities];
    let nextInvoices = [...invoices];

    const maxInvoiceNumber = nextInvoices.reduce((max, inv) => {
      const m = /^HD(\d+)$/i.exec(inv.invoiceCode.trim());
      return m ? Math.max(max, Number(m[1])) : max;
    }, nextInvoices.length);
    let invoiceSeq = maxInvoiceNumber;

    let createdCount = 0;
    let updatedCount = 0;
    let skippedPaidCount = 0;
    const closedRoomCodes: string[] = [];
    const savedInvoicesForDb: Invoice[] = [];
    const usedInvoiceCodes = new Set(nextInvoices.flatMap((inv) => [inv.id, inv.invoiceCode]));

    const activeWaterMode = settings.waterBillingMode || 'meter';
    const activeTrashMode = settings.trashBillingMode || 'per_room';

    entries.forEach((entry, idx) => {
      const room = rooms.find((r) => r.id === entry.roomId);
      if (!room) return;

      const safeOldElectric = safeNonNeg(entry.oldElectric, 0);
      const safeNewElectric = safeNonNeg(entry.newElectric, 0);
      const safeOldWater = safeNonNeg(entry.oldWater, 0);
      const safeNewWater = safeNonNeg(entry.newWater, 0);

      const electricInvalid =
        !entry.electricMeterReset && safeNewElectric < safeOldElectric;
      const waterInvalid =
        activeWaterMode === 'meter' &&
        !entry.waterMeterReset &&
        safeNewWater < safeOldWater;
      if (electricInvalid || waterInvalid) return;

      const existingInvIdx = nextInvoices.findIndex(
        (inv) => inv.roomId === room.id && inv.month.trim() === entry.month.trim()
      );
      if (existingInvIdx >= 0 && nextInvoices[existingInvIdx].status === 'paid') {
        skippedPaidCount += 1;
        return;
      }

      const electricUsage = entry.electricMeterReset
        ? Math.max(0, Number((safeNonNeg(entry.electricUsageOverride, safeNewElectric)).toFixed(1)))
        : Math.max(0, Number((safeNewElectric - safeOldElectric).toFixed(1)));
      const electricCost = Math.round(electricUsage * safeNonNeg(settings.electricRate, 0));

      const fees = getRoomMonthlyFeeBreakdown(
        room,
        tenants,
        settings,
        services,
        entry.includeWifiOverride
      );

      let waterUsage = 0;
      let waterCost = 0;
      let effectiveWaterRate = safeNonNeg(settings.waterRate, 0);

      if (activeWaterMode === 'meter') {
        waterUsage = entry.waterMeterReset
          ? Math.max(0, Number((safeNonNeg(entry.waterUsageOverride, safeNewWater)).toFixed(1)))
          : Math.max(0, Number((safeNewWater - safeOldWater).toFixed(1)));
        waterCost = Math.round(waterUsage * safeNonNeg(settings.waterRate, 0));
        effectiveWaterRate = safeNonNeg(settings.waterRate, 0);
      } else if (activeWaterMode === 'per_person') {
        waterUsage = fees.billableOccupants;
        effectiveWaterRate = safeNonNeg(settings.waterPerPersonRate, 100000);
        waterCost = Math.round(fees.billableOccupants * effectiveWaterRate);
      } else {
        waterUsage = 1;
        effectiveWaterRate = safeNonNeg(settings.waterPerRoomRate, 150000);
        waterCost = Math.round(effectiveWaterRate);
      }

      // Tính tiền phòng lẻ ngày (pro-rata) nếu có
      const totalDaysInMonth = entry.proRataTotalDays || getDaysInMonthYear(entry.month);
      const isProRata =
        typeof entry.proRataDays === 'number' &&
        entry.proRataDays > 0 &&
        entry.proRataDays < totalDaysInMonth;
      const effectiveRoomPrice = isProRata
        ? Math.round((room.price * entry.proRataDays!) / totalDaysInMonth / 1000) * 1000
        : room.price;

      // Phụ thu & giảm trừ
      const cleanAdjustments: InvoiceAdjustment[] = (entry.adjustments || [])
        .filter((a) => a.label.trim().length > 0 && Number(a.amount) !== 0)
        .slice(0, 30);
      const adjustmentTotal = cleanAdjustments.reduce(
        (sum, a) => sum + Math.round(Number(a.amount) || 0),
        0
      );

      const total = Math.max(
        0,
        effectiveRoomPrice + electricCost + waterCost + fees.totalServiceFee + adjustmentTotal
      );
      const primaryTenantName = safeStr(
        room.tenantName || fees.roomTenants[0]?.name || 'Khách thuê',
        150,
        'Khách thuê'
      );
      const pricedAtNow = getNowDateTimeVN();
      const safeMonth = safeStr(entry.month.trim(), 20);
      const fallbackDueDate = getDefaultDueDateForMonth(safeMonth, settings.defaultDueDay || 28);

      let targetInvoiceId: string;
      let savedInvoice: Invoice;

      if (existingInvIdx >= 0) {
        const prevInv = nextInvoices[existingInvIdx];
        targetInvoiceId = prevInv.id;
        const prevPaid = getInvoicePaidAmount(prevInv);
        const nextStatus: Invoice['status'] =
          prevPaid >= total && total > 0
            ? 'paid'
            : prevPaid > 0
            ? 'partial'
            : 'unpaid';

        const mergedNote = (entry.note?.trim() || prevInv.note || '').slice(0, 500);
        const resolvedDueDate = safeNonEmptyStr(
          entry.dueDate?.trim() || prevInv.dueDate?.trim(),
          30,
          fallbackDueDate
        );

        savedInvoice = {
          ...prevInv,
          roomCode: safeStr(room.name, 100),
          tenantName: primaryTenantName,
          roomPrice: effectiveRoomPrice,
          fullMonthRoomPrice: isProRata ? room.price : undefined,
          proRataDays: isProRata ? entry.proRataDays : undefined,
          proRataTotalDays: isProRata ? totalDaysInMonth : undefined,
          electricUsage,
          electricCost,
          electricRate: safeNonNeg(settings.electricRate, 0),
          oldElectric: safeOldElectric,
          newElectric: safeNewElectric,
          electricMeterReset: entry.electricMeterReset || undefined,
          waterUsage,
          waterCost,
          waterRate: effectiveWaterRate,
          oldWater: activeWaterMode === 'meter' ? safeOldWater : undefined,
          newWater: activeWaterMode === 'meter' ? safeNewWater : undefined,
          waterMeterReset: entry.waterMeterReset || undefined,
          waterBillingMode: activeWaterMode,
          occupantCount: fees.billableOccupants,
          serviceCost: fees.totalServiceFee,
          wifiCost: fees.wifiFee,
          wifiRate: safeNonNeg(settings.internetRate, 0),
          hasWifi: fees.hasWifi,
          parkingCost: fees.parkingFee,
          parkingUnitFee: fees.vehicleSummary.parkingUnitFee,
          parkingSummary: safeStr(fees.vehicleSummary.summaryText, 200),
          trashCost: fees.trashFee,
          trashRate: safeNonNeg(settings.trashRate, 0),
          trashBillingMode: activeTrashMode,
          adjustments: cleanAdjustments.length > 0 ? cleanAdjustments : undefined,
          adjustmentTotal: adjustmentTotal !== 0 ? adjustmentTotal : undefined,
          note: mergedNote || undefined,
          total,
          status: nextStatus,
          dueDate: resolvedDueDate,
          createdAt: safeStr(prevInv.createdAt || todayVN, 30),
          pricedAt: safeStr(pricedAtNow, 40),
          paymentMethod: safeOptEnum(prevInv.paymentMethod, ['cash', 'transfer']),
          isMeterPending: false
        };
        nextInvoices[existingInvIdx] = savedInvoice;
        updatedCount += 1;
      } else {
        invoiceSeq += 1;
        let newCode = `HD${String(invoiceSeq).padStart(3, '0')}`;
        while (usedInvoiceCodes.has(newCode)) {
          invoiceSeq += 1;
          newCode = `HD${String(invoiceSeq).padStart(3, '0')}`;
        }
        usedInvoiceCodes.add(newCode);
        targetInvoiceId = newCode;
        const resolvedDueDate = safeNonEmptyStr(entry.dueDate?.trim(), 30, fallbackDueDate);
        const cleanNote = entry.note?.trim() ? entry.note.trim().slice(0, 500) : undefined;

        savedInvoice = {
          id: targetInvoiceId,
          invoiceCode: newCode,
          roomId: room.id,
          roomCode: safeStr(room.name, 100),
          tenantName: primaryTenantName,
          month: safeMonth,
          roomPrice: effectiveRoomPrice,
          fullMonthRoomPrice: isProRata ? room.price : undefined,
          proRataDays: isProRata ? entry.proRataDays : undefined,
          proRataTotalDays: isProRata ? totalDaysInMonth : undefined,
          electricUsage,
          electricCost,
          electricRate: safeNonNeg(settings.electricRate, 0),
          oldElectric: safeOldElectric,
          newElectric: safeNewElectric,
          electricMeterReset: entry.electricMeterReset || undefined,
          waterUsage,
          waterCost,
          waterRate: effectiveWaterRate,
          oldWater: activeWaterMode === 'meter' ? safeOldWater : undefined,
          newWater: activeWaterMode === 'meter' ? safeNewWater : undefined,
          waterMeterReset: entry.waterMeterReset || undefined,
          waterBillingMode: activeWaterMode,
          occupantCount: fees.billableOccupants,
          serviceCost: fees.totalServiceFee,
          wifiCost: fees.wifiFee,
          wifiRate: safeNonNeg(settings.internetRate, 0),
          hasWifi: fees.hasWifi,
          parkingCost: fees.parkingFee,
          parkingUnitFee: fees.vehicleSummary.parkingUnitFee,
          parkingSummary: safeStr(fees.vehicleSummary.summaryText, 200),
          trashCost: fees.trashFee,
          trashRate: safeNonNeg(settings.trashRate, 0),
          trashBillingMode: activeTrashMode,
          adjustments: cleanAdjustments.length > 0 ? cleanAdjustments : undefined,
          adjustmentTotal: adjustmentTotal !== 0 ? adjustmentTotal : undefined,
          note: cleanNote,
          total,
          paidAmount: 0,
          dueDate: resolvedDueDate,
          createdAt: todayVN,
          pricedAt: safeStr(pricedAtNow, 40),
          isMeterPending: false,
          status: 'unpaid'
        };
        nextInvoices = [savedInvoice, ...nextInvoices];
        createdCount += 1;
      }

      savedInvoicesForDb.push(savedInvoice);

      const existingUtilIdx = nextUtilities.findIndex(
        (u) => u.roomId === room.id && u.month.trim() === safeMonth
      );
      const readingRecord: UtilityReading = {
        id: existingUtilIdx >= 0 ? nextUtilities[existingUtilIdx].id : `u_${targetInvoiceId}`,
        roomId: room.id,
        roomCode: safeStr(room.code, 40),
        month: safeMonth,
        oldElectric: safeOldElectric,
        newElectric: safeNewElectric,
        oldWater: safeOldWater,
        newWater: safeNewWater,
        electricMeterReset: entry.electricMeterReset || undefined,
        waterMeterReset: entry.waterMeterReset || undefined,
        recordedDate: todayVN,
        isBilled: true,
        invoiceId: targetInvoiceId
      };

      if (existingUtilIdx >= 0) {
        nextUtilities[existingUtilIdx] = readingRecord;
      } else {
        nextUtilities = [readingRecord, ...nextUtilities];
      }

      closedRoomCodes.push(room.code);
    });

    if (createdCount > 0 || updatedCount > 0) {
      setUtilities(nextUtilities);
      setInvoices(nextInvoices);
      enqueueDbSync(() => upsertInvoicesToSupabase(uid, savedInvoicesForDb, contracts, services));

      const monthLabel = entries[0]?.month || '';
      const parts: string[] = [];
      if (createdCount > 0) parts.push(`tạo mới ${createdCount} hóa đơn`);
      if (updatedCount > 0) parts.push(`cập nhật ${updatedCount} hóa đơn`);
      const previewCodes =
        closedRoomCodes.length > 12
          ? `${closedRoomCodes.slice(0, 12).join(', ')} và ${closedRoomCodes.length - 12} phòng khác`
          : closedRoomCodes.join(', ');
      pushNotification({
        title: `Chốt sổ điện nước kỳ ${monthLabel}`,
        message: `Đã lưu chỉ số điện nước và ${parts.join(', ')} cho các phòng: ${previewCodes}.`,
        type: 'utility'
      });
    }

    return {
      createdCount,
      updatedCount,
      skippedPaidCount,
      closedRoomCodes
    };
  };

  const addCashflow = (itemData: Omit<CashflowItem, 'id'>) => {
    const nowTs = Date.now();
    const newItem: CashflowItem = {
      ...itemData,
      id: shortDbId('PTC', nowTs),
      createdAt: itemData.createdAt ?? nowTs
    };
    const knownInvIds = new Set(invoices.map((i) => i.id));
    setCashflow((prev) => [newItem, ...prev].sort(sortCashflowDesc));
    enqueueDbSync(() => upsertCashflowToSupabase(uid, [newItem], knownInvIds));
  };

  const updateCashflow = (updated: CashflowItem) => {
    const existingTs = getCashflowOrderTimestamp(updated);
    const normalized: CashflowItem = {
      ...updated,
      createdAt:
        typeof updated.createdAt === 'number' && updated.createdAt > 0
          ? updated.createdAt
          : existingTs >= 1_000_000_000_000
          ? existingTs
          : Date.now()
    };
    const knownInvIds = new Set(invoices.map((i) => i.id));
    setCashflow((prev) =>
      prev
        .map((item) => (item.id === normalized.id ? normalized : item))
        .sort(sortCashflowDesc)
    );
    enqueueDbSync(() => upsertCashflowToSupabase(uid, [normalized], knownInvIds));
  };

  const syncingTicketIdsRef = useRef<Set<string>>(new Set());

  const deleteCashflow = (id: string) => {
    const target = cashflow.find((item) => item.id === id);
    const remainingCashflow = cashflow.filter((item) => item.id !== id);
    setCashflow(remainingCashflow);

    let unlockedTicket: MaintenanceTicket | undefined;
    if (target?.refTicketId) {
      const stillLinked = remainingCashflow.some(
        (item) => item.type === 'expense' && item.refTicketId === target.refTicketId
      );
      if (!stillLinked) {
        syncingTicketIdsRef.current.delete(target.refTicketId);
        const matchedTicket = maintenance.find((t) => t.id === target.refTicketId);
        if (matchedTicket && matchedTicket.syncedToFinance) {
          unlockedTicket = { ...matchedTicket, syncedToFinance: false };
          setMaintenance((prev) =>
            prev.map((t) => (t.id === unlockedTicket!.id ? unlockedTicket! : t))
          );
        }
      }
    }

    enqueueDbSync(async () => {
      await deleteCashflowFromSupabase(uid, [id]);
      if (unlockedTicket) {
        await upsertMaintenanceToSupabase(uid, unlockedTicket);
      }
    });
  };

  // === Maintenance & Repair Tickets ===
  const addMaintenanceTicket = (ticketData: Omit<MaintenanceTicket, 'id'>) => {
    const newTicket: MaintenanceTicket = {
      ...ticketData,
      id: shortDbId('SC')
    };
    setMaintenance((prev) => [newTicket, ...prev]);
    enqueueDbSync(() => upsertMaintenanceToSupabase(uid, newTicket));

    pushNotification({
      title: `Phiếu bảo trì mới — ${newTicket.roomCode}`,
      message: `${newTicket.title}${
        newTicket.cost > 0 ? ` · Dự kiến ${newTicket.cost.toLocaleString('vi-VN')}đ` : ''
      }`,
      type: 'maintenance'
    });
  };

  const updateMaintenanceTicket = (updated: MaintenanceTicket) => {
    setMaintenance((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    enqueueDbSync(() => upsertMaintenanceToSupabase(uid, updated));
  };

  const deleteMaintenanceTicket = (id: string) => {
    syncingTicketIdsRef.current.delete(id);
    setMaintenance((prev) => prev.filter((t) => t.id !== id));
    enqueueDbSync(() => deleteMaintenanceFromSupabase(uid, id));
  };

  const syncTicketToFinance = (ticketId: string): { success: boolean; message: string } => {
    const ticket = maintenance.find((t) => t.id === ticketId);
    if (!ticket) return { success: false, message: 'Không tìm thấy phiếu sự cố.' };

    const existingLinked = cashflow.find(
      (cf) => cf.type === 'expense' && cf.refTicketId === ticket.id
    );
    if (ticket.syncedToFinance || existingLinked || syncingTicketIdsRef.current.has(ticketId)) {
      if (existingLinked && !ticket.syncedToFinance) {
        const healedTicket: MaintenanceTicket = { ...ticket, syncedToFinance: true };
        setMaintenance((prev) => prev.map((t) => (t.id === ticket.id ? healedTicket : t)));
        enqueueDbSync(() => upsertMaintenanceToSupabase(uid, healedTicket));
      }
      return { success: false, message: 'Phiếu này đã được ghi nhận vào sổ Thu chi trước đó.' };
    }
    if (ticket.cost <= 0) {
      return { success: false, message: 'Chi phí sửa chữa phải lớn hơn 0đ để ghi phiếu chi.' };
    }

    syncingTicketIdsRef.current.add(ticketId);

    const nowTs = Date.now();
    const cfItem: CashflowItem = {
      id: shortDbId('PTC', nowTs),
      type: 'expense',
      category: 'Bảo trì sửa chữa',
      amount: ticket.cost,
      date: ticket.completedDate || getTodayIso(),
      description: `Sửa chữa ${ticket.roomName} (${ticket.roomCode}): ${ticket.title}`,
      refRoomId: ticket.roomId,
      refTicketId: ticket.id,
      createdAt: nowTs
    };

    const updatedTicket: MaintenanceTicket = { ...ticket, syncedToFinance: true };
    setCashflow((prev) => [cfItem, ...prev].sort(sortCashflowDesc));
    setMaintenance((prev) => prev.map((t) => (t.id === ticket.id ? updatedTicket : t)));

    enqueueDbSync(async () => {
      await upsertCashflowToSupabase(uid, [cfItem]);
      await upsertMaintenanceToSupabase(uid, updatedTicket);
    });

    return {
      success: true,
      message: `Đã lập phiếu Chi ${ticket.cost.toLocaleString('vi-VN')}đ trong sổ Thu chi.`
    };
  };

  const syncTicketToInvoice = (
    ticketId: string,
    targetMonth?: string
  ): { success: boolean; message: string } => {
    const ticket = maintenance.find((t) => t.id === ticketId);
    if (!ticket) return { success: false, message: 'Không tìm thấy phiếu sự cố.' };
    if (ticket.syncedToInvoiceId) {
      return { success: false, message: 'Chi phí này đã được cộng vào hóa đơn phòng.' };
    }
    if (ticket.cost <= 0) {
      return { success: false, message: 'Chi phí phải lớn hơn 0đ để cộng vào hóa đơn.' };
    }

    const month = targetMonth || getCurrentMonthYear();
    const candidate = invoices.find(
      (inv) =>
        inv.roomId === ticket.roomId &&
        inv.month === month &&
        inv.status !== 'paid'
    );

    if (!candidate) {
      return {
        success: false,
        message: `Chưa có hóa đơn chưa thanh toán kỳ ${month} của ${ticket.roomName}. Hãy chốt hoặc tạo hóa đơn kỳ này trước.`
      };
    }

    const newAdj: InvoiceAdjustment = {
      id: `adj_mt_${Date.now()}`,
      label: `Sửa chữa/đền bù: ${ticket.title}`,
      amount: ticket.cost
    };
    const nextAdjs = [...(candidate.adjustments || []), newAdj];
    const nextAdjTotal = nextAdjs.reduce((s, a) => s + a.amount, 0);
    const updatedInvoice: Invoice = {
      ...candidate,
      adjustments: nextAdjs,
      adjustmentTotal: nextAdjTotal,
      total: Math.max(0, candidate.total + ticket.cost)
    };
    const updatedTicket: MaintenanceTicket = {
      ...ticket,
      syncedToInvoiceId: candidate.id
    };

    setInvoices((prev) => prev.map((i) => (i.id === candidate.id ? updatedInvoice : i)));
    setMaintenance((prev) => prev.map((t) => (t.id === ticket.id ? updatedTicket : t)));

    enqueueDbSync(async () => {
      await upsertInvoicesToSupabase(uid, [updatedInvoice], contracts, services);
      await upsertMaintenanceToSupabase(uid, updatedTicket);
    });

    return {
      success: true,
      message: `Đã cộng phụ thu ${ticket.cost.toLocaleString('vi-VN')}đ vào hóa đơn ${candidate.invoiceCode} (${candidate.roomCode}).`
    };
  };

  // === Building Master Utility Bill Reconciliation (stored in browser companion) ===
  const saveBuildingUtilityBill = (
    billData: Omit<BuildingUtilityBill, 'id'> & { id?: string }
  ): BuildingUtilityBill => {
    const safeId = sanitizeDocId(
      billData.id || `bill_${billData.month.replace('/', '_')}`,
      'bill'
    );
    const existing = buildingBills.find((b) => b.id === safeId || b.month === billData.month);
    const saved: BuildingUtilityBill = {
      id: existing ? existing.id : safeId,
      month: billData.month,
      electricUsage: Math.max(0, Number(billData.electricUsage) || 0),
      electricCost: Math.max(0, Math.round(Number(billData.electricCost) || 0)),
      waterUsage: Math.max(0, Number(billData.waterUsage) || 0),
      waterCost: Math.max(0, Math.round(Number(billData.waterCost) || 0)),
      note: billData.note?.trim() || undefined,
      syncedToFinance: billData.syncedToFinance ?? existing?.syncedToFinance ?? false
    };

    setBuildingBills((prev) => {
      const idx = prev.findIndex((b) => b.id === saved.id);
      const next = idx >= 0 ? prev.map((b, i) => (i === idx ? saved : b)) : [saved, ...prev];
      saveBrowserCompanion(uid, { buildingBills: next });
      return next;
    });
    return saved;
  };

  const syncBuildingBillToFinance = (billId: string): { success: boolean; message: string } => {
    const bill = buildingBills.find((b) => b.id === billId);
    if (!bill) return { success: false, message: 'Không tìm thấy hóa đơn tổng tòa nhà.' };
    if (bill.syncedToFinance) {
      return { success: false, message: 'Hóa đơn tổng kỳ này đã được ghi nhận vào Sổ Chi.' };
    }
    const totalCost = bill.electricCost + bill.waterCost;
    if (totalCost <= 0) {
      return { success: false, message: 'Tổng tiền điện nước tổng phải lớn hơn 0đ.' };
    }

    const nowTs = Date.now();
    const cfItem: CashflowItem = {
      id: shortDbId('PTC', nowTs),
      type: 'expense',
      category: 'Điện nước tổng',
      amount: totalCost,
      date: getTodayIso(),
      description: `Thanh toán hóa đơn điện nước tổng nhà nước kỳ ${bill.month} (Điện: ${bill.electricCost.toLocaleString(
        'vi-VN'
      )}đ · Nước: ${bill.waterCost.toLocaleString('vi-VN')}đ)`,
      refBuildingBillId: bill.id,
      createdAt: nowTs
    };

    const updatedBill: BuildingUtilityBill = { ...bill, syncedToFinance: true };
    setCashflow((prev) => [cfItem, ...prev].sort(sortCashflowDesc));
    setBuildingBills((prev) => {
      const next = prev.map((b) => (b.id === bill.id ? updatedBill : b));
      saveBrowserCompanion(uid, { buildingBills: next });
      return next;
    });

    enqueueDbSync(() => upsertCashflowToSupabase(uid, [cfItem]));

    return {
      success: true,
      message: `Đã ghi nhận phiếu Chi ${totalCost.toLocaleString('vi-VN')}đ cho hóa đơn tổng kỳ ${bill.month}.`
    };
  };

  const updateSettings = (rawNewSettings: BuildingSettings) => {
    const newSettings = normalizeSettings(rawNewSettings);
    const changes: Array<Omit<PriceChangeLog, 'id' | 'effectiveAt' | 'isoTimestamp'>> = [];

    const elecSvc = findServiceByRole(services, 'electric');
    const waterSvc = findServiceByRole(services, 'water');
    const trashSvc = findServiceByRole(services, 'trash');
    const wifiSvc = findServiceByRole(services, 'wifi');

    if (settings.electricRate !== newSettings.electricRate) {
      changes.push({
        targetType: 'service',
        targetId: elecSvc?.id || 'DV01',
        targetName: elecSvc?.name || 'Điện sinh hoạt',
        unit: 'kWh',
        oldPrice: settings.electricRate,
        newPrice: newSettings.electricRate,
        source: 'settings'
      });
    }
    if (settings.waterRate !== newSettings.waterRate) {
      changes.push({
        targetType: 'service',
        targetId: waterSvc?.id || 'DV02',
        targetName: 'Nước sinh hoạt (theo m³)',
        unit: 'm³',
        oldPrice: settings.waterRate,
        newPrice: newSettings.waterRate,
        source: 'settings'
      });
    }
    if (
      (settings.waterPerPersonRate ?? 100000) !==
      (newSettings.waterPerPersonRate ?? 100000)
    ) {
      changes.push({
        targetType: 'service',
        targetId: waterSvc?.id || 'DV02',
        targetName: 'Nước sinh hoạt (theo người)',
        unit: 'Người/tháng',
        oldPrice: settings.waterPerPersonRate ?? 100000,
        newPrice: newSettings.waterPerPersonRate ?? 100000,
        source: 'settings'
      });
    }
    if (
      (settings.waterPerRoomRate ?? 150000) !==
      (newSettings.waterPerRoomRate ?? 150000)
    ) {
      changes.push({
        targetType: 'service',
        targetId: waterSvc?.id || 'DV02',
        targetName: 'Nước sinh hoạt (khoán phòng)',
        unit: 'Phòng/tháng',
        oldPrice: settings.waterPerRoomRate ?? 150000,
        newPrice: newSettings.waterPerRoomRate ?? 150000,
        source: 'settings'
      });
    }
    if (settings.trashRate !== newSettings.trashRate) {
      changes.push({
        targetType: 'service',
        targetId: trashSvc?.id || 'DV04',
        targetName: trashSvc?.name || 'Vệ sinh & Rác',
        unit:
          newSettings.trashBillingMode === 'per_person' ? 'Người/tháng' : 'Phòng/tháng',
        oldPrice: settings.trashRate,
        newPrice: newSettings.trashRate,
        source: 'settings'
      });
    }
    if (settings.internetRate !== newSettings.internetRate) {
      changes.push({
        targetType: 'service',
        targetId: wifiSvc?.id || 'DV03',
        targetName: wifiSvc?.name || 'Internet / Wifi tốc độ cao',
        unit: 'Phòng/tháng',
        oldPrice: settings.internetRate,
        newPrice: newSettings.internetRate,
        source: 'settings'
      });
    }

    const updatedServices = services.map((s) => {
      if (s.id === elecSvc?.id) {
        return { ...s, price: newSettings.electricRate };
      }
      if (s.id === waterSvc?.id) {
        const mode = newSettings.waterBillingMode || 'meter';
        return {
          ...s,
          price:
            mode === 'per_person'
              ? newSettings.waterPerPersonRate ?? 100000
              : mode === 'per_room'
              ? newSettings.waterPerRoomRate ?? 150000
              : newSettings.waterRate,
          unit:
            mode === 'per_person'
              ? 'Người/tháng'
              : mode === 'per_room'
              ? 'Phòng/tháng'
              : 'm³'
        };
      }
      if (s.id === trashSvc?.id) {
        return {
          ...s,
          price: newSettings.trashRate,
          unit:
            newSettings.trashBillingMode === 'per_person'
              ? 'Người/tháng'
              : 'Phòng/tháng'
        };
      }
      if (s.id === wifiSvc?.id) {
        return { ...s, price: newSettings.internetRate };
      }
      return s;
    });

    setSettings(newSettings);
    saveBrowserCompanion(uid, { settings: newSettings });

    setServices(updatedServices);
    enqueueDbSync(() => upsertServicesToSupabase(updatedServices, uid));
    appendPriceChangeLogs(changes, updatedServices);
  };

  const updateServicePrice = (serviceId: string, price: number) => {
    const safePrice = Math.max(0, Number(price) || 0);
    const target = services.find((s) => s.id === serviceId);
    if (!target) return;

    const updatedService: ServiceItem = { ...target, price: safePrice };
    const updatedServices = services.map((s) => (s.id === serviceId ? updatedService : s));
    setServices(updatedServices);
    enqueueDbSync(() => upsertServicesToSupabase([updatedService], uid));

    if (target.price !== safePrice) {
      appendPriceChangeLogs(
        [
          {
            targetType: 'service',
            targetId: target.id,
            targetName: target.name,
            unit: target.unit,
            oldPrice: target.price,
            newPrice: safePrice,
            source: 'services'
          }
        ],
        updatedServices
      );
    }

    const elecSvc = findServiceByRole(services, 'electric');
    const waterSvc = findServiceByRole(services, 'water');
    const trashSvc = findServiceByRole(services, 'trash');
    const wifiSvc = findServiceByRole(services, 'wifi');

    let nextSettings = { ...settings };
    let settingsChanged = false;
    if (target.id === elecSvc?.id) {
      nextSettings = { ...nextSettings, electricRate: safePrice };
      settingsChanged = true;
    } else if (target.id === waterSvc?.id) {
      const mode = settings.waterBillingMode || 'meter';
      if (mode === 'per_person') {
        nextSettings = { ...nextSettings, waterPerPersonRate: safePrice };
      } else if (mode === 'per_room') {
        nextSettings = { ...nextSettings, waterPerRoomRate: safePrice };
      } else {
        nextSettings = { ...nextSettings, waterRate: safePrice };
      }
      settingsChanged = true;
    } else if (target.id === trashSvc?.id) {
      nextSettings = { ...nextSettings, trashRate: safePrice };
      settingsChanged = true;
    } else if (target.id === wifiSvc?.id) {
      nextSettings = { ...nextSettings, internetRate: safePrice };
      settingsChanged = true;
    }

    if (settingsChanged) {
      setSettings(nextSettings);
      saveBrowserCompanion(uid, { settings: nextSettings });
    }
  };

  const markNotificationAsRead = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (!target || target.read) return;
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      saveBrowserCompanion(uid, { notifications: next });
      return next;
    });
  };

  const markAllNotificationsAsRead = () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      saveBrowserCompanion(uid, { notifications: next });
      return next;
    });
  };

  const resetToDefaultData = async () => {
    await seedSampleCloudData();
  };

  const clearAllOperationalData = async () => {
    await replaceCloudWorkspace({
      settings,
      rooms: [],
      tenants: [],
      contracts: [],
      invoices: [],
      utilities: [],
      cashflow: [],
      services,
      priceHistory: [],
      maintenance: [],
      buildingBills: [],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          title: 'Đã xóa sạch dữ liệu vận hành',
          message:
            'Toàn bộ phòng, khách thuê, hợp đồng, hóa đơn, bảo trì và thu chi đã được dọn sạch trên đám mây. Cấu hình nhà trọ và bảng giá vẫn được giữ nguyên.',
          time: 'Vừa xong',
          read: false,
          type: 'system'
        }
      ]
    });
  };

  const actionsRef = useRef({
    migrateLegacyLocalData,
    seedSampleCloudData,
    startEmptyCloudWorkspace,
    exportFullBackupJson,
    importBackupJson,
    addRoom,
    updateRoom,
    deleteRoom,
    addTenant,
    updateTenant,
    deleteTenant,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    payInvoice,
    addContract,
    updateContract,
    deleteContract,
    addUtility,
    closeMonthlyUtilities,
    addCashflow,
    updateCashflow,
    deleteCashflow,
    addMaintenanceTicket,
    updateMaintenanceTicket,
    deleteMaintenanceTicket,
    syncTicketToFinance,
    syncTicketToInvoice,
    saveBuildingUtilityBill,
    syncBuildingBillToFinance,
    updateSettings,
    updateServicePrice,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    resetToDefaultData,
    clearAllOperationalData
  });
  actionsRef.current = {
    migrateLegacyLocalData,
    seedSampleCloudData,
    startEmptyCloudWorkspace,
    exportFullBackupJson,
    importBackupJson,
    addRoom,
    updateRoom,
    deleteRoom,
    addTenant,
    updateTenant,
    deleteTenant,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    payInvoice,
    addContract,
    updateContract,
    deleteContract,
    addUtility,
    closeMonthlyUtilities,
    addCashflow,
    updateCashflow,
    deleteCashflow,
    addMaintenanceTicket,
    updateMaintenanceTicket,
    deleteMaintenanceTicket,
    syncTicketToFinance,
    syncTicketToInvoice,
    saveBuildingUtilityBill,
    syncBuildingBillToFinance,
    updateSettings,
    updateServicePrice,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    resetToDefaultData,
    clearAllOperationalData
  };

  const stableActions = useMemo(
    () => ({
      migrateLegacyLocalData: () => actionsRef.current.migrateLegacyLocalData(),
      seedSampleCloudData: () => actionsRef.current.seedSampleCloudData(),
      startEmptyCloudWorkspace: () => actionsRef.current.startEmptyCloudWorkspace(),
      exportFullBackupJson: () => actionsRef.current.exportFullBackupJson(),
      importBackupJson: (payload: BackupPayload) => actionsRef.current.importBackupJson(payload),
      addRoom: (room: Omit<Room, 'id'>, rentalSync?: RoomRentalSyncPayload) =>
        actionsRef.current.addRoom(room, rentalSync),
      updateRoom: (
        room: Room,
        options?: RoomTransitionOptions,
        rentalSync?: RoomRentalSyncPayload
      ) => actionsRef.current.updateRoom(room, options, rentalSync),
      deleteRoom: (id: string, options?: RoomTransitionOptions) =>
        actionsRef.current.deleteRoom(id, options),
      addTenant: (tenant: Omit<Tenant, 'id'>) => actionsRef.current.addTenant(tenant),
      updateTenant: (tenant: Tenant) => actionsRef.current.updateTenant(tenant),
      deleteTenant: (id: string) => actionsRef.current.deleteTenant(id),
      addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceCode'>) =>
        actionsRef.current.addInvoice(invoice),
      updateInvoice: (invoice: Invoice) => actionsRef.current.updateInvoice(invoice),
      deleteInvoice: (id: string) => actionsRef.current.deleteInvoice(id),
      payInvoice: (id: string, method?: 'cash' | 'transfer', amount?: number, note?: string) =>
        actionsRef.current.payInvoice(id, method, amount, note),
      addContract: (contract: Omit<Contract, 'id' | 'contractCode'>) =>
        actionsRef.current.addContract(contract),
      updateContract: (contract: Contract) => actionsRef.current.updateContract(contract),
      deleteContract: (id: string, options?: { depositSettlement?: DepositSettlementOptions }) =>
        actionsRef.current.deleteContract(id, options),
      addUtility: (reading: Omit<UtilityReading, 'id'>) => actionsRef.current.addUtility(reading),
      closeMonthlyUtilities: (entries: UtilityCloseEntry[]) =>
        actionsRef.current.closeMonthlyUtilities(entries),
      addCashflow: (item: Omit<CashflowItem, 'id'>) => actionsRef.current.addCashflow(item),
      updateCashflow: (item: CashflowItem) => actionsRef.current.updateCashflow(item),
      deleteCashflow: (id: string) => actionsRef.current.deleteCashflow(id),
      addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id'>) =>
        actionsRef.current.addMaintenanceTicket(ticket),
      updateMaintenanceTicket: (ticket: MaintenanceTicket) =>
        actionsRef.current.updateMaintenanceTicket(ticket),
      deleteMaintenanceTicket: (id: string) => actionsRef.current.deleteMaintenanceTicket(id),
      syncTicketToFinance: (ticketId: string) => actionsRef.current.syncTicketToFinance(ticketId),
      syncTicketToInvoice: (ticketId: string, targetMonth?: string) =>
        actionsRef.current.syncTicketToInvoice(ticketId, targetMonth),
      saveBuildingUtilityBill: (bill: Omit<BuildingUtilityBill, 'id'> & { id?: string }) =>
        actionsRef.current.saveBuildingUtilityBill(bill),
      syncBuildingBillToFinance: (billId: string) =>
        actionsRef.current.syncBuildingBillToFinance(billId),
      updateSettings: (s: BuildingSettings) => actionsRef.current.updateSettings(s),
      updateServicePrice: (serviceId: string, price: number) =>
        actionsRef.current.updateServicePrice(serviceId, price),
      markNotificationAsRead: (id: string) => actionsRef.current.markNotificationAsRead(id),
      markAllNotificationsAsRead: () => actionsRef.current.markAllNotificationsAsRead(),
      resetToDefaultData: () => actionsRef.current.resetToDefaultData(),
      clearAllOperationalData: () => actionsRef.current.clearAllOperationalData()
    }),
    []
  );

  const contextValue = useMemo<RentalContextType>(
    () => ({
      user,
      isLoadingCloud,
      isSyncingCloud,
      needsOnboarding,
      hasLegacyLocalData,
      ...stableActions,
      rooms,
      tenants,
      invoices,
      contracts,
      utilities,
      cashflow,
      services,
      priceHistory,
      maintenance,
      buildingBills,
      notifications,
      smartReminders,
      settings,
      activeTab,
      searchQuery,
      setActiveTab,
      setSearchQuery,
      totalRooms,
      rentedRoomsCount,
      availableRoomsCount,
      unpaidInvoicesCount,
      overdueInvoicesCount,
      occupancyRate,
      currentMonthRevenue,
      previousMonthRevenue,
      revenueGrowthPercent,
      recentMonthlyRevenues,
      depositMetrics
    }),
    [
      user,
      isLoadingCloud,
      isSyncingCloud,
      needsOnboarding,
      hasLegacyLocalData,
      stableActions,
      rooms,
      tenants,
      invoices,
      contracts,
      utilities,
      cashflow,
      services,
      priceHistory,
      maintenance,
      buildingBills,
      notifications,
      smartReminders,
      settings,
      activeTab,
      searchQuery,
      setActiveTab,
      setSearchQuery,
      totalRooms,
      rentedRoomsCount,
      availableRoomsCount,
      unpaidInvoicesCount,
      overdueInvoicesCount,
      occupancyRate,
      currentMonthRevenue,
      previousMonthRevenue,
      revenueGrowthPercent,
      recentMonthlyRevenues,
      depositMetrics
    ]
  );

  return (
    <RentalContext.Provider value={contextValue}>
      {children}
    </RentalContext.Provider>
  );
};

export const useRental = () => {
  const context = useContext(RentalContext);
  if (!context) {
    throw new Error('useRental must be used within a RentalProvider');
  }
  return context;
};

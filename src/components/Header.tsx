import React, { useState, useEffect, useRef, useMemo, useCallback, startTransition } from 'react';
import {
  Search,
  Bell,
  Menu,
  X,
  CheckCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  CalendarClock,
  ArrowRight
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { AppNotification, SmartReminder, SmartReminderGroup } from '../types';

interface HeaderProps {
  onToggleMobileMenu: () => void;
}

type NotificationTab = 'reminders' | 'operations';
type ReminderFilter = 'all' | SmartReminderGroup;

const LEGACY_REMINDER_TITLES = new Set([
  'Hóa đơn đến hạn',
  'Hợp đồng sắp hết hạn',
  'Chờ chốt chỉ số điện nước'
]);

const VN_DAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

function formatCurrentDateTime(): { dateStr: string; timeStr: string } {
  const now = new Date();
  const dayName = VN_DAYS[now.getDay()];
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return {
    dateStr: `${dayName}, ${day}/${month}/${year}`,
    timeStr: `${hours}:${minutes}`
  };
}

// Đồng hồ độc lập: chỉ render lại khi phút thực sự thay đổi (không làm re-render Header mỗi giây)
const HeaderClock: React.FC = React.memo(() => {
  const [currentDateTime, setCurrentDateTime] = useState(formatCurrentDateTime);

  useEffect(() => {
    const updateTime = () => {
      const next = formatCurrentDateTime();
      setCurrentDateTime((prev) =>
        prev.dateStr === next.dateStr && prev.timeStr === next.timeStr ? prev : next
      );
    };

    const interval = setInterval(updateTime, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hidden sm:flex flex-col text-right">
      <span className="text-xs font-medium text-slate-700">
        {currentDateTime.dateStr || 'Đang cập nhật...'}
      </span>
      <span className="text-xs text-slate-400 font-mono tabular-nums">
        {currentDateTime.timeStr || '--:--'}
      </span>
    </div>
  );
});

function isLegacyReminderDuplicate(item: AppNotification): boolean {
  return (item.id === 'n1' || item.id === 'n2' || item.id === 'n3') && LEGACY_REMINDER_TITLES.has(item.title);
}

function getOperationTypeLabel(type: AppNotification['type']): string {
  switch (type) {
    case 'payment':
      return 'Thanh toán';
    case 'utility':
      return 'Điện nước';
    case 'contract':
      return 'Hợp đồng';
    case 'maintenance':
      return 'Bảo trì';
    default:
      return 'Hệ thống';
  }
}

function getReminderSignature(rem: SmartReminder): string {
  return `${rem.title}|${rem.message}|${rem.meta || ''}`;
}

function loadSeenReminders(storageKey: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const Header: React.FC<HeaderProps> = React.memo(({ onToggleMobileMenu }) => {
  const {
    user,
    searchQuery,
    setSearchQuery,
    notifications,
    smartReminders,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setActiveTab
  } = useRental();

  const seenStorageKey = `nhatroxanh_seen_reminders_${user.uid}`;

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifTab, setNotifTab] = useState<NotificationTab>('reminders');
  const [reminderFilter, setReminderFilter] = useState<ReminderFilter>('all');
  const [seenReminders, setSeenReminders] = useState<Record<string, string>>(() =>
    loadSeenReminders(`nhatroxanh_seen_reminders_${user.uid}`)
  );
  const [localSearchInput, setLocalSearchInput] = useState(searchQuery);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSeenReminders(loadSeenReminders(seenStorageKey));
  }, [seenStorageKey]);

  const markReminderAsSeen = useCallback(
    (rem: SmartReminder) => {
      const sig = getReminderSignature(rem);
      setSeenReminders((prev) => {
        if (prev[rem.id] === sig) return prev;
        const next = { ...prev, [rem.id]: sig };
        try {
          localStorage.setItem(seenStorageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [seenStorageKey]
  );

  const markAllRemindersAsSeen = useCallback(() => {
    setSeenReminders(() => {
      const next: Record<string, string> = {};
      for (const rem of smartReminders) {
        next[rem.id] = getReminderSignature(rem);
      }
      try {
        localStorage.setItem(seenStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, [smartReminders, seenStorageKey]);

  useEffect(() => {
    setLocalSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (localSearchInput === searchQuery) return;
    const timer = setTimeout(() => {
      startTransition(() => {
        setSearchQuery(localSearchInput);
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [localSearchInput, searchQuery, setSearchQuery]);

  const handleClearSearch = useCallback(() => {
    setLocalSearchInput('');
    startTransition(() => {
      setSearchQuery('');
    });
  }, [setSearchQuery]);

  useEffect(() => {
    if (!showNotifications) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  // Lọc bỏ các bản ghi mẫu cũ bị lẫn kiểu nhắc việc để tab Thao tác hoàn toàn sạch sẽ
  const operationLogs = useMemo(
    () => notifications.filter((item) => !isLegacyReminderDuplicate(item)),
    [notifications]
  );

  const unreadOperationsCount = useMemo(
    () => operationLogs.filter((n) => !n.read).length,
    [operationLogs]
  );

  const reminderCountsByGroup = useMemo(() => {
    let invoice = 0;
    let utility = 0;
    let contract = 0;
    for (const r of smartReminders) {
      if (r.group === 'invoice') invoice++;
      else if (r.group === 'utility') utility++;
      else if (r.group === 'contract') contract++;
    }
    return { invoice, utility, contract };
  }, [smartReminders]);

  const filteredReminders = useMemo(() => {
    if (reminderFilter === 'all') return smartReminders;
    return smartReminders.filter((r) => r.group === reminderFilter);
  }, [smartReminders, reminderFilter]);

  const isReminderSeen = useCallback(
    (rem: SmartReminder) => seenReminders[rem.id] === getReminderSignature(rem),
    [seenReminders]
  );

  // Số đỏ trên chuông CHỈ đếm các mục Nhắc nhở chưa được bấm xem/xử lý
  const unseenRemindersCount = useMemo(
    () => smartReminders.filter((r) => !isReminderSeen(r)).length,
    [smartReminders, isReminderSeen]
  );

  const reminderBadgeCount = unseenRemindersCount;

  const handleToggleBell = () => {
    const nextOpen = !showNotifications;
    setShowNotifications(nextOpen);
    if (nextOpen && unseenRemindersCount > 0) {
      setNotifTab('reminders');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-100 shadow-xs px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-2xl">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg focus:outline-hidden cursor-pointer"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearchInput}
            onChange={(e) => setLocalSearchInput(e.target.value)}
            placeholder="Tìm kiếm phòng, người thuê, hóa đơn..."
            className="w-full bg-[#f8fafc] border border-slate-200/80 rounded-xl pl-10 pr-8 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-colors shadow-xs"
          />
          {localSearchInput && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={handleToggleBell}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Trung tâm thông báo"
          >
            <Bell className="w-5 h-5 text-slate-700" />
            {reminderBadgeCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-bold font-mono tabular-nums rounded-full flex items-center justify-center shadow-xs">
                {reminderBadgeCount > 99 ? '99+' : reminderBadgeCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-[340px] sm:w-[440px] bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden z-50">
              {/* Top Header */}
              <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 text-sm">Trung tâm thông báo</h3>
                  {notifTab === 'reminders' && unseenRemindersCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRemindersAsSeen}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Đã xem tất cả</span>
                    </button>
                  )}
                  {notifTab === 'operations' && unreadOperationsCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsAsRead}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Đọc tất cả</span>
                    </button>
                  )}
                </div>

                {/* 2-Tab Segmented Switcher */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={notifTab === 'reminders'}
                    onClick={() => setNotifTab('reminders')}
                    className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      notifTab === 'reminders'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>Nhắc nhở</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        unseenRemindersCount > 0
                          ? 'text-rose-600 font-bold'
                          : 'text-slate-400 font-medium'
                      }`}
                    >
                      · {unseenRemindersCount > 0 ? `${unseenRemindersCount} mới` : smartReminders.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={notifTab === 'operations'}
                    onClick={() => setNotifTab('operations')}
                    className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      notifTab === 'operations'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>Thao tác</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        unreadOperationsCount > 0
                          ? 'text-emerald-700 font-bold'
                          : 'text-slate-400 font-medium'
                      }`}
                    >
                      · {unreadOperationsCount > 0 ? `${unreadOperationsCount} mới` : operationLogs.length}
                    </span>
                  </button>
                </div>

                {/* Quick Filter Bar inside Reminders tab */}
                {notifTab === 'reminders' && smartReminders.length > 0 && (
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    {(
                      [
                        { id: 'all', label: 'Tất cả', count: smartReminders.length },
                        { id: 'invoice', label: 'Hóa đơn', count: reminderCountsByGroup.invoice },
                        { id: 'utility', label: 'Điện nước', count: reminderCountsByGroup.utility },
                        { id: 'contract', label: 'Hợp đồng', count: reminderCountsByGroup.contract }
                      ] as const
                    ).map((f) => {
                      const active = reminderFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setReminderFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {f.label}
                          <span className="ml-1 font-mono tabular-nums opacity-75">({f.count})</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Tab Content Body */}
              <div className="max-h-[400px] overflow-y-auto">
                {notifTab === 'reminders' ? (
                  filteredReminders.length === 0 ? (
                    <div className="px-6 py-10 text-center space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-slate-800">
                        {smartReminders.length === 0
                          ? 'Không có nhắc nhở nào cần xử lý'
                          : 'Không có nhắc nhở trong nhóm này'}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {smartReminders.length === 0
                          ? 'Mọi hóa đơn tiền phòng, chỉ số điện nước và hợp đồng hiện đều đang đúng hạn.'
                          : 'Chọn nhóm khác hoặc xem Tất cả để kiểm tra các nhắc nhở còn lại.'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {filteredReminders.map((rem) => {
                        const isCrit = rem.severity === 'critical';
                        const isWarn = rem.severity === 'warning';
                        const seen = isReminderSeen(rem);
                        const Icon =
                          rem.category === 'utility_pending'
                            ? Zap
                            : rem.category === 'contract_expiring'
                            ? CalendarClock
                            : rem.category === 'invoice_due_soon' && !isCrit
                            ? Clock
                            : AlertTriangle;

                        return (
                          <button
                            key={rem.id}
                            type="button"
                            onClick={() => {
                              markReminderAsSeen(rem);
                              setActiveTab(rem.targetTab);
                              setShowNotifications(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer ${
                              seen ? 'bg-white opacity-75' : 'bg-rose-50/20'
                            }`}
                          >
                            <div
                              className={`relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                isCrit
                                  ? 'bg-rose-50 text-rose-600'
                                  : isWarn
                                  ? 'bg-amber-50 text-amber-600'
                                  : 'bg-blue-50 text-blue-600'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              {!seen && (
                                <span
                                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p
                                  className={`text-xs font-semibold truncate ${
                                    seen
                                      ? 'text-slate-700'
                                      : isCrit
                                      ? 'text-rose-700'
                                      : isWarn
                                      ? 'text-amber-800'
                                      : 'text-slate-900'
                                  }`}
                                >
                                  {rem.title}
                                </p>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              </div>

                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                                <span
                                  className={
                                    isCrit
                                      ? 'text-rose-600 font-medium'
                                      : isWarn
                                      ? 'text-amber-700 font-medium'
                                      : 'text-blue-600 font-medium'
                                  }
                                >
                                  {rem.categoryLabel}
                                </span>
                                {rem.meta && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono tabular-nums text-slate-600">
                                      {rem.meta}
                                    </span>
                                  </>
                                )}
                                {seen && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-slate-400">Đã xem</span>
                                  </>
                                )}
                              </div>

                              <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                                {rem.message}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : operationLogs.length === 0 ? (
                  <div className="px-6 py-10 text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-800">
                      Chưa có nhật ký thao tác nào
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Lịch sử thu tiền, chốt điện nước, thêm phòng và cập nhật hợp đồng thành công sẽ được lưu tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {operationLogs.slice(0, 30).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationAsRead(item.id);
                          if (item.type === 'payment' || item.type === 'utility') {
                            setActiveTab('invoices');
                          } else if (item.type === 'contract') {
                            setActiveTab('contracts');
                          } else if (item.type === 'maintenance') {
                            setActiveTab('maintenance');
                          }
                          setShowNotifications(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-3 ${
                          !item.read ? 'bg-emerald-50/35' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono tabular-nums shrink-0">
                              {item.time}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                            <span className="text-emerald-700 font-medium">Thành công</span>
                            <span aria-hidden="true">·</span>
                            <span>{getOperationTypeLabel(item.type)}</span>
                            {!item.read && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-blue-600 font-medium">Chưa đọc</span>
                              </>
                            )}
                          </div>

                          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                            {item.message}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <HeaderClock />
      </div>
    </header>
  );
});

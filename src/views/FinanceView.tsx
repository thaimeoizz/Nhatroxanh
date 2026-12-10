import React, { useDeferredValue, useMemo, useState } from 'react';
import {
  BadgeDollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  History,
  Search,
  ChevronDown,
  ChevronRight,
  Edit3,
  Lock,
  Trash2,
  CheckCircle2,
  X,
  ShieldCheck,
  Download
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { CashflowItem } from '../types';
import {
  compareMonthYearDesc,
  formatDateVN,
  getCurrentMonthYear,
  getMonthYearFromDate,
  getTodayIso
} from '../utils/contractUtils';
import { formatCashflowTimeHM, sortCashflowDesc } from '../utils/ledgerUtils';
import { isDepositFundTransaction } from '../utils/reportAnalytics';
import { exportCashflowToCsv } from '../utils/exportUtils';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

type FinanceSubTab = 'current' | 'monthly';
type CashflowScopeFilter = 'all' | 'op_income' | 'op_expense' | 'deposit';

interface MonthlyLedgerGroup {
  month: string;
  items: CashflowItem[];
  opIncome: number;
  opExpense: number;
  netBalance: number;
  opIncomeCount: number;
  opExpenseCount: number;
  depositCount: number;
}

const sortByDateDesc = sortCashflowDesc;

export const FinanceView: React.FC = () => {
  const { cashflow, depositMetrics, addCashflow, updateCashflow, deleteCashflow } = useRental();
  const currentMonth = getCurrentMonthYear();

  const [activeSubTab, setActiveSubTab] = useState<FinanceSubTab>('current');

  // Tab 1 (Tháng hiện tại) filters
  const [currentFilter, setCurrentFilter] = useState<CashflowScopeFilter>('all');
  const [currentSearch, setCurrentSearch] = useState('');

  // Tab 2 (Tổng hợp từng tháng) filters
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('all');
  const [historyFilter, setHistoryFilter] = useState<CashflowScopeFilter>('all');
  const [historySearch, setHistorySearch] = useState('');
  const [collapsedMonths, setCollapsedMonths] = useState<Record<string, boolean>>({});

  // Modal & feedback
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CashflowItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<CashflowItem | null>(null);

  const [form, setForm] = useState({
    type: 'expense' as 'income' | 'expense',
    category: 'Bảo trì sửa chữa',
    amountText: '',
    date: getTodayIso(),
    description: ''
  });

  const parsedFormAmount = useMemo(() => {
    const digits = form.amountText.replace(/[^\d]/g, '');
    if (!digits) return 0;
    const val = Number(digits);
    return Number.isFinite(val) ? val : 0;
  }, [form.amountText]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setForm({
      type: 'expense',
      category: 'Bảo trì sửa chữa',
      amountText: '',
      date: getTodayIso(),
      description: ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: CashflowItem) => {
    setEditingItem(item);
    setForm({
      type: item.type,
      category: item.category,
      amountText: String(item.amount),
      date: item.date,
      description: item.description
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const showFeedback = (message: string) => {
    setFeedback(message);
    setTimeout(() => {
      setFeedback((curr) => (curr === message ? null : curr));
    }, 4500);
  };

  const matchesScopeFilter = (item: CashflowItem, filter: CashflowScopeFilter): boolean => {
    if (filter === 'all') return true;
    const isDeposit = isDepositFundTransaction(item);
    if (filter === 'deposit') return isDeposit;
    if (filter === 'op_income') return !isDeposit && item.type === 'income';
    return !isDeposit && item.type === 'expense';
  };

  const allMonths = useMemo(() => {
    const set = new Set<string>();
    cashflow.forEach((item) => {
      set.add(getMonthYearFromDate(item.date));
    });
    return Array.from(set).sort(compareMonthYearDesc);
  }, [cashflow]);

  // === Tab 1: Current Month Ledger ===
  const currentMonthItems = useMemo(() => {
    return cashflow
      .filter((item) => getMonthYearFromDate(item.date) === currentMonth)
      .sort(sortByDateDesc);
  }, [cashflow, currentMonth]);

  const currentStats = useMemo(() => {
    let opIncome = 0;
    let opExpense = 0;
    let opIncomeCount = 0;
    let opExpenseCount = 0;
    let depositCount = 0;

    for (const item of currentMonthItems) {
      if (isDepositFundTransaction(item)) {
        depositCount += 1;
        continue;
      }
      if (item.type === 'income') {
        opIncome += item.amount;
        opIncomeCount += 1;
      } else {
        opExpense += item.amount;
        opExpenseCount += 1;
      }
    }

    return {
      opIncome,
      opExpense,
      netBalance: opIncome - opExpense,
      opIncomeCount,
      opExpenseCount,
      depositCount
    };
  }, [currentMonthItems]);

  const deferredCurrentSearch = useDeferredValue(currentSearch);

  const filteredCurrentItems = useMemo(() => {
    const q = deferredCurrentSearch.trim().toLowerCase();
    return currentMonthItems.filter((item) => {
      if (!matchesScopeFilter(item, currentFilter)) return false;
      if (!q) return true;
      return (
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        formatDateVN(item.date).toLowerCase().includes(q)
      );
    });
  }, [currentMonthItems, currentFilter, deferredCurrentSearch]);

  const deferredHistorySearch = useDeferredValue(historySearch);

  // === Tab 2: Monthly Grouped Ledger ===
  const monthlyGroups = useMemo<MonthlyLedgerGroup[]>(() => {
    const q = deferredHistorySearch.trim().toLowerCase();
    const map = new Map<string, CashflowItem[]>();

    for (const item of cashflow) {
      const monthKey = getMonthYearFromDate(item.date);
      if (historyMonthFilter !== 'all' && monthKey !== historyMonthFilter) continue;
      if (!matchesScopeFilter(item, historyFilter)) continue;

      if (q) {
        const matches =
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          monthKey.toLowerCase().includes(q) ||
          formatDateVN(item.date).toLowerCase().includes(q);
        if (!matches) continue;
      }

      const list = map.get(monthKey) || [];
      list.push(item);
      map.set(monthKey, list);
    }

    return Array.from(map.entries())
      .sort(([monthA], [monthB]) => compareMonthYearDesc(monthA, monthB))
      .map(([month, items]) => {
        const sorted = [...items].sort(sortByDateDesc);
        let opIncome = 0;
        let opExpense = 0;
        let opIncomeCount = 0;
        let opExpenseCount = 0;
        let depositCount = 0;

        for (const it of sorted) {
          if (isDepositFundTransaction(it)) {
            depositCount += 1;
            continue;
          }
          if (it.type === 'income') {
            opIncome += it.amount;
            opIncomeCount += 1;
          } else {
            opExpense += it.amount;
            opExpenseCount += 1;
          }
        }

        return {
          month,
          items: sorted,
          opIncome,
          opExpense,
          netBalance: opIncome - opExpense,
          opIncomeCount,
          opExpenseCount,
          depositCount
        };
      });
  }, [cashflow, historyMonthFilter, historyFilter, deferredHistorySearch]);

  const cumulativeMonthlyStats = useMemo(() => {
    let opIncome = 0;
    let opExpense = 0;
    let totalCount = 0;
    for (const group of monthlyGroups) {
      opIncome += group.opIncome;
      opExpense += group.opExpense;
      totalCount += group.items.length;
    }
    return {
      opIncome,
      opExpense,
      netBalance: opIncome - opExpense,
      totalCount,
      monthCount: monthlyGroups.length
    };
  }, [monthlyGroups]);

  const isAnyMonthExpanded = monthlyGroups.some((g) => !collapsedMonths[g.month]);

  const toggleAllMonths = (collapse: boolean) => {
    const next: Record<string, boolean> = {};
    allMonths.forEach((m) => {
      next[m] = collapse;
    });
    setCollapsedMonths(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category.trim()) {
      setFormError('Vui lòng nhập hạng mục thu / chi.');
      return;
    }
    if (!parsedFormAmount || parsedFormAmount <= 0) {
      setFormError('Vui lòng nhập số tiền lớn hơn 0 VNĐ.');
      return;
    }
    if (!form.date) {
      setFormError('Vui lòng chọn ngày giao dịch.');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Vui lòng nhập mô tả khoản thu / chi.');
      return;
    }

    const recordMonth = getMonthYearFromDate(form.date);
    setFormError(null);

    if (editingItem) {
      updateCashflow({
        ...editingItem,
        type: form.type,
        category: form.category.trim(),
        amount: parsedFormAmount,
        date: form.date,
        description: form.description.trim()
      });
      setIsModalOpen(false);
      setEditingItem(null);
      showFeedback(
        `Đã cập nhật phiếu ${form.type === 'income' ? 'thu' : 'chi'} "${form.category.trim()}" (${parsedFormAmount.toLocaleString('vi-VN')}đ — tháng ${recordMonth}).`
      );
      return;
    }

    addCashflow({
      type: form.type,
      category: form.category.trim(),
      amount: parsedFormAmount,
      date: form.date,
      description: form.description.trim()
    });
    setIsModalOpen(false);
    setForm({
      type: 'expense',
      category: 'Bảo trì sửa chữa',
      amountText: '',
      date: getTodayIso(),
      description: ''
    });

    showFeedback(
      recordMonth === currentMonth
        ? `Đã thêm phiếu ${form.type === 'income' ? 'thu' : 'chi'} vào sổ tháng ${recordMonth}.`
        : `Đã thêm phiếu ${form.type === 'income' ? 'thu' : 'chi'} vào sổ tháng ${recordMonth} (xem tại tab Tổng hợp từng tháng).`
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const target = deletingItem;
    deleteCashflow(target.id);
    showFeedback(
      `Đã xóa phiếu ${target.type === 'income' ? 'thu' : 'chi'} "${target.category}" (${target.amount.toLocaleString('vi-VN')}đ).`
    );
  };

  const renderTransactionRow = (item: CashflowItem) => {
    const isDeposit = isDepositFundTransaction(item);
    const timeHM = formatCashflowTimeHM(item);
    return (
      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
        <td className="py-3 px-4 text-slate-600 font-mono tabular-nums whitespace-nowrap">
          <div>{formatDateVN(item.date)}</div>
          {timeHM && (
            <div className="text-[11px] text-slate-400 mt-0.5">{timeHM}</div>
          )}
        </td>
        <td className="py-3 px-4 whitespace-nowrap">
          {isDeposit ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700">
              <ShieldCheck className="w-3.5 h-3.5 text-violet-600" />
              {item.type === 'income' ? 'Thu cọc' : 'Hoàn cọc'}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                item.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {item.type === 'income' ? (
                <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
              )}
              {item.type === 'income' ? 'Thu' : 'Chi'}
            </span>
          )}
        </td>
        <td className="py-3 px-4 font-semibold text-slate-800">{item.category}</td>
        <td className="py-3 px-4 text-slate-600">
          <div>{item.description}</div>
          {item.refInvoiceId && (
            <div className="text-[11px] text-slate-400 mt-0.5">
              Đồng bộ tự động từ hóa đơn tiền phòng
            </div>
          )}
          {isDeposit && (
            <div className="text-[11px] text-violet-700 mt-0.5">
              Quỹ cọc · tách riêng khỏi doanh thu và chi phí vận hành
            </div>
          )}
          {item.depositAction === 'deduction' && (
            <div className="text-[11px] text-emerald-700 mt-0.5">
              Khấu trừ hư hại từ cọc · tính vào thu nhập đền bù vận hành
            </div>
          )}
        </td>
        <td
          className={`py-3 px-4 text-right font-bold font-mono tabular-nums whitespace-nowrap ${
            isDeposit
              ? 'text-violet-700'
              : item.type === 'income'
              ? 'text-emerald-600'
              : 'text-rose-600'
          }`}
        >
          {item.type === 'income' ? '+' : '-'}
          {item.amount.toLocaleString('vi-VN')}đ
        </td>
        <td className="py-3 px-4 text-right whitespace-nowrap">
          <div className="inline-flex items-center gap-1">
            {item.refInvoiceId ? (
              <span
                title="Phiếu tự đồng bộ từ hóa đơn phòng — không sửa tay để tránh lệch số liệu"
                className="p-1.5 text-slate-300 cursor-not-allowed inline-flex items-center"
              >
                <Lock className="w-3.5 h-3.5" />
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenEditModal(item)}
                title="Chỉnh sửa phiếu thu / chi"
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setDeletingItem(item)}
              title="Xóa giao dịch này"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Sổ thu chi & Quỹ đặt cọc
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Doanh thu và chi phí vận hành được hạch toán tách biệt hoàn toàn với Quỹ tiền cọc đang giữ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => setActiveSubTab('current')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'current'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Tháng hiện tại ({currentMonth})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('monthly')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'monthly'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Tổng hợp từng tháng ({allMonths.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm phiếu thu / chi</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div className="px-4 py-3 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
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
      {/* SUB-TAB 1: THÁNG HIỆN TẠI                                          */}
      {/* ================================================================= */}
      {activeSubTab === 'current' && (
        <div className="space-y-5">
          {/* 4 Metric Cards (Operational + Separate Held Deposit Fund) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Thực thu vận hành {currentMonth}
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-emerald-600 font-mono tabular-nums mt-2">
                +{currentStats.opIncome.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {currentStats.opIncomeCount} phiếu thu · không gồm tiền cọc
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Chi phí vận hành {currentMonth}
                </span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-rose-600 font-mono tabular-nums mt-2">
                -{currentStats.opExpense.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {currentStats.opExpenseCount} phiếu chi · không gồm hoàn cọc
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Lợi nhuận thuần {currentMonth}
                </span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <BadgeDollarSign className="w-4 h-4" />
                </div>
              </div>
              <div
                className={`text-xl sm:text-2xl font-bold font-mono tabular-nums mt-2 ${
                  currentStats.netBalance >= 0 ? 'text-blue-700' : 'text-rose-600'
                }`}
              >
                {currentStats.netBalance >= 0 ? '+' : ''}
                {currentStats.netBalance.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Thu vận hành − Chi vận hành
              </div>
            </div>

            <div className="bg-violet-50/50 border border-violet-200/80 rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-violet-900">
                  Quỹ tiền cọc đang giữ
                </span>
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-violet-800 font-mono tabular-nums mt-2">
                {depositMetrics.heldDepositTotal.toLocaleString('vi-VN')}đ
              </div>
              <div className="text-[11px] text-violet-700 mt-1">
                {depositMetrics.heldRoomCount} phòng đang thuê · tách khỏi doanh thu
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={currentSearch}
                onChange={(e) => setCurrentSearch(e.target.value)}
                placeholder="Tìm hạng mục, nội dung, ngày..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                {(
                  [
                    { id: 'all', label: `Tất cả (${currentMonthItems.length})` },
                    { id: 'op_income', label: `Thu vận hành (${currentStats.opIncomeCount})` },
                    { id: 'op_expense', label: `Chi vận hành (${currentStats.opExpenseCount})` },
                    { id: 'deposit', label: `Quỹ cọc (${currentStats.depositCount})` }
                  ] as Array<{ id: CashflowScopeFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCurrentFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      currentFilter === tab.id
                        ? tab.id === 'deposit'
                          ? 'bg-white text-violet-700 shadow-xs'
                          : 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  exportCashflowToCsv(filteredCurrentItems, currentMonth);
                  showFeedback(`Đã xuất ${filteredCurrentItems.length} dòng sổ quỹ tháng ${currentMonth} ra Excel.`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Xuất Excel</span>
              </button>
            </div>
          </div>

          {/* Current Month Table */}
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
                  <tr>
                    <th className="py-3 px-4">Ngày ghi</th>
                    <th className="py-3 px-4">Phân loại</th>
                    <th className="py-3 px-4">Hạng mục</th>
                    <th className="py-3 px-4">Nội dung diễn giải</th>
                    <th className="py-3 px-4 text-right">Số tiền (VNĐ)</th>
                    <th className="py-3 px-4 text-right w-24">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCurrentItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 text-xs">
                        Chưa có giao dịch thu chi nào trong tháng {currentMonth} khớp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredCurrentItems.map(renderTransactionRow)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: TỔNG HỢP TỪNG THÁNG                                     */}
      {/* ================================================================= */}
      {activeSubTab === 'monthly' && (
        <div className="space-y-5">
          {/* Cumulative KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">
                Tổng thực thu vận hành ({cumulativeMonthlyStats.monthCount} kỳ)
              </div>
              <div className="text-xl font-bold text-emerald-600 font-mono tabular-nums mt-1">
                +{cumulativeMonthlyStats.opIncome.toLocaleString('vi-VN')}đ
              </div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">
                Tổng chi phí vận hành ({cumulativeMonthlyStats.monthCount} kỳ)
              </div>
              <div className="text-xl font-bold text-rose-600 font-mono tabular-nums mt-1">
                -{cumulativeMonthlyStats.opExpense.toLocaleString('vi-VN')}đ
              </div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">
                Lợi nhuận thuần tích lũy
              </div>
              <div
                className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                  cumulativeMonthlyStats.netBalance >= 0 ? 'text-blue-700' : 'text-rose-600'
                }`}
              >
                {cumulativeMonthlyStats.netBalance >= 0 ? '+' : ''}
                {cumulativeMonthlyStats.netBalance.toLocaleString('vi-VN')}đ
              </div>
            </div>
            <div className="bg-violet-50/50 border border-violet-200/80 rounded-xl p-4">
              <div className="text-xs font-semibold text-violet-900">
                Quỹ cọc đang giữ hiện tại
              </div>
              <div className="text-xl font-bold text-violet-800 font-mono tabular-nums mt-1">
                {depositMetrics.heldDepositTotal.toLocaleString('vi-VN')}đ
              </div>
            </div>
          </div>

          {/* History Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Tìm hạng mục, nội dung, tháng..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <select
                value={historyMonthFilter}
                onChange={(e) => setHistoryMonthFilter(e.target.value)}
                className="px-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                <option value="all">Tất cả các tháng ({allMonths.length} kỳ)</option>
                {allMonths.map((m) => (
                  <option key={m} value={m}>
                    Tháng {m} {m === currentMonth ? '(Hiện tại)' : ''}
                  </option>
                ))}
              </select>

              <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'op_income', label: 'Thu vận hành' },
                    { id: 'op_expense', label: 'Chi vận hành' },
                    { id: 'deposit', label: 'Quỹ cọc' }
                  ] as Array<{ id: CashflowScopeFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHistoryFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      historyFilter === tab.id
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
                onClick={() => {
                  const flat = monthlyGroups.flatMap((g) => g.items);
                  exportCashflowToCsv(
                    flat,
                    historyMonthFilter === 'all' ? 'tong_hop' : historyMonthFilter
                  );
                  showFeedback(`Đã xuất ${flat.length} dòng thu chi ra Excel (CSV).`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Xuất Excel</span>
              </button>
              {monthlyGroups.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleAllMonths(isAnyMonthExpanded)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isAnyMonthExpanded ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
                </button>
              )}
            </div>
          </div>

          {/* Month-by-Month Collapsible Ledgers */}
          {monthlyGroups.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200/80 py-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-600">
                Chưa có giao dịch thu chi nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setHistoryMonthFilter('all');
                  setHistoryFilter('all');
                  setHistorySearch('');
                }}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Xóa bộ lọc để xem tất cả các tháng
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {monthlyGroups.map((group) => {
                const isCollapsed = Boolean(collapsedMonths[group.month]);
                const isCurrent = group.month === currentMonth;
                const totalVolume = group.opIncome + group.opExpense;
                const incomePercent =
                  totalVolume > 0 ? Math.round((group.opIncome / totalVolume) * 100) : 0;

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
                      className="w-full px-4 sm:px-5 py-3.5 bg-slate-50/90 hover:bg-slate-100/70 border-b border-slate-200/80 text-left transition-colors cursor-pointer space-y-2.5"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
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
                              {isCurrent && (
                                <span className="text-[11px] font-semibold text-blue-700">
                                  · Tháng hiện tại
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                              <span>{group.items.length} giao dịch</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-700">{group.opIncomeCount} thu</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-700">{group.opExpenseCount} chi</span>
                              {group.depositCount > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-violet-700">{group.depositCount} quỹ cọc</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono tabular-nums pl-6 md:pl-0">
                          <div>
                            <span className="text-slate-500 font-sans">Thu VH: </span>
                            <strong className="text-emerald-700">
                              +{group.opIncome.toLocaleString('vi-VN')}đ
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500 font-sans">Chi VH: </span>
                            <strong className="text-rose-600">
                              -{group.opExpense.toLocaleString('vi-VN')}đ
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500 font-sans">Lợi nhuận: </span>
                            <strong
                              className={
                                group.netBalance >= 0 ? 'text-blue-700' : 'text-rose-700'
                              }
                            >
                              {group.netBalance >= 0 ? '+' : ''}
                              {group.netBalance.toLocaleString('vi-VN')}đ
                            </strong>
                          </div>
                        </div>
                      </div>

                      {totalVolume > 0 && (
                        <div className="pl-6">
                          <div className="h-1.5 w-full bg-rose-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full transition-all"
                              style={{ width: `${incomePercent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-white border-b border-slate-100 text-slate-500 font-semibold text-xs">
                            <tr>
                              <th className="py-2.5 px-4">Ngày ghi</th>
                              <th className="py-2.5 px-4">Phân loại</th>
                              <th className="py-2.5 px-4">Hạng mục</th>
                              <th className="py-2.5 px-4">Nội dung diễn giải</th>
                              <th className="py-2.5 px-4 text-right">Số tiền (VNĐ)</th>
                              <th className="py-2.5 px-4 text-right w-24">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {group.items.map(renderTransactionRow)}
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-base">
                {editingItem ? 'Chỉnh sửa phiếu thu / chi' : 'Tạo phiếu thu / chi'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingItem(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      type: 'income',
                      category:
                        !editingItem && prev.category === 'Bảo trì sửa chữa'
                          ? 'Tiền phòng'
                          : prev.category
                    }))
                  }
                  className={`py-2 text-xs font-bold rounded-lg border text-center transition-colors cursor-pointer ${
                    form.type === 'income'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Phiếu thu (+)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      type: 'expense',
                      category:
                        !editingItem && prev.category === 'Tiền phòng'
                          ? 'Bảo trì sửa chữa'
                          : prev.category
                    }))
                  }
                  className={`py-2 text-xs font-bold rounded-lg border text-center transition-colors cursor-pointer ${
                    form.type === 'expense'
                      ? 'border-rose-600 bg-rose-50 text-rose-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Phiếu chi (-)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hạng mục</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => {
                    setForm({ ...form, category: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ví dụ: Tiền rác, Sửa bóng đèn, Internet..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Số tiền (VNĐ)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.amountText}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d]/g, '');
                      setForm({ ...form, amountText: cleaned });
                      if (formError) setFormError(null);
                    }}
                    placeholder="Ví dụ: 250000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums font-semibold focus:outline-hidden focus:border-blue-500"
                  />
                  <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                    {parsedFormAmount > 0
                      ? `= ${parsedFormAmount.toLocaleString('vi-VN')} VNĐ`
                      : 'Nhập số tiền nguyên dương'}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ngày giao dịch
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => {
                      setForm({ ...form, date: e.target.value });
                      if (formError) setFormError(null);
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2">
                Phiếu sẽ tự động phân bổ vào sổ{' '}
                <strong className="text-slate-700 font-mono tabular-nums">
                  Tháng {getMonthYearFromDate(form.date)}
                </strong>
                .
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nội dung chi tiết
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => {
                    setForm({ ...form, description: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ghi chú chi tiết lý do thu/chi..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-blue-500"
                />
                {formError && <p className="mt-1.5 text-xs font-medium text-rose-600">{formError}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingItem(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer"
                >
                  {editingItem ? 'Lưu thay đổi' : 'Lưu giao dịch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Cashflow Confirm Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        title={`Xóa phiếu ${deletingItem?.type === 'income' ? 'thu' : 'chi'}?`}
        message={
          deletingItem
            ? `Bạn chắc chắn muốn xóa giao dịch "${deletingItem.category}" (${deletingItem.amount.toLocaleString('vi-VN')}đ — ngày ${formatDateVN(deletingItem.date)})?${
                deletingItem.refInvoiceId
                  ? ' Lưu ý: Giao dịch này được đồng bộ từ hóa đơn tiền phòng; xóa bản ghi thu chi này không làm thay đổi trạng thái thanh toán của hóa đơn gốc.'
                  : ''
              }`
            : ''
        }
        confirmLabel="Xác nhận xóa"
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

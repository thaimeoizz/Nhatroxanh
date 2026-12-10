import React, { useMemo, useState } from 'react';
import {
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  BadgeDollarSign,
  Trash2,
  Edit3,
  X,
  Check,
  History
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { MaintenancePriority, MaintenanceStatus, MaintenanceTicket } from '../types';
import { formatDateVN, getCurrentMonthYear, getTodayIso } from '../utils/contractUtils';
import {
  isMaintenanceTicketArchived,
  needsMaintenanceFinanceSync,
  needsMaintenanceInvoiceSync
} from '../utils/maintenanceUtils';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

const PRIORITY_META: Record<MaintenancePriority, { label: string; color: string }> = {
  high: { label: 'Cao', color: 'text-rose-700 bg-rose-50 border-rose-200' },
  medium: { label: 'Trung bình', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  low: { label: 'Thấp', color: 'text-slate-600 bg-slate-100 border-slate-200' }
};

const STATUS_META: Record<MaintenanceStatus, { label: string; color: string }> = {
  open: { label: 'Mới ghi nhận', color: 'text-rose-700 bg-rose-50 border-rose-200' },
  in_progress: { label: 'Đang xử lý', color: 'text-blue-700 bg-blue-50 border-blue-200' },
  completed: { label: 'Hoàn tất', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
};

export const MaintenanceView: React.FC = () => {
  const {
    rooms,
    maintenance,
    searchQuery,
    addMaintenanceTicket,
    updateMaintenanceTicket,
    deleteMaintenanceTicket,
    syncTicketToFinance,
    syncTicketToInvoice
  } = useRental();

  const [statusFilter, setStatusFilter] = useState<
    'pending' | 'open' | 'in_progress' | 'history' | 'all'
  >('pending');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<MaintenanceTicket | null>(null);
  const [deletingTicket, setDeletingTicket] = useState<MaintenanceTicket | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Form state
  const [roomId, setRoomId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>('medium');
  const [status, setStatus] = useState<MaintenanceStatus>('open');
  const [cost, setCost] = useState<string>('0');
  const [payer, setPayer] = useState<'landlord' | 'tenant'>('landlord');
  const [reportedDate, setReportedDate] = useState(getTodayIso());

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const openCreateModal = () => {
    setEditingTicket(null);
    const defaultRoom = rooms[0];
    setRoomId(defaultRoom?.id || '');
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('open');
    setCost('0');
    setPayer('landlord');
    setReportedDate(getTodayIso());
    setIsModalOpen(true);
  };

  const openEditModal = (ticket: MaintenanceTicket) => {
    setEditingTicket(ticket);
    setRoomId(ticket.roomId);
    setTitle(ticket.title);
    setDescription(ticket.description || '');
    setPriority(ticket.priority);
    setStatus(ticket.status);
    setCost(String(ticket.cost));
    setPayer(ticket.payer);
    setReportedDate(ticket.reportedDate);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      showNotice('error', 'Vui lòng nhập tiêu đề sự cố hoặc hạng mục bảo trì.');
      return;
    }

    const matchedRoom = rooms.find((r) => r.id === roomId);
    const safeRoomCode = matchedRoom?.code || 'CHUNG';
    const safeRoomName = matchedRoom?.name || 'Khu vực chung';
    const safeCost = Math.max(0, Math.round(Number(cost) || 0));

    if (editingTicket) {
      updateMaintenanceTicket({
        ...editingTicket,
        roomId: matchedRoom?.id || editingTicket.roomId || 'common',
        roomCode: safeRoomCode,
        roomName: safeRoomName,
        title: cleanTitle,
        description: description.trim() || undefined,
        priority,
        status,
        cost: safeCost,
        payer,
        reportedDate,
        completedDate:
          status === 'completed'
            ? editingTicket.completedDate || getTodayIso()
            : undefined
      });
      showNotice('success', `Đã cập nhật phiếu bảo trì "${cleanTitle}".`);
    } else {
      addMaintenanceTicket({
        roomId: matchedRoom?.id || 'common',
        roomCode: safeRoomCode,
        roomName: safeRoomName,
        title: cleanTitle,
        description: description.trim() || undefined,
        priority,
        status,
        cost: safeCost,
        payer,
        reportedDate,
        completedDate: status === 'completed' ? getTodayIso() : undefined,
        syncedToFinance: false
      });
      showNotice('success', `Đã tạo phiếu bảo trì mới cho ${safeRoomName}.`);
    }
    setIsModalOpen(false);
  };

  const handleQuickStatus = (ticket: MaintenanceTicket, nextStatus: MaintenanceStatus) => {
    const nextTicket: MaintenanceTicket = {
      ...ticket,
      status: nextStatus,
      completedDate: nextStatus === 'completed' ? getTodayIso() : undefined
    };
    updateMaintenanceTicket(nextTicket);
    if (nextStatus === 'completed') {
      if (isMaintenanceTicketArchived(nextTicket)) {
        showNotice(
          'success',
          `Đã hoàn tất "${ticket.title}" và chuyển vào mục Lịch sử hoàn tất.`
        );
      } else {
        const pendingAction = needsMaintenanceFinanceSync(nextTicket)
          ? 'Ghi Sổ Chi'
          : 'Cộng vào Hóa đơn';
        showNotice(
          'success',
          `Đã đánh dấu xong "${ticket.title}". Hãy bấm "${pendingAction}" để hoàn tất hạch toán.`
        );
      }
      return;
    }
    showNotice('success', `Đã chuyển "${ticket.title}" sang ${STATUS_META[nextStatus].label}.`);
  };

  const handleSyncFinance = (ticket: MaintenanceTicket) => {
    const res = syncTicketToFinance(ticket.id);
    if (res.success && ticket.status === 'completed') {
      showNotice(
        'success',
        `${res.message} Phiếu đã được chuyển vào mục Lịch sử hoàn tất.`
      );
      return;
    }
    showNotice(res.success ? 'success' : 'error', res.message);
  };

  const handleSyncInvoice = (ticket: MaintenanceTicket) => {
    const res = syncTicketToInvoice(ticket.id, getCurrentMonthYear());
    if (res.success && ticket.status === 'completed') {
      showNotice(
        'success',
        `${res.message} Phiếu đã được chuyển vào mục Lịch sử hoàn tất.`
      );
      return;
    }
    showNotice(res.success ? 'success' : 'error', res.message);
  };

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return maintenance.filter((t) => {
      if (statusFilter === 'pending' && isMaintenanceTicketArchived(t)) return false;
      if (statusFilter === 'history' && !isMaintenanceTicketArchived(t)) return false;
      if (
        (statusFilter === 'open' || statusFilter === 'in_progress') &&
        t.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.roomCode.toLowerCase().includes(q) ||
        t.roomName.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
      );
    });
  }, [maintenance, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    let pending = 0;
    let open = 0;
    let inProgress = 0;
    let completed = 0;
    let history = 0;
    let totalCost = 0;
    for (const t of maintenance) {
      if (t.status === 'open') open += 1;
      else if (t.status === 'in_progress') inProgress += 1;
      else completed += 1;
      if (isMaintenanceTicketArchived(t)) history += 1;
      else pending += 1;
      totalCost += t.cost || 0;
    }
    return { pending, open, inProgress, completed, history, totalCost };
  }, [maintenance]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bảo trì & Sự cố</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ghi nhận hư hỏng theo phòng, phân bổ chi phí chủ trọ / khách thuê và đồng bộ Sổ Chi hoặc Hóa đơn.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ghi nhận sự cố</span>
        </button>
      </div>

      {/* Feedback Notice */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Mới ghi nhận</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {counts.open}
          </p>
          <p className="text-xs text-slate-400 mt-1">Sự cố chờ xử lý</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Đang sửa chữa</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {counts.inProgress}
          </p>
          <p className="text-xs text-slate-400 mt-1">Đang điều thợ / xử lý</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Đã hoàn tất</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {counts.completed}
          </p>
          <p className="text-xs text-slate-400 mt-1">Hạng mục đã xong</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tổng chi phí bảo trì</span>
            <Wrench className="w-4 h-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {counts.totalCost.toLocaleString('vi-VN')}đ
          </p>
          <p className="text-xs text-slate-400 mt-1">Tất cả phiếu ghi nhận</p>
        </div>
      </div>

      {/* Segmented Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
          {[
            { id: 'pending', label: `Cần xử lý (${counts.pending})` },
            { id: 'open', label: `Mới (${counts.open})` },
            { id: 'in_progress', label: `Đang xử lý (${counts.inProgress})` },
            { id: 'history', label: `Lịch sử hoàn tất (${counts.history})` },
            { id: 'all', label: `Tất cả (${maintenance.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setStatusFilter(
                  tab.id as 'pending' | 'open' | 'in_progress' | 'history' | 'all'
                )
              }
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {filteredTickets.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              {statusFilter === 'pending' && counts.history > 0 ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              ) : (
                <Wrench className="w-6 h-6" />
              )}
            </div>
            <p className="text-sm font-semibold text-slate-700">
              {statusFilter === 'pending' && counts.history > 0 && !searchQuery.trim()
                ? 'Hiện không còn sự cố nào cần xử lý'
                : 'Chưa có phiếu bảo trì hoặc sự cố nào phù hợp'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {statusFilter === 'pending' && counts.history > 0 && !searchQuery.trim()
                ? `Mọi sự cố đã sửa xong và hạch toán Sổ Chi đều được tự động cất gọn vào Lịch sử hoàn tất (${counts.history} mục).`
                : 'Ghi nhận ngay khi khách báo hỏng điều hòa, vòi nước, bóng đèn hoặc sửa chữa khu vực chung để theo dõi tiến độ và hạch toán chi phí chính xác.'}
            </p>
            {statusFilter === 'pending' && counts.history > 0 && !searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setStatusFilter('history')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-slate-500" />
                <span>Xem Lịch sử hoàn tất ({counts.history})</span>
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTickets.map((ticket) => {
              const pMeta = PRIORITY_META[ticket.priority];
              const sMeta = STATUS_META[ticket.status];
              return (
                <div
                  key={ticket.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/60 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-900">{ticket.roomName}</span>
                      <span className="text-slate-300">·</span>
                      <span className={`font-semibold px-2 py-0.5 rounded-md border ${sMeta.color}`}>
                        {sMeta.label}
                      </span>
                      <span className={`font-medium px-2 py-0.5 rounded-md border ${pMeta.color}`}>
                        Ưu tiên {pMeta.label}
                      </span>
                      <span className="text-slate-400 font-mono">
                        Báo ngày {formatDateVN(ticket.reportedDate)}
                      </span>
                      {ticket.completedDate && (
                        <span className="text-emerald-700 font-mono">
                          · Xong {formatDateVN(ticket.completedDate)}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {ticket.title}
                    </h3>

                    {ticket.description && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {ticket.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
                      <span>
                        Chi phí:{' '}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {ticket.cost.toLocaleString('vi-VN')}đ
                        </strong>
                      </span>
                      <span>
                        Bên chịu chi phí:{' '}
                        <strong className="text-slate-800">
                          {ticket.payer === 'landlord' ? 'Chủ trọ chịu' : 'Khách thuê đền bù'}
                        </strong>
                      </span>
                      {ticket.syncedToFinance && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          Đã ghi Sổ Chi
                        </span>
                      )}
                      {ticket.status === 'completed' && needsMaintenanceFinanceSync(ticket) && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          · Chờ ghi Sổ Chi
                        </span>
                      )}
                      {ticket.syncedToInvoiceId && (
                        <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          Đã cộng phụ thu vào Hóa đơn
                        </span>
                      )}
                      {ticket.status === 'completed' && needsMaintenanceInvoiceSync(ticket) && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          · Chờ cộng Hóa đơn
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {ticket.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(ticket, 'in_progress')}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Bắt đầu xử lý
                      </button>
                    )}
                    {ticket.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(ticket, 'completed')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Đánh dấu xong
                      </button>
                    )}

                    {ticket.cost > 0 && ticket.payer === 'landlord' && !ticket.syncedToFinance && (
                      <button
                        type="button"
                        onClick={() => handleSyncFinance(ticket)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <BadgeDollarSign className="w-3.5 h-3.5 text-rose-600" />
                        <span>Ghi Sổ Chi</span>
                      </button>
                    )}

                    {ticket.cost > 0 &&
                      ticket.payer === 'tenant' &&
                      !ticket.syncedToInvoiceId &&
                      ticket.roomId !== 'common' && (
                        <button
                          type="button"
                          onClick={() => handleSyncInvoice(ticket)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Cộng vào Hóa đơn T{getCurrentMonthYear()}</span>
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => openEditModal(ticket)}
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Chỉnh sửa"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTicket(ticket)}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Xóa phiếu"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingTicket ? 'Cập nhật phiếu bảo trì' : 'Ghi nhận sự cố & bảo trì mới'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phòng / Khu vực
                  </label>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:border-blue-500"
                  >
                    <option value="common">Khu vực chung tòa nhà</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Ngày ghi nhận
                  </label>
                  <input
                    type="date"
                    value={reportedDate}
                    onChange={(e) => setReportedDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 font-mono focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tiêu đề sự cố / hạng mục *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Điều hòa không lạnh, thay vòi sen, kẹt khóa cửa..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mô tả chi tiết & phương án xử lý
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ghi chú tình trạng, tên thợ sửa chữa hoặc linh kiện cần thay..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mức độ ưu tiên
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:border-blue-500"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao (Khẩn)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Trạng thái
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MaintenanceStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:border-blue-500"
                  >
                    <option value="open">Mới ghi nhận</option>
                    <option value="in_progress">Đang xử lý</option>
                    <option value="completed">Hoàn tất</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Chi phí (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Bên chịu chi phí
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPayer('landlord')}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                      payer === 'landlord'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Chủ trọ chịu (Ghi Sổ Chi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayer('tenant')}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                      payer === 'tenant'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Khách thuê đền bù (Cộng Hóa đơn)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingTicket ? 'Lưu thay đổi' : 'Tạo phiếu bảo trì'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingTicket)}
        title="Xóa phiếu bảo trì?"
        message={
          deletingTicket
            ? `Bạn có chắc muốn xóa phiếu "${deletingTicket.title}" (${deletingTicket.roomName}) không?`
            : ''
        }
        onClose={() => setDeletingTicket(null)}
        onConfirm={() => {
          if (deletingTicket) {
            deleteMaintenanceTicket(deletingTicket.id);
            setDeletingTicket(null);
            showNotice('success', 'Đã xóa phiếu bảo trì.');
          }
        }}
      />
    </div>
  );
};

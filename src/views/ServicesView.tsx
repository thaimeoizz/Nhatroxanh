import React, { useMemo, useState } from 'react';
import {
  Zap,
  Droplets,
  Trash,
  Wifi,
  Bike,
  Edit2,
  Check,
  History,
  Info,
  ArrowRight,
  Home
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { PriceChangeLog, ServiceItem, TrashBillingMode, WaterBillingMode } from '../types';

type HistoryFilter = 'all' | 'service' | 'room';

const SOURCE_LABELS: Record<PriceChangeLog['source'], string> = {
  services: 'Bảng dịch vụ',
  settings: 'Cài đặt biểu phí',
  rooms: 'Quản lý phòng'
};

export const ServicesView: React.FC = () => {
  const { services, priceHistory, settings, updateServicePrice, updateSettings } = useRental();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  const waterMode: WaterBillingMode = settings.waterBillingMode || 'meter';
  const trashMode: TrashBillingMode = settings.trashBillingMode || 'per_room';

  const handleWaterModeChange = (mode: WaterBillingMode) => {
    updateSettings({ ...settings, waterBillingMode: mode });
    const label =
      mode === 'meter'
        ? 'Theo công tơ (m³)'
        : mode === 'per_person'
        ? 'Khoán theo đầu người'
        : 'Khoán trọn gói theo phòng';
    setSavedMessage(`Đã chuyển cách tính tiền nước sang: ${label}.`);
    setTimeout(() => setSavedMessage(null), 4000);
  };

  const handleTrashModeChange = (mode: TrashBillingMode) => {
    updateSettings({ ...settings, trashBillingMode: mode });
    const label = mode === 'per_person' ? 'Theo đầu người' : 'Theo phòng';
    setSavedMessage(`Đã chuyển cách tính phí rác sang: ${label}.`);
    setTimeout(() => setSavedMessage(null), 4000);
  };

  const handleEdit = (s: ServiceItem) => {
    setEditingId(s.id);
    setTempPrice(s.price);
  };

  const handleSave = (s: ServiceItem) => {
    const safeNew = Math.max(0, Number(tempPrice) || 0);
    updateServicePrice(s.id, safeNew);
    setEditingId(null);
    if (safeNew !== s.price) {
      setSavedMessage(
        `Đã cập nhật "${s.name}" từ ${s.price.toLocaleString('vi-VN')}đ sang ${safeNew.toLocaleString('vi-VN')}đ/${s.unit} (chỉ áp dụng từ thời điểm hiện tại trở về sau).`
      );
      setTimeout(() => setSavedMessage(null), 4500);
    }
  };

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return priceHistory;
    return priceHistory.filter((log) => log.targetType === historyFilter);
  }, [priceHistory, historyFilter]);

  const serviceLogCount = useMemo(
    () => priceHistory.filter((l) => l.targetType === 'service').length,
    [priceHistory]
  );
  const roomLogCount = useMemo(
    () => priceHistory.filter((l) => l.targetType === 'room').length,
    [priceHistory]
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Bảng giá dịch vụ & Tiện ích
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Cài đặt đơn giá điện, nước (linh hoạt công tơ / đầu người / theo phòng), internet, rác và phí giữ xe
        </p>
      </div>

      {/* Forward-only pricing policy note */}
      <div className="bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs px-4 py-3 rounded-xl flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <span>
          <strong>Quy tắc áp dụng giá theo thời điểm:</strong> Mọi điều chỉnh đơn giá dịch vụ hoặc giá phòng chỉ tính cho các hóa đơn lập hoặc chốt sổ kể từ thời điểm thay đổi trở về sau. Hóa đơn đã chốt / đã thu trước đó giữ nguyên đơn giá cũ.
        </span>
      </div>

      {savedMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Grid of services */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((item) => {
          const isEditing = editingId === item.id;
          const isWater = item.id === 's2' || item.name.includes('Nước');
          const isTrash = item.id === 's3' || item.name.includes('Rác');
          return (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200/80 p-5 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center">
                    {item.name.includes('Điện') ? (
                      <Zap className="w-5 h-5 text-amber-500" />
                    ) : isWater ? (
                      <Droplets className="w-5 h-5 text-blue-500" />
                    ) : isTrash ? (
                      <Trash className="w-5 h-5 text-emerald-500" />
                    ) : item.name.includes('Wifi') ? (
                      <Wifi className="w-5 h-5 text-indigo-500" />
                    ) : (
                      <Bike className="w-5 h-5 text-purple-500" />
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Đơn vị: <strong className="text-slate-700">{item.unit}</strong>
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900 mb-1">{item.name}</h3>

                {isEditing ? (
                  <div className="mt-3">
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      Đơn giá mới (VNĐ / {item.unit})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="500"
                      value={tempPrice}
                      onChange={(e) => setTempPrice(Number(e.target.value))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave(item);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="w-full px-3 py-1.5 border border-blue-400 rounded-lg text-sm font-mono tabular-nums font-bold focus:outline-hidden"
                      autoFocus
                    />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono tabular-nums">
                      {item.price.toLocaleString('vi-VN')}
                      <span className="text-xs font-sans font-normal text-slate-500">
                        {' '}
                        đ / {item.unit}
                      </span>
                    </div>

                    {isWater && (
                      <div className="mt-3 space-y-1.5">
                        <span className="block text-[11px] font-semibold text-slate-500">
                          Cách tính tiền nước:
                        </span>
                        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
                          {[
                            { id: 'meter', label: 'Công tơ' },
                            { id: 'per_person', label: 'Đầu người' },
                            { id: 'per_room', label: 'Theo phòng' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleWaterModeChange(opt.id as WaterBillingMode)}
                              className={`py-1 px-1.5 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                waterMode === opt.id
                                  ? 'bg-white text-blue-700 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {isTrash && (
                      <div className="mt-3 space-y-1.5">
                        <span className="block text-[11px] font-semibold text-slate-500">
                          Cách tính phí vệ sinh & rác:
                        </span>
                        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
                          {[
                            { id: 'per_room', label: 'Theo phòng' },
                            { id: 'per_person', label: 'Theo đầu người' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleTrashModeChange(opt.id as TrashBillingMode)}
                              className={`py-1 px-2 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                trashMode === opt.id
                                  ? 'bg-white text-emerald-700 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.name.includes('Wifi') && (
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Tự động tính cho phòng có đánh dấu tiện nghi Wifi.
                      </p>
                    )}
                    {item.name.includes('xe') && (
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Áp dụng cho Xe máy & Xe điện · Miễn phí Xe đạp · Không nhận ô tô.
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-end">
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(item)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Lưu giá mới
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Điều chỉnh đơn giá</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Price Change History Section */}
      <section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Lịch sử điều chỉnh giá
              </h3>
              <p className="text-xs text-slate-500">
                Ghi nhận tự động ngày giờ áp dụng mỗi khi thay đổi giá dịch vụ hoặc giá thuê phòng để tiện đối chiếu
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start sm:self-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${priceHistory.length})` },
                { id: 'service', label: `Dịch vụ (${serviceLogCount})` },
                { id: 'room', label: `Giá phòng (${roomLogCount})` }
              ] as Array<{ id: HistoryFilter; label: string }>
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

        {filteredHistory.length === 0 ? (
          <div className="py-10 px-6 text-center text-xs text-slate-500">
            {priceHistory.length === 0
              ? 'Chưa có lần điều chỉnh giá nào được ghi nhận. Khi bạn thay đổi giá điện, nước, wifi, gửi xe hoặc giá phòng, mốc thời gian áp dụng sẽ tự động lưu tại đây.'
              : 'Không có bản ghi thay đổi giá nào thuộc nhóm đang chọn.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
                <tr>
                  <th className="py-3 px-4 whitespace-nowrap">Thời điểm áp dụng</th>
                  <th className="py-3 px-4">Hạng mục điều chỉnh</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Giá cũ → Giá mới</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Chênh lệch</th>
                  <th className="py-3 px-4 whitespace-nowrap">Nguồn cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((log) => {
                  const diff = log.newPrice - log.oldPrice;
                  const isIncrease = diff > 0;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {log.effectiveAt}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {log.targetType === 'room' ? (
                            <Home className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          ) : (
                            <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          )}
                          <div>
                            <div className="font-semibold text-slate-800">{log.targetName}</div>
                            <div className="text-[11px] text-slate-500">
                              {log.targetType === 'room' ? 'Giá thuê phòng' : 'Đơn giá dịch vụ'} · ĐVT: {log.unit}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="text-slate-400 line-through">
                          {log.oldPrice.toLocaleString('vi-VN')}đ
                        </span>
                        <ArrowRight className="w-3 h-3 inline mx-1.5 text-slate-400" />
                        <strong className="text-slate-900">
                          {log.newPrice.toLocaleString('vi-VN')}đ
                        </strong>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-semibold font-mono tabular-nums whitespace-nowrap ${
                          isIncrease ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {isIncrease ? '+' : ''}
                        {diff.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {SOURCE_LABELS[log.source]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

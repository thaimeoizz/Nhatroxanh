import React, { useState, useMemo, useDeferredValue } from 'react';
import {
  Bed,
  Users,
  FileText,
  Plus,
  Search,
  Layers,
  LayoutGrid,
  List,
  Edit3,
  Trash2,
  UserCheck,
  KeyRound,
  BarChart2,
  PieChart,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus,
  CalendarClock,
  Car
} from 'lucide-react';
import { useRental } from '../context/RentalContext';
import { Room, RoomStatus, Invoice } from '../types';
import {
  findActiveContractForRoom,
  getContractRemainingInfo,
  getEffectiveInvoiceStatus,
  getInvoiceRemainingAmount
} from '../utils/contractUtils';
import {
  getActiveTenantsForRoom,
  getRoomVehicleSummary
} from '../utils/vehicleUtils';
import heroBg from '../assets/images/modern_apartment_hero_1790182902358.jpg';

interface DashboardViewProps {
  onAddRoom: () => void;
  onEditRoom: (room: Room) => void;
  onRentRoom: (room: Room) => void;
  onDeleteRoom: (room: Room) => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = React.memo(({
  onAddRoom,
  onEditRoom,
  onRentRoom,
  onDeleteRoom,
  onViewInvoice
}) => {
  const {
    rooms,
    tenants,
    invoices,
    contracts,
    maintenance,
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
    depositMetrics,
    searchQuery,
    setActiveTab
  } = useRental();

  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<RoomStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [localSearch, setLocalSearch] = useState('');

  // Dynamic floors list (always includes 1, 2, 3 plus any higher floor added)
  const floors = useMemo(() => {
    const floorSet = new Set<number>([1, 2, 3]);
    rooms.forEach((r) => {
      if (r.floor > 0) floorSet.add(r.floor);
    });
    return Array.from(floorSet).sort((a, b) => a - b);
  }, [rooms]);

  const maintenanceRoomsCount = useMemo(
    () => rooms.filter((r) => r.status === 'maintenance').length,
    [rooms]
  );

  const openMaintenanceCount = useMemo(
    () => maintenance.filter((t) => t.status !== 'completed').length,
    [maintenance]
  );

  // Tiền lập chỉ mục hợp đồng, người thuê và xe cộ theo phòng (tránh quét O(N×M) trong vòng lặp render)
  const roomMetaById = useMemo(() => {
    const now = new Date();
    const map = new Map<
      string,
      {
        contractInfo: ReturnType<typeof getContractRemainingInfo> | null;
        roomTenants: ReturnType<typeof getActiveTenantsForRoom>;
        vehicleSummary: ReturnType<typeof getRoomVehicleSummary> | null;
        occupantCount: number;
        roommateCount: number;
      }
    >();

    for (const room of rooms) {
      const isRented = room.status === 'rented';
      const activeContract = isRented ? findActiveContractForRoom(contracts, room) : undefined;
      const contractInfo = activeContract ? getContractRemainingInfo(activeContract, now) : null;
      const roomTenants = isRented ? getActiveTenantsForRoom(tenants, room) : [];
      const vehicleSummary = isRented ? getRoomVehicleSummary(roomTenants) : null;
      const occupantCount = roomTenants.length || (room.tenantName ? 1 : 0);
      const roommateCount = Math.max(0, occupantCount - 1);

      map.set(room.id, {
        contractInfo,
        roomTenants,
        vehicleSummary,
        occupantCount,
        roommateCount
      });
    }
    return map;
  }, [rooms, contracts, tenants]);

  // Combined search (global header search + local room search) with deferred rendering
  const rawEffectiveSearch = (localSearch || searchQuery).trim().toLowerCase();
  const effectiveSearch = useDeferredValue(rawEffectiveSearch);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchFloor = selectedFloor === 'all' || r.floor === selectedFloor;
      const matchStatus = selectedStatus === 'all' || r.status === selectedStatus;
      if (!matchFloor || !matchStatus) return false;
      if (!effectiveSearch) return true;

      const roomTenants = roomMetaById.get(r.id)?.roomTenants ?? [];
      return (
        r.code.toLowerCase().includes(effectiveSearch) ||
        r.name.toLowerCase().includes(effectiveSearch) ||
        (r.tenantName && r.tenantName.toLowerCase().includes(effectiveSearch)) ||
        roomTenants.some(
          (t) =>
            t.name.toLowerCase().includes(effectiveSearch) ||
            (t.phone && t.phone.toLowerCase().includes(effectiveSearch)) ||
            (t.plateNumber && t.plateNumber.toLowerCase().includes(effectiveSearch))
        )
      );
    });
  }, [rooms, roomMetaById, selectedFloor, selectedStatus, effectiveSearch]);

  // 4 upcoming unpaid/overdue invoices
  const upcomingInvoices = useMemo(() => {
    return invoices.filter((i) => i.status !== 'paid').slice(0, 4);
  }, [invoices]);

  // SVG Donut calculation
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const greenStroke = (occupancyRate / 100) * circumference;

  const hasActiveFilters =
    selectedFloor !== 'all' || selectedStatus !== 'all' || localSearch.trim().length > 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* 1. Compact Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden min-h-[148px] sm:min-h-[168px] shadow-sm flex items-center justify-between p-6 sm:p-8">
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/72 to-slate-900/42" />

        <div className="relative z-10 text-white max-w-lg">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Trang chủ & Quản lý phòng trọ
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
            Thêm phòng, cho thuê phòng trống để lập hợp đồng mới và đồng bộ tự động toàn hệ thống
          </p>
        </div>

        <div className="relative z-10 hidden md:block max-w-xs">
          <div className="bg-slate-900/75 border border-white/15 rounded-xl px-5 py-3.5 shadow-lg text-white">
            <p className="text-xs sm:text-sm italic font-light leading-relaxed text-slate-100 text-center">
              “Một nơi ở tốt
              <br />
              là khởi đầu cho những điều tốt đẹp hơn”
            </p>
          </div>
        </div>
      </div>

      {/* 2. Four Interactive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Tổng số phòng */}
        <button
          type="button"
          onClick={() => {
            setSelectedStatus('all');
            setSelectedFloor('all');
          }}
          className={`text-left bg-[#e8f1fd] rounded-2xl p-5 border shadow-xs flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200 cursor-pointer ${
            selectedStatus === 'all' ? 'border-blue-300 ring-1 ring-blue-200' : 'border-blue-100/60'
          }`}
        >
          <div className="w-13 h-13 rounded-2xl bg-blue-500/20 text-[#2563eb] flex items-center justify-center shrink-0">
            <Bed className="w-6 h-6 text-[#2563eb]" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-800 tracking-tight leading-none font-mono tabular-nums">
              {totalRooms}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1">Tổng số phòng</div>
          </div>
        </button>

        {/* Card 2: Đang thuê */}
        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'rented' ? 'all' : 'rented')}
          className={`text-left bg-[#e7f7ed] rounded-2xl p-5 border shadow-xs flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200 cursor-pointer ${
            selectedStatus === 'rented'
              ? 'border-emerald-400 ring-1 ring-emerald-200'
              : 'border-emerald-100/60'
          }`}
        >
          <div className="w-13 h-13 rounded-2xl bg-emerald-500/20 text-[#16a34a] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 text-[#16a34a]" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-800 tracking-tight leading-none font-mono tabular-nums">
              {rentedRoomsCount}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1">Đang thuê ({occupancyRate}%)</div>
          </div>
        </button>

        {/* Card 3: Phòng trống */}
        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'available' ? 'all' : 'available')}
          className={`text-left bg-[#fef6e7] rounded-2xl p-5 border shadow-xs flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200 cursor-pointer ${
            selectedStatus === 'available'
              ? 'border-amber-400 ring-1 ring-amber-200'
              : 'border-amber-100/60'
          }`}
        >
          <div className="w-13 h-13 rounded-2xl bg-amber-500/20 text-[#d97706] flex items-center justify-center shrink-0">
            <KeyRound className="w-6 h-6 text-[#d97706]" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-800 tracking-tight leading-none font-mono tabular-nums">
              {availableRoomsCount}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1">Phòng trống sẵn sàng</div>
          </div>
        </button>

        {/* Card 4: Hóa đơn chưa thanh toán */}
        <button
          type="button"
          onClick={() => setActiveTab('invoices')}
          className="text-left bg-[#feecee] rounded-2xl p-5 border border-rose-100/60 shadow-xs flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200 cursor-pointer"
        >
          <div className="w-13 h-13 rounded-2xl bg-rose-500/20 text-[#e11d48] flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-[#e11d48]" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-800 tracking-tight leading-none font-mono tabular-nums">
              {unpaidInvoicesCount}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1">
              Hóa đơn chưa xong
              {overdueInvoicesCount > 0 && (
                <span className="text-rose-700 font-semibold"> ({overdueInvoicesCount} quá hạn)</span>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* 3. Integrated Room Management Workspace (Single Source of Truth) */}
      <section className="space-y-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Bed className="w-5 h-5 text-slate-800" />
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Danh sách & Quản lý phòng trọ
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Bấm <strong className="text-emerald-700">Cho thuê</strong> trên phòng trống để tạo hợp đồng cho khách mới — dữ liệu tự đồng bộ sang Người thuê, Hợp đồng & Hóa đơn
            </p>
          </div>

          <button
            type="button"
            onClick={onAddRoom}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl font-semibold text-xs sm:text-sm shadow-xs transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm phòng mới</span>
          </button>
        </div>

        {/* Filter & View Mode Toolbar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
            {/* Search */}
            <div className="relative min-w-[210px] flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Tìm mã phòng, tên, khách thuê, biển số..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {/* Floor tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setSelectedFloor('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFloor === 'all'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả tầng
              </button>
              {floors.map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setSelectedFloor(fl)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedFloor === fl
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tầng {fl}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as RoomStatus | 'all')}
              className="text-xs sm:text-sm px-3 py-1.5 border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">Tất cả trạng thái ({totalRooms})</option>
              <option value="rented">Đang thuê ({rentedRoomsCount})</option>
              <option value="available">Phòng trống ({availableRoomsCount})</option>
              <option value="maintenance">Bảo trì ({maintenanceRoomsCount})</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFloor('all');
                  setSelectedStatus('all');
                  setLocalSearch('');
                }}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer px-1"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          {/* Right: Count + View Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Hiển thị <strong className="text-slate-800">{filteredRooms.length}</strong> / {totalRooms} phòng
            </span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Dạng lưới"
                aria-label="Xem dạng lưới"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Dạng bảng"
                aria-label="Xem dạng bảng"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Rooms Content: Empty state, Grid View, or Table View */}
        {filteredRooms.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              Không tìm thấy phòng nào khớp với bộ lọc hiện tại
            </p>
            <p className="text-xs text-slate-500">
              Hãy thử đổi bộ lọc tầng/trạng thái hoặc thêm phòng mới vào hệ thống.
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRooms.map((room) => {
              const isRented = room.status === 'rented';
              const isAvailable = room.status === 'available';
              const meta = roomMetaById.get(room.id);
              const contractInfo = meta?.contractInfo ?? null;
              const roomTenants = meta?.roomTenants ?? [];
              const vehicleSummary = meta?.vehicleSummary ?? null;
              const occupantCount = meta?.occupantCount ?? 0;
              const roommateCount = meta?.roommateCount ?? 0;

              return (
                <div
                  key={room.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-bold text-base text-slate-900 tracking-tight">
                        {room.code}
                      </span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-md font-semibold ${
                          isRented
                            ? 'bg-emerald-100 text-emerald-700'
                            : isAvailable
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isRented ? 'Đang thuê' : isAvailable ? 'Phòng trống' : 'Bảo trì'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mb-2">
                      {room.name} • Tầng {room.floor}
                    </p>

                    <div className="text-lg font-bold text-slate-900 mb-3 font-mono tabular-nums">
                      {room.price.toLocaleString('vi-VN')}
                      <span className="text-xs text-slate-500 font-sans font-normal"> đ/tháng</span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1.5 mb-4">
                      <div className="flex items-start gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="truncate">
                            Khách thuê:{' '}
                            <strong className="text-slate-800">
                              {isRented ? room.tenantName || roomTenants[0]?.name || '—' : 'Chưa có khách'}
                            </strong>
                          </span>
                          {roommateCount > 0 && (
                            <span
                              title={roomTenants.map((t) => t.name).join(', ')}
                              className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 whitespace-nowrap"
                            >
                              +{roommateCount} ở cùng
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {isRented
                            ? `${room.area}m² • ${occupantCount}/${room.maxOccupants} người`
                            : `${room.area}m² • tối đa ${room.maxOccupants} người`}
                        </span>
                      </div>

                      {isRented && vehicleSummary && (
                        <div className="flex items-center gap-1.5">
                          <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate" title={vehicleSummary.summaryText}>
                            Xe:{' '}
                            <span
                              className={
                                vehicleSummary.totalVehicles > 0
                                  ? 'font-medium text-slate-800'
                                  : 'text-slate-400'
                              }
                            >
                              {vehicleSummary.summaryText}
                            </span>
                          </span>
                        </div>
                      )}

                      {isRented && (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <CalendarClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            Hợp đồng:
                          </span>
                          {contractInfo ? (
                            <span
                              title={`Hết hạn: ${contractInfo.formattedEndDate}`}
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${contractInfo.badgeClassName}`}
                            >
                              {contractInfo.label}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Chưa có HĐ</span>
                          )}
                        </div>
                      )}

                      {isRented && contractInfo && (
                        <div className="text-[11px] text-slate-400 pl-5">
                          Hết hạn: {contractInfo.formattedEndDate}
                        </div>
                      )}
                    </div>

                    {room.amenities && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {room.amenities.slice(0, 3).map((amenity, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md"
                          >
                            {amenity}
                          </span>
                        ))}
                        {room.amenities.length > 3 && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded-md">
                            +{room.amenities.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    {isAvailable ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onRentRoom(room)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Cho thuê</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditRoom(room)}
                          className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          title="Chỉnh sửa thông tin phòng"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEditRoom(room)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Sửa phòng & HĐ</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteRoom(room)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                      title="Xóa phòng"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
                  <tr>
                    <th className="py-3 px-4">Mã phòng</th>
                    <th className="py-3 px-4">Tên phòng</th>
                    <th className="py-3 px-4">Tầng</th>
                    <th className="py-3 px-4">Giá thuê</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4">Người thuê</th>
                    <th className="py-3 px-4">Hạn hợp đồng</th>
                    <th className="py-3 px-4">Diện tích</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRooms.map((room) => {
                    const isRented = room.status === 'rented';
                    const isAvailable = room.status === 'available';
                    const meta = roomMetaById.get(room.id);
                    const contractInfo = meta?.contractInfo ?? null;
                    const roomTenants = meta?.roomTenants ?? [];
                    const vehicleSummary = meta?.vehicleSummary ?? null;
                    const roommateCount = meta?.roommateCount ?? 0;

                    return (
                      <tr key={room.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">{room.code}</td>
                        <td className="py-3 px-4 text-slate-700">{room.name}</td>
                        <td className="py-3 px-4 text-slate-600">Tầng {room.floor}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800 font-mono tabular-nums">
                          {room.price.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                              isRented
                                ? 'bg-emerald-100 text-emerald-700'
                                : isAvailable
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isRented ? 'Đang thuê' : isAvailable ? 'Trống' : 'Bảo trì'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {isRented && (room.tenantName || roomTenants[0]?.name) ? (
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium text-slate-800">
                                  {room.tenantName || roomTenants[0]?.name}
                                </span>
                                {roommateCount > 0 && (
                                  <span
                                    title={roomTenants.map((t) => t.name).join(', ')}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 whitespace-nowrap"
                                  >
                                    +{roommateCount} ở cùng
                                  </span>
                                )}
                              </div>
                              {vehicleSummary && (
                                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                                  <Car className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="truncate max-w-[160px]" title={vehicleSummary.summaryText}>
                                    {vehicleSummary.summaryText}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {contractInfo ? (
                            <div className="flex flex-col items-start gap-0.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${contractInfo.badgeClassName}`}
                              >
                                <CalendarClock className="w-3 h-3 shrink-0" />
                                {contractInfo.label}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                đến {contractInfo.formattedEndDate}
                              </span>
                            </div>
                          ) : isRented ? (
                            <span className="text-xs text-slate-400 italic">Chưa có HĐ</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{room.area}m²</td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isAvailable && (
                              <button
                                type="button"
                                onClick={() => onRentRoom(room)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <KeyRound className="w-3 h-3" />
                                <span>Cho thuê</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditRoom(room)}
                              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-xs font-medium cursor-pointer"
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRoom(room)}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md text-xs font-medium cursor-pointer"
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 4. Analytics & Upcoming Invoices Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2">
        {/* Widget 1: Doanh thu thực thu tháng này */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-slate-700" />
                <h4 className="text-sm font-bold text-slate-800">Doanh thu vận hành tháng này</h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('finance')}
                className="text-[11px] font-semibold text-violet-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                Quỹ cọc: {depositMetrics.heldDepositTotal.toLocaleString('vi-VN')}đ
              </button>
            </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-2xl font-extrabold text-[#16a34a] tracking-tight font-mono tabular-nums">
                {currentMonthRevenue.toLocaleString('vi-VN')}đ
              </div>
              {revenueGrowthPercent !== null ? (
                <div
                  className={`flex items-center gap-1 text-xs font-medium mt-1 ${
                    revenueGrowthPercent > 0
                      ? 'text-[#16a34a]'
                      : revenueGrowthPercent < 0
                      ? 'text-rose-600'
                      : 'text-slate-500'
                  }`}
                >
                  {revenueGrowthPercent > 0 ? (
                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : revenueGrowthPercent < 0 ? (
                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                  )}
                  <span>
                    {revenueGrowthPercent > 0
                      ? `+${revenueGrowthPercent}%`
                      : `${revenueGrowthPercent}%`}{' '}
                    so với tháng trước
                  </span>
                </div>
              ) : currentMonthRevenue > 0 && previousMonthRevenue === 0 ? (
                <div className="flex items-center gap-1 text-xs text-[#16a34a] font-medium mt-1">
                  <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Phát sinh thu mới tháng này</span>
                </div>
              ) : (
                <div className="text-xs text-slate-400 font-medium mt-1">
                  Chưa phát sinh khoản thu
                </div>
              )}
            </div>

            {(() => {
              const maxRecent = Math.max(...recentMonthlyRevenues.map((p) => p.revenue), 0);
              return (
                <div className="flex items-end gap-1.5 h-14 pl-2">
                  {recentMonthlyRevenues.map((point, idx) => {
                    const isLatest = idx === recentMonthlyRevenues.length - 1;
                    const heightPct =
                      maxRecent > 0 && point.revenue > 0
                        ? Math.max(16, Math.round((point.revenue / maxRecent) * 100))
                        : 12;
                    return (
                      <div
                        key={point.monthKey}
                        style={{ height: `${heightPct}%` }}
                        title={`Tháng ${point.monthKey}: ${point.revenue.toLocaleString('vi-VN')}đ`}
                        className={`w-2.5 sm:w-3 rounded-t-sm transition-all duration-300 ${
                          point.revenue === 0
                            ? 'bg-slate-200'
                            : isLatest
                            ? 'bg-[#2563eb]'
                            : 'bg-blue-400'
                        }`}
                      />
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Widget 2: Tình trạng phòng (Donut Chart) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-slate-700" />
            <h4 className="text-sm font-bold text-slate-800">Tỉ lệ lấp đầy</h4>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 130 130">
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  stroke="#f59e0b"
                  strokeWidth="14"
                  fill="transparent"
                />
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  stroke="#10b981"
                  strokeWidth="14"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - greenStroke}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-base font-extrabold text-slate-800 font-mono tabular-nums">
                  {occupancyRate}%
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                  Đang thuê
                </span>
                <strong className="text-slate-900 font-mono tabular-nums">{rentedRoomsCount} phòng</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                  Phòng trống
                </span>
                <strong className="text-slate-900 font-mono tabular-nums">{availableRoomsCount} phòng</strong>
              </div>
              {maintenanceRoomsCount > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                    Bảo trì
                  </span>
                  <strong className="text-slate-900 font-mono tabular-nums">
                    {maintenanceRoomsCount} phòng
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Widget 3: Hóa đơn cần theo dõi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700" />
              <h4 className="text-sm font-bold text-slate-800">Hóa đơn chưa thu</h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('invoices')}
              className="text-xs font-semibold text-[#2563eb] hover:text-blue-700 hover:underline cursor-pointer"
            >
              Xem tất cả
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingInvoices.length === 0 ? (
              <div className="text-center py-4 space-y-1.5">
                <p className="text-xs text-slate-400">
                  Tất cả hóa đơn đã được thanh toán.
                </p>
                {openMaintenanceCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('maintenance')}
                    className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                  >
                    Có {openMaintenanceCount} sự cố bảo trì đang xử lý →
                  </button>
                )}
              </div>
            ) : (
              upcomingInvoices.map((inv) => {
                const effStatus = inv.isMeterPending
                  ? 'pending'
                  : getEffectiveInvoiceStatus(inv);
                const remaining = getInvoiceRemainingAmount(inv);
                return (
                  <div
                    key={inv.id}
                    onClick={() => onViewInvoice(inv)}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 hover:bg-slate-50 rounded-lg px-2 -mx-2 cursor-pointer transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-semibold text-slate-800 truncate">
                        {inv.invoiceCode} - {inv.roomCode}
                      </div>
                      {effStatus === 'pending' && (
                        <div className="text-[10px] font-medium text-amber-700">
                          Chờ điền điện nước
                        </div>
                      )}
                      {effStatus === 'overdue' && (
                        <div className="text-[10px] font-semibold text-rose-700">
                          Quá hạn thanh toán
                        </div>
                      )}
                      {effStatus === 'partial' && (
                        <div className="text-[10px] font-semibold text-amber-700">
                          Thu 1 phần · Còn nợ
                        </div>
                      )}
                    </div>
                    <div className="text-slate-500 font-mono tabular-nums shrink-0">{inv.dueDate}</div>
                    <div
                      className={`font-bold font-mono tabular-nums shrink-0 ${
                        effStatus === 'pending' ? 'text-amber-700' : 'text-[#e11d48]'
                      }`}
                    >
                      {remaining.toLocaleString('vi-VN')}đ
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
});

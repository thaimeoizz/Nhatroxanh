import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth } from './firebase';
import { RentalProvider, useRental } from './context/RentalContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './views/DashboardView';
import { RoomModal } from './components/RoomModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { InvoiceDetailModal } from './components/InvoiceDetailModal';
import {
  RoomInvoiceConfirmAction,
  RoomInvoiceConfirmModal
} from './components/RoomInvoiceConfirmModal';

const TenantsView = lazy(() =>
  import('./views/TenantsView').then((m) => ({ default: m.TenantsView }))
);
const ContractsView = lazy(() =>
  import('./views/ContractsView').then((m) => ({ default: m.ContractsView }))
);
const InvoicesView = lazy(() =>
  import('./views/InvoicesView').then((m) => ({ default: m.InvoicesView }))
);
const FinanceView = lazy(() =>
  import('./views/FinanceView').then((m) => ({ default: m.FinanceView }))
);
const ServicesView = lazy(() =>
  import('./views/ServicesView').then((m) => ({ default: m.ServicesView }))
);
const ReportsView = lazy(() =>
  import('./views/ReportsView').then((m) => ({ default: m.ReportsView }))
);
const SettingsView = lazy(() =>
  import('./views/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const MaintenanceView = lazy(() =>
  import('./views/MaintenanceView').then((m) => ({ default: m.MaintenanceView }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-2.5 text-slate-500">
    <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
    <p className="text-xs font-medium text-slate-500">Đang mở giao diện...</p>
  </div>
);
import {
  Contract,
  DepositSettlementOptions,
  Invoice,
  Room,
  RoomRentalSyncPayload
} from './types';
import {
  findActiveContractForRoom,
  findUnpaidInvoicesForRoom,
  getContractRemainingInfo
} from './utils/contractUtils';
import { findRoomDuplicates, RoomMutationResult } from './utils/roomValidation';

interface PendingRoomInvoiceAction {
  actionType: RoomInvoiceConfirmAction;
  room: Room;
  updatedRoomData?: Room;
  unpaidInvoices: Invoice[];
  activeContract?: Contract;
}

interface MainLayoutProps {
  user: User;
  onLogout: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ user, onLogout }) => {
  const {
    activeTab,
    setActiveTab,
    isLoadingCloud,
    rooms,
    tenants,
    invoices,
    contracts,
    settings,
    addRoom,
    updateRoom,
    deleteRoom,
    payInvoice
  } = useRental();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [forceRentedMode, setForceRentedMode] = useState(false);

  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    room: Room | null;
  }>({
    isOpen: false,
    room: null
  });

  const [pendingInvoiceAction, setPendingInvoiceAction] =
    useState<PendingRoomInvoiceAction | null>(null);

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const handleToggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const handleCloseMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleOpenAddRoom = useCallback(() => {
    setEditingRoom(null);
    setForceRentedMode(false);
    setIsRoomModalOpen(true);
  }, []);

  const handleOpenEditRoom = useCallback((room: Room) => {
    setEditingRoom(room);
    setForceRentedMode(false);
    setIsRoomModalOpen(true);
  }, []);

  const handleOpenRentRoom = useCallback((room: Room) => {
    setEditingRoom(room);
    setForceRentedMode(true);
    setIsRoomModalOpen(true);
  }, []);

  const handleOpenRoomFromOtherTab = useCallback(
    (roomId: string) => {
      const matched = rooms.find((r) => r.id === roomId);
      setActiveTab('dashboard');
      if (matched) {
        setEditingRoom(matched);
        setForceRentedMode(false);
        setIsRoomModalOpen(true);
      }
    },
    [rooms, setActiveTab]
  );

  const handleCloseRoomModal = useCallback(() => {
    setIsRoomModalOpen(false);
    setForceRentedMode(false);
  }, []);

  const handleViewInvoice = useCallback((inv: Invoice) => {
    setSelectedInvoice(inv);
  }, []);

  const handleOpenDeleteRoom = useCallback(
    (room: Room) => {
      const unpaidInvoices = findUnpaidInvoicesForRoom(invoices, room);
      const activeContract = findActiveContractForRoom(contracts, room);
      const hasActiveDeposit =
        room.status === 'rented' && (activeContract?.deposit ?? room.deposit) > 0;

      if (unpaidInvoices.length > 0 || hasActiveDeposit) {
        setPendingInvoiceAction({
          actionType: 'delete',
          room,
          unpaidInvoices,
          activeContract
        });
        return;
      }

      setDeleteModalState({ isOpen: true, room });
    },
    [invoices, contracts]
  );

  const handleSaveRoom = (
    roomData: any,
    rentalSync?: RoomRentalSyncPayload
  ): RoomMutationResult => {
    if (editingRoom) {
      const isVacating = editingRoom.status === 'rented' && roomData.status !== 'rented';

      if (isVacating) {
        const { hasDuplicate } = findRoomDuplicates(
          rooms,
          roomData.code,
          roomData.name,
          editingRoom.id
        );
        if (!hasDuplicate) {
          const unpaidInvoices = findUnpaidInvoicesForRoom(invoices, editingRoom);
          const activeContract = findActiveContractForRoom(contracts, editingRoom);
          const hasActiveDeposit = (activeContract?.deposit ?? editingRoom.deposit) > 0;

          if (unpaidInvoices.length > 0 || hasActiveDeposit) {
            setPendingInvoiceAction({
              actionType: 'vacate',
              room: editingRoom,
              updatedRoomData: roomData,
              unpaidInvoices,
              activeContract
            });
            return { success: false, pendingConfirmation: true };
          }
        }
      }

      return updateRoom(roomData, undefined, rentalSync);
    } else {
      return addRoom(roomData, rentalSync);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteModalState.room) {
      deleteRoom(deleteModalState.room.id);
    }
  };

  const handleConfirmInvoicesPaid = (depositSettlement?: DepositSettlementOptions) => {
    if (!pendingInvoiceAction) return;
    const hasUnpaid = pendingInvoiceAction.unpaidInvoices.length > 0;

    if (pendingInvoiceAction.actionType === 'delete') {
      deleteRoom(pendingInvoiceAction.room.id, {
        settleUnpaidInvoices: hasUnpaid,
        depositSettlement
      });
    } else if (pendingInvoiceAction.updatedRoomData) {
      updateRoom(pendingInvoiceAction.updatedRoomData, {
        settleUnpaidInvoices: hasUnpaid,
        depositSettlement
      });
      handleCloseRoomModal();
    }

    setPendingInvoiceAction(null);
  };

  const handleNotPaidViewInvoice = (invoice: Invoice) => {
    setPendingInvoiceAction(null);
    handleCloseRoomModal();
    setSelectedInvoice(invoice);
  };

  const handleLogoutClick = useCallback(() => {
    handleCloseRoomModal();
    setSelectedInvoice(null);
    setPendingInvoiceAction(null);
    setDeleteModalState({ isOpen: false, room: null });
    setActiveTab('dashboard');
    onLogout();
  }, [handleCloseRoomModal, setActiveTab, onLogout]);

  const deleteRoomActiveContract =
    deleteModalState.isOpen && deleteModalState.room
      ? findActiveContractForRoom(contracts, deleteModalState.room)
      : undefined;
  const deleteRoomContractInfo = deleteRoomActiveContract
    ? getContractRemainingInfo(deleteRoomActiveContract)
    : null;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex">
      <Sidebar
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={handleCloseMobileMenu}
        displayName={user.displayName || user.email?.split('@')[0] || 'Quản trị viên'}
        email={user.email || undefined}
        photoURL={user.photoURL || undefined}
        onLogout={handleLogoutClick}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Header onToggleMobileMenu={handleToggleMobileMenu} />

        <main className="flex-1 pb-12">
          {isLoadingCloud ? (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
              <p className="text-sm font-medium text-slate-600">
                Đang đồng bộ dữ liệu khu trọ từ Supabase (PostgreSQL)...
              </p>
            </div>
          ) : (
            <Suspense fallback={<ViewLoadingFallback />}>
              {(activeTab === 'dashboard' || activeTab === 'rooms') && (
                <DashboardView
                  onAddRoom={handleOpenAddRoom}
                  onEditRoom={handleOpenEditRoom}
                  onRentRoom={handleOpenRentRoom}
                  onDeleteRoom={handleOpenDeleteRoom}
                  onViewInvoice={handleViewInvoice}
                />
              )}

              {activeTab === 'tenants' && (
                <TenantsView onOpenRoomForEdit={handleOpenRoomFromOtherTab} />
              )}

              {activeTab === 'contracts' && (
                <ContractsView onOpenRoomForEdit={handleOpenRoomFromOtherTab} />
              )}

              {(activeTab === 'invoices' || activeTab === 'utilities') && (
                <InvoicesView onViewInvoice={handleViewInvoice} />
              )}

              {activeTab === 'finance' && <FinanceView />}

              {activeTab === 'maintenance' && <MaintenanceView />}

              {activeTab === 'services' && <ServicesView />}

              {activeTab === 'reports' && <ReportsView />}

              {activeTab === 'settings' && <SettingsView />}
            </Suspense>
          )}
        </main>
      </div>

      {isRoomModalOpen && (
        <RoomModal
          isOpen={isRoomModalOpen}
          initialRoom={editingRoom}
          initialForceRented={forceRentedMode}
          existingRooms={rooms}
          existingTenants={tenants}
          existingContracts={contracts}
          onClose={handleCloseRoomModal}
          onSave={handleSaveRoom}
        />
      )}

      {deleteModalState.isOpen && (
        <DeleteConfirmModal
          isOpen={deleteModalState.isOpen}
          title="Xóa phòng trọ?"
          message={
            deleteModalState.room
              ? deleteRoomContractInfo && deleteRoomContractInfo.severity !== 'ended'
                ? `Bạn có chắc muốn xóa ${deleteModalState.room.name} (${deleteModalState.room.code})? Hợp đồng ${deleteRoomContractInfo.contract.contractCode} (${deleteRoomContractInfo.label}) sẽ tự động chuyển sang Đã kết thúc và mọi thống kê sẽ được cập nhật.`
                : `Bạn có chắc muốn xóa ${deleteModalState.room.name} (${deleteModalState.room.code})? Hành động này sẽ cập nhật lại tất cả thống kê và báo cáo.`
              : 'Xác nhận xóa phòng?'
          }
          onClose={() => setDeleteModalState({ isOpen: false, room: null })}
          onConfirm={handleConfirmDelete}
        />
      )}

      {pendingInvoiceAction && (
        <RoomInvoiceConfirmModal
          isOpen={true}
          actionType={pendingInvoiceAction.actionType}
          room={pendingInvoiceAction.room}
          targetStatus={pendingInvoiceAction.updatedRoomData?.status}
          unpaidInvoices={pendingInvoiceAction.unpaidInvoices}
          activeContract={pendingInvoiceAction.activeContract}
          onClose={() => setPendingInvoiceAction(null)}
          onConfirmPaid={handleConfirmInvoicesPaid}
          onNotPaidViewInvoice={handleNotPaidViewInvoice}
        />
      )}

      {selectedInvoice && (
        <InvoiceDetailModal
          isOpen={true}
          invoice={invoices.find((i) => i.id === selectedInvoice.id) || selectedInvoice}
          settings={settings}
          onClose={() => setSelectedInvoice(null)}
          onPay={(id, method, amount, note) => payInvoice(id, method, amount, note)}
        />
      )}
    </div>
  );
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setJustLoggedOut(true);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return (
    <ErrorBoundary onReset={() => setRecoveryKey((k) => k + 1)}>
      {!authReady ? (
        <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
          <p className="text-sm font-medium text-slate-600">Đang kiểm tra phiên đăng nhập...</p>
        </div>
      ) : !firebaseUser ? (
        <AuthGate
          justLoggedOut={justLoggedOut}
          onDismissLogoutBanner={() => setJustLoggedOut(false)}
        />
      ) : (
        <RentalProvider key={`${firebaseUser.uid}_${recoveryKey}`} user={firebaseUser}>
          <MainLayout user={firebaseUser} onLogout={handleLogout} />
        </RentalProvider>
      )}
    </ErrorBoundary>
  );
}

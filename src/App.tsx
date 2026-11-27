import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_DATE,
  DEFAULT_SETTINGS,
  getLeaderByGroup,
  INITIAL_ADHOC_BOOKINGS,
  INITIAL_FIXED_REGISTRATIONS,
  INITIAL_NOTIFICATIONS,
  USER_SESSIONS,
  VENDORS,
} from './data/seedData';
import {
  AdHocBooking,
  AppNotification,
  AppSettings,
  FixedRegistration,
  GroupCode,
  NavTab,
  PassengerManifestItem,
  ReturnTripTime,
  TripTime,
  UserRoleId,
  VendorCode,
} from './types/booking';
import {
  buildPassengerManifest,
  computeDailyOverview,
  computeVendorDayStats,
} from './utils/bookingStats';
import { TopHeader } from './components/TopHeader';
import { LeftSidebar } from './components/LeftSidebar';
import { RoadmapDashboard } from './components/RoadmapDashboard';
import { FixedRegistrationsView } from './components/FixedRegistrationsView';
import { AdHocBookingsView } from './components/AdHocBookingsView';
import { DispatchListView } from './components/DispatchListView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { VendorDetailDrawer } from './components/VendorDetailDrawer';

const STORAGE_KEY = 'vtb_pro_state_v3';

interface PersistedState {
  fixedRegistrations: FixedRegistration[];
  adHocBookings: AdHocBooking[];
  fixedCheckInMap: Record<string, boolean>;
  settings: AppSettings;
  notifications: AppNotification[];
  roleId: UserRoleId;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.fixedRegistrations) &&
        Array.isArray(parsed.adHocBookings) &&
        parsed.settings
      ) {
        return {
          fixedRegistrations: parsed.fixedRegistrations,
          adHocBookings: parsed.adHocBookings,
          fixedCheckInMap: parsed.fixedCheckInMap || {},
          settings: parsed.settings,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          roleId: parsed.roleId || 'coordinator',
        };
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    fixedRegistrations: INITIAL_FIXED_REGISTRATIONS,
    adHocBookings: INITIAL_ADHOC_BOOKINGS,
    fixedCheckInMap: {},
    settings: DEFAULT_SETTINGS,
    notifications: INITIAL_NOTIFICATIONS,
    roleId: 'coordinator',
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [activeTab, setActiveTab] = useState<NavTab>('roadmap');
  const [selectedDate, setSelectedDate] = useState<string>(DEFAULT_DATE);
  const [roleId, setRoleId] = useState<UserRoleId>(initial.roleId);
  const [fixedRegistrations, setFixedRegistrations] = useState<FixedRegistration[]>(
    initial.fixedRegistrations,
  );
  const [adHocBookings, setAdHocBookings] = useState<AdHocBooking[]>(
    initial.adHocBookings,
  );
  const [fixedCheckInMap, setFixedCheckInMap] = useState<Record<string, boolean>>(
    initial.fixedCheckInMap,
  );
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    initial.notifications,
  );

  const [drawerState, setDrawerState] = useState<{
    vendorCode: VendorCode;
    tripFilter: TripTime | 'ALL';
  } | null>(null);

  useEffect(() => {
    try {
      const stateToSave: PersistedState = {
        fixedRegistrations,
        adHocBookings,
        fixedCheckInMap,
        settings,
        notifications,
        roleId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota issues
    }
  }, [
    fixedRegistrations,
    adHocBookings,
    fixedCheckInMap,
    settings,
    notifications,
    roleId,
  ]);

  const currentSession = useMemo(
    () => USER_SESSIONS.find((s) => s.roleId === roleId) || USER_SESSIONS[0],
    [roleId],
  );

  const vendorStats = useMemo(
    () => computeVendorDayStats(selectedDate, fixedRegistrations, adHocBookings),
    [selectedDate, fixedRegistrations, adHocBookings],
  );

  const dayAdHocBookings = useMemo(
    () => adHocBookings.filter((b) => b.date === selectedDate),
    [adHocBookings, selectedDate],
  );

  const overview = useMemo(
    () => computeDailyOverview(vendorStats, settings.busCapacity, dayAdHocBookings),
    [vendorStats, settings.busCapacity, dayAdHocBookings],
  );

  const fullManifest = useMemo(
    () =>
      buildPassengerManifest(
        selectedDate,
        fixedRegistrations,
        adHocBookings,
        fixedCheckInMap,
      ),
    [selectedDate, fixedRegistrations, adHocBookings, fixedCheckInMap],
  );

  const pendingByGroup = useMemo<Record<GroupCode, number>>(
    () => ({
      QC: dayAdHocBookings.filter(
        (b) => b.status === 'pending' && b.groupCode === 'QC',
      ).length,
      EQM: dayAdHocBookings.filter(
        (b) => b.status === 'pending' && b.groupCode === 'EQM',
      ).length,
      HHP: dayAdHocBookings.filter(
        (b) => b.status === 'pending' && b.groupCode === 'HHP',
      ).length,
    }),
    [dayAdHocBookings],
  );

  const pendingAdminCount = useMemo(
    () => dayAdHocBookings.filter((b) => b.status === 'pending_admin').length,
    [dayAdHocBookings],
  );

  const totalPendingCount =
    pendingByGroup.QC + pendingByGroup.EQM + pendingByGroup.HHP + pendingAdminCount;

  const activeFixedCount = useMemo(
    () => fixedRegistrations.filter((r) => r.active).length,
    [fixedRegistrations],
  );

  const pushNotification = (
    title: string,
    message: string,
    severity: AppNotification['severity'] = 'info',
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        message,
        time: `${hh}:${mm}`,
        read: false,
        severity,
      },
      ...prev.slice(0, 14),
    ]);
  };

  // Fixed registration handlers
  const handleAddFixed = (reg: Omit<FixedRegistration, 'id'>) => {
    const created: FixedRegistration = {
      ...reg,
      id: `fixed-${Date.now()}`,
    };
    setFixedRegistrations((prev) => [created, ...prev]);
    pushNotification(
      `Đăng ký cố định mới (${reg.groupCode})`,
      `${reg.registeredBy} vừa thêm ${reg.employeeName} (${reg.employeeCode}) đi tuyến ${reg.vendorCode}.`,
      'success',
    );
  };

  const handleToggleFixedActive = (id: string) => {
    setFixedRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)),
    );
  };

  const handleUpdateFixedReturnTime = (
    id: string,
    returnTime: ReturnTripTime | null,
  ) => {
    setFixedRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, returnTime } : r)),
    );
  };

  const handleDeleteFixed = (id: string) => {
    setFixedRegistrations((prev) => prev.filter((r) => r.id !== id));
  };

  // Ad-hoc booking & 2-stage approval handlers
  const handleAddAdHoc = (
    booking: Omit<
      AdHocBooking,
      | 'id'
      | 'createdAt'
      | 'checkedIn'
      | 'status'
      | 'approvedBy'
      | 'approvedAt'
      | 'leaderApprovedBy'
      | 'leaderApprovedAt'
      | 'adminApprovedBy'
      | 'adminApprovedAt'
    >,
  ) => {
    const created: AdHocBooking = {
      ...booking,
      id: `adhoc-${Date.now()}`,
      status: 'pending',
      checkedIn: false,
      createdAt: new Date().toISOString(),
    };
    setAdHocBookings((prev) => [created, ...prev]);
    const leaderName = getLeaderByGroup(booking.groupCode);
    const routeText =
      booking.direction === 'inter-vendor' && booking.originVendorCode
        ? `${booking.originVendorCode} ➔ ${booking.vendorCode}`
        : booking.direction === 'go'
          ? `SEV ➔ ${booking.vendorCode}`
          : `${booking.vendorCode} ➔ SEV`;
    pushNotification(
      booking.isException
        ? `Ngoại lệ chờ ${leaderName} duyệt (${booking.groupCode})`
        : `Chờ ${leaderName} duyệt (${booking.groupCode})`,
      `${booking.employeeName} đăng ký ${routeText} (${booking.tripTime}) ngày ${booking.date}${
        booking.isException ? ' — Cần Trưởng nhóm duyệt & Admin Trang đồng ý' : ''
      }.`,
      'warning',
    );
  };

  const handleLeaderApprove = (
    id: string,
    leaderName: string,
    alsoAdminApprove?: boolean,
  ) => {
    const target = adHocBookings.find((b) => b.id === id);
    if (!target) return;

    const now = new Date().toISOString();
    const needsAdminStep = target.isException && !alsoAdminApprove;

    setAdHocBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (needsAdminStep) {
          return {
            ...b,
            status: 'pending_admin',
            leaderApprovedBy: leaderName,
            leaderApprovedAt: now,
          };
        }
        const adminName = alsoAdminApprove ? 'Admin điều xe Trang' : undefined;
        return {
          ...b,
          status: 'approved',
          leaderApprovedBy: leaderName,
          leaderApprovedAt: now,
          adminApprovedBy: adminName,
          adminApprovedAt: adminName ? now : undefined,
          isExceptionApproval: Boolean(target.isException),
          approvedBy: adminName ? `${leaderName} + ${adminName}` : leaderName,
          approvedAt: now,
        };
      }),
    );

    const routeText =
      target.direction === 'inter-vendor' && target.originVendorCode
        ? `${target.originVendorCode} ➔ ${target.vendorCode}`
        : target.direction === 'go'
          ? `SEV ➔ ${target.vendorCode}`
          : `${target.vendorCode} ➔ SEV`;

    if (needsAdminStep) {
      pushNotification(
        `Chờ Admin Trang đồng ý ngoại lệ (${target.groupCode})`,
        `${leaderName} đã duyệt bước 1 cho ${target.employeeName} (${routeText} ${target.tripTime}). Chuyển Admin điều xe Trang phê duyệt ngoại lệ.`,
        'warning',
      );
    } else {
      pushNotification(
        target.isException
          ? `Đã duyệt ngoại lệ (${target.groupCode})`
          : `Đã phê duyệt vãng lai (${target.groupCode})`,
        `${leaderName}${alsoAdminApprove ? ' (kiêm Admin điều xe)' : ''} đã duyệt ${routeText} ${target.tripTime} cho ${target.employeeName}.`,
        'success',
      );
    }
  };

  const handleAdminApprove = (id: string, adminName: string) => {
    const target = adHocBookings.find((b) => b.id === id);
    if (!target) return;

    const now = new Date().toISOString();
    const combinedApprover = target.leaderApprovedBy
      ? `${target.leaderApprovedBy} + ${adminName}`
      : adminName;

    setAdHocBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'approved',
              adminApprovedBy: adminName,
              adminApprovedAt: now,
              isExceptionApproval: true,
              approvedBy: combinedApprover,
              approvedAt: now,
            }
          : b,
      ),
    );

    const routeText =
      target.direction === 'inter-vendor' && target.originVendorCode
        ? `${target.originVendorCode} ➔ ${target.vendorCode}`
        : target.direction === 'go'
          ? `SEV ➔ ${target.vendorCode}`
          : `${target.vendorCode} ➔ SEV`;

    pushNotification(
      `Admin Trang đã đồng ý ngoại lệ (${target.groupCode})`,
      `${adminName} đã phê duyệt ngoại lệ ${routeText} (${target.tripTime}) cho ${target.employeeName}.`,
      'success',
    );
  };

  const handleRejectAdHoc = (
    id: string,
    approverName: string,
    reason?: string,
  ) => {
    const target = adHocBookings.find((b) => b.id === id);
    setAdHocBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'rejected',
              approvedBy: approverName,
              approvedAt: new Date().toISOString(),
              rejectionReason: reason || `Từ chối bởi ${approverName}`,
            }
          : b,
      ),
    );
    if (target) {
      pushNotification(
        `Từ chối yêu cầu (${target.groupCode})`,
        `${approverName} đã từ chối đăng ký vãng lai của ${target.employeeName}.`,
        'info',
      );
    }
  };

  const handleToggleAdHocCheckIn = (id: string) => {
    setAdHocBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checkedIn: !b.checkedIn } : b)),
    );
  };

  const handleDeleteAdHoc = (id: string) => {
    setAdHocBookings((prev) => prev.filter((b) => b.id !== id));
  };

  // Unified manifest check-in toggle
  const handleToggleManifestCheckIn = (item: PassengerManifestItem) => {
    if (item.bookingType === 'adhoc') {
      handleToggleAdHocCheckIn(item.sourceId);
    } else {
      setFixedCheckInMap((prev) => ({
        ...prev,
        [item.id]: !prev[item.id],
      }));
    }
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setFixedRegistrations(INITIAL_FIXED_REGISTRATIONS);
    setAdHocBookings(INITIAL_ADHOC_BOOKINGS);
    setFixedCheckInMap({});
    setSettings(DEFAULT_SETTINGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedDate(DEFAULT_DATE);
    setRoleId('coordinator');
    setActiveTab('roadmap');
  };

  const drawerVendor = drawerState
    ? VENDORS.find((v) => v.code === drawerState.vendorCode) || null
    : null;

  const drawerManifest = useMemo(() => {
    if (!drawerState) return [];
    return fullManifest.filter(
      (m) =>
        m.vendorCode === drawerState.vendorCode ||
        m.originVendorCode === drawerState.vendorCode,
    );
  }, [drawerState, fullManifest]);

  const drawerPending = useMemo(() => {
    if (!drawerState) return [];
    return dayAdHocBookings.filter(
      (b) =>
        (b.vendorCode === drawerState.vendorCode ||
          b.originVendorCode === drawerState.vendorCode) &&
        (b.status === 'pending' || b.status === 'pending_admin'),
    );
  }, [drawerState, dayAdHocBookings]);

  return (
    <div className="min-h-screen flex flex-col bg-[#070e22] text-slate-100 p-2 lg:p-3">
      <TopHeader
        selectedDate={selectedDate}
        onChangeDate={setSelectedDate}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onToggleRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
          )
        }
        settings={settings}
        currentSession={currentSession}
        onSwitchRole={setRoleId}
        onNavigate={setActiveTab}
      />

      <div className="flex flex-col md:flex-row flex-1 gap-2.5 overflow-hidden">
        <LeftSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          fixedCount={activeFixedCount}
          adHocCount={
            dayAdHocBookings.filter((b) => b.status === 'approved').length
          }
          pendingCount={totalPendingCount}
        />

        <main className="flex-1 flex flex-col overflow-hidden min-h-0">
          {activeTab === 'roadmap' && (
            <RoadmapDashboard
              selectedDate={selectedDate}
              vendorStats={vendorStats}
              overview={overview}
              pendingCountByGroup={pendingByGroup}
              pendingAdminCount={pendingAdminCount}
              onOpenVendorDrawer={(vendorCode, tripFilter) =>
                setDrawerState({ vendorCode, tripFilter })
              }
              onQuickBookClick={() => setActiveTab('adhoc')}
            />
          )}

          {activeTab === 'fixed' && (
            <FixedRegistrationsView
              registrations={fixedRegistrations}
              currentSession={currentSession}
              onAdd={handleAddFixed}
              onToggleActive={handleToggleFixedActive}
              onUpdateReturnTime={handleUpdateFixedReturnTime}
              onDelete={handleDeleteFixed}
            />
          )}

          {activeTab === 'adhoc' && (
            <AdHocBookingsView
              selectedDate={selectedDate}
              bookings={adHocBookings}
              overview={overview}
              currentSession={currentSession}
              onSwitchRole={setRoleId}
              onAdd={handleAddAdHoc}
              onLeaderApprove={handleLeaderApprove}
              onAdminApprove={handleAdminApprove}
              onReject={handleRejectAdHoc}
              onToggleCheckIn={handleToggleAdHocCheckIn}
              onDelete={handleDeleteAdHoc}
            />
          )}

          {activeTab === 'dispatch' && (
            <DispatchListView
              selectedDate={selectedDate}
              manifest={fullManifest}
              settings={settings}
              onToggleCheckIn={handleToggleManifestCheckIn}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              selectedDate={selectedDate}
              vendorStats={vendorStats}
              overview={overview}
              fixedRegistrations={fixedRegistrations}
              adHocBookings={adHocBookings}
              capacity={settings.busCapacity}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={setSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {drawerVendor && drawerState && (
        <VendorDetailDrawer
          vendor={drawerVendor}
          selectedDate={selectedDate}
          initialTripFilter={drawerState.tripFilter}
          manifestItems={drawerManifest}
          pendingBookings={drawerPending}
          remainingSeats={overview.capacity - overview.totalGoRegistered}
          currentSession={currentSession}
          onSwitchRole={setRoleId}
          onClose={() => setDrawerState(null)}
          onToggleCheckIn={handleToggleManifestCheckIn}
          onDeleteAdHoc={handleDeleteAdHoc}
          onAddAdHoc={handleAddAdHoc}
          onLeaderApprove={handleLeaderApprove}
          onAdminApprove={handleAdminApprove}
          onRejectAdHoc={handleRejectAdHoc}
        />
      )}
    </div>
  );
}

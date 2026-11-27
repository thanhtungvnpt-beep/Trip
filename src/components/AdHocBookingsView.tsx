import React, { useMemo, useState } from 'react';
import {
  EMPLOYEE_GROUPS,
  evaluateException,
  getLeaderByGroup,
  STANDARD_GO_TIMES,
  STANDARD_RETURN_TIMES,
  VENDORS,
} from '../data/seedData';
import {
  AdHocBooking,
  ApprovalStatus,
  DailyOverviewStats,
  GroupCode,
  TripDirection,
  TripTime,
  UserRoleId,
  UserSession,
  VendorCode,
} from '../types/booking';
import { formatVietnameseDate } from '../utils/bookingStats';
import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';

interface AdHocBookingsViewProps {
  selectedDate: string;
  bookings: AdHocBooking[];
  overview: DailyOverviewStats;
  currentSession: UserSession;
  onSwitchRole: (roleId: UserRoleId) => void;
  onAdd: (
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
  ) => void;
  onLeaderApprove: (id: string, leaderName: string, alsoAdminApprove?: boolean) => void;
  onAdminApprove: (id: string, adminName: string) => void;
  onReject: (id: string, approverName: string, reason?: string) => void;
  onToggleCheckIn: (id: string) => void;
  onDelete: (id: string) => void;
}

export const AdHocBookingsView: React.FC<AdHocBookingsViewProps> = ({
  selectedDate,
  bookings,
  overview,
  currentSession,
  onSwitchRole,
  onAdd,
  onLeaderApprove,
  onAdminApprove,
  onReject,
  onToggleCheckIn,
  onDelete,
}) => {
  const [employeeName, setEmployeeName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [groupCode, setGroupCode] = useState<GroupCode>(
    currentSession.groupCode || 'QC',
  );
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [originVendorCode, setOriginVendorCode] = useState<VendorCode>('HJVN');
  const [vendorCode, setVendorCode] = useState<VendorCode>('KHV');
  const [direction, setDirection] = useState<TripDirection>('go');
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [tripTime, setTripTime] = useState<TripTime>('13:05');
  const [customTime, setCustomTime] = useState('10:30');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState<GroupCode | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<ApprovalStatus | 'ALL'>('ALL');
  const [filterVendor, setFilterVendor] = useState<VendorCode | 'ALL'>('ALL');

  const remainingSeats = overview.capacity - overview.totalGoRegistered;

  const effectiveTime = isCustomTime ? customTime : tripTime;
  const exceptionPreview = useMemo(
    () => evaluateException(direction, effectiveTime),
    [direction, effectiveTime],
  );

  const allDayBookings = useMemo(
    () => bookings.filter((b) => b.date === selectedDate),
    [bookings, selectedDate],
  );

  const statusCounts = useMemo(
    () => ({
      pending: allDayBookings.filter((b) => b.status === 'pending').length,
      pending_admin: allDayBookings.filter((b) => b.status === 'pending_admin')
        .length,
      approved: allDayBookings.filter((b) => b.status === 'approved').length,
      rejected: allDayBookings.filter((b) => b.status === 'rejected').length,
      all: allDayBookings.length,
    }),
    [allDayBookings],
  );

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDayBookings
      .filter((b) => (filterGroup === 'ALL' ? true : b.groupCode === filterGroup))
      .filter((b) => (filterStatus === 'ALL' ? true : b.status === filterStatus))
      .filter((b) =>
        filterVendor === 'ALL'
          ? true
          : b.vendorCode === filterVendor || b.originVendorCode === filterVendor,
      )
      .filter((b) => {
        if (!q) return true;
        return (
          b.employeeName.toLowerCase().includes(q) ||
          b.employeeCode.toLowerCase().includes(q) ||
          b.vendorCode.toLowerCase().includes(q) ||
          (b.originVendorCode || '').toLowerCase().includes(q) ||
          b.groupCode.toLowerCase().includes(q) ||
          b.note.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const order: Record<ApprovalStatus, number> = {
          pending_admin: 0,
          pending: 1,
          approved: 2,
          rejected: 3,
        };
        if (order[a.status] !== order[b.status]) {
          return order[a.status] - order[b.status];
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [allDayBookings, filterGroup, filterStatus, filterVendor, search]);

  const handleDirectionChange = (nextDir: TripDirection) => {
    setDirection(nextDir);
    if (nextDir === 'go') {
      setIsCustomTime(false);
      setTripTime('13:05');
    } else if (nextDir === 'return') {
      setIsCustomTime(false);
      setTripTime('17:00');
    } else {
      // inter-vendor defaults to custom time, ensuring different origin/destination
      setIsCustomTime(true);
      if (originVendorCode === vendorCode) {
        const alt = VENDORS.find((v) => v.code !== originVendorCode);
        if (alt) setVendorCode(alt.code);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    if (!employeeName.trim() || !employeeCode.trim()) {
      setErrorMsg('Vui lòng nhập họ tên và mã nhân viên SEV.');
      return;
    }
    if (direction === 'inter-vendor' && originVendorCode === vendorCode) {
      setErrorMsg('Điểm đi và điểm đến Vendor phải khác nhau.');
      return;
    }
    if (!effectiveTime) {
      setErrorMsg('Vui lòng chọn giờ chuyến đi.');
      return;
    }

    const targetLeader = getLeaderByGroup(groupCode);
    const exc = evaluateException(direction, effectiveTime);

    onAdd({
      date: selectedDate,
      employeeName: employeeName.trim(),
      employeeCode: employeeCode.trim().toUpperCase(),
      groupCode,
      department: department.trim() || `${groupCode} - Công tác`,
      phone: phone.trim() || '0980000000',
      originVendorCode: direction === 'inter-vendor' ? originVendorCode : undefined,
      vendorCode,
      direction,
      tripTime: effectiveTime,
      isOutsideSchedule: exc.isOutsideSchedule,
      isException: exc.isException,
      exceptionReasons: exc.exceptionReasons,
      note:
        note.trim() ||
        (exc.isException ? 'Đăng ký ngoại lệ công tác gấp' : 'Công tác đột xuất'),
    });

    setSuccessMsg(
      exc.isException
        ? `Đã gửi yêu cầu NGOẠI LỆ của ${employeeName.trim()} (${groupCode}) — Cần Trưởng nhóm ${targetLeader} duyệt và Admin Trang đồng ý.`
        : `Đã gửi yêu cầu của ${employeeName.trim()} (${groupCode}) tới Trưởng nhóm ${targetLeader} phê duyệt.`,
    );
    setEmployeeName('');
    setEmployeeCode('');
    setDepartment('');
    setPhone('');
    setNote('');
    setErrorMsg('');
    setFilterStatus('pending');
  };

  const getLeaderRoleForGroup = (g: GroupCode): UserRoleId => {
    if (g === 'QC') return 'leader-QC';
    if (g === 'EQM') return 'leader-EQM';
    return 'leader-HHP';
  };

  const formatRouteText = (b: AdHocBooking) => {
    if (b.direction === 'inter-vendor') {
      return `${b.originVendorCode || '?'} ➔ ${b.vendorCode}`;
    }
    if (b.direction === 'go') {
      return `SEV ➔ ${b.vendorCode}`;
    }
    return `${b.vendorCode} ➔ SEV`;
  };

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
      {/* Top Info + Workflow Strip */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-cyan-400" />
            <span>
              Đăng ký vãng lai & Phê duyệt ngoại lệ — {formatVietnameseDate(selectedDate)}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200/90 mt-1">
            <span className="font-semibold text-cyan-300">Lộ trình chuẩn:</span>
            <span>SEV ➔ Vendor (08:05, 13:05) · Vendor ➔ SEV (17:00, 18:00, 20:00)</span>
            <span className="text-slate-500">|</span>
            <span className="text-amber-300 font-semibold">
              Ngoại lệ (Vendor ➔ Vendor hoặc Ngoài khung giờ): Trưởng nhóm duyệt + Admin Trang đồng ý
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-[#091533] border border-cyan-500/40 rounded-xl px-3.5 py-2 shrink-0">
          <div className="text-right">
            <div className="text-[11px] text-sky-300">Ghế chuẩn còn trống</div>
            <div
              className={`text-sm font-extrabold font-mono-tabular ${
                remainingSeats > 3 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {Math.max(0, remainingSeats)} / {overview.capacity} chỗ
            </div>
          </div>
        </div>
      </div>

      {/* 3 Group Approval Queue Cards + Quick Role Switch */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {EMPLOYEE_GROUPS.map((grp) => {
          const pendingLeader = allDayBookings.filter(
            (b) => b.groupCode === grp.code && b.status === 'pending',
          ).length;
          const pendingAdmin = allDayBookings.filter(
            (b) => b.status === 'pending_admin',
          ).length;
          const approvedForGroup = allDayBookings.filter(
            (b) => b.groupCode === grp.code && b.status === 'approved',
          ).length;
          const isLeaderActive = currentSession.groupCode === grp.code;

          return (
            <div
              key={grp.code}
              className={`glass-card rounded-xl p-3 flex items-center justify-between gap-2 transition ${
                isLeaderActive
                  ? 'border-cyan-400 ring-1 ring-cyan-400/50'
                  : 'border-sky-500/40'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setFilterGroup((prev) => (prev === grp.code ? 'ALL' : grp.code))
                }
                className="text-left min-w-0 flex-1 cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-white">
                    {grp.name}
                  </span>
                  <span className="text-[11px] text-sky-300 font-semibold truncate">
                    · Trưởng nhóm {grp.leaderName}
                    {grp.code === 'EQM' ? ' (Admin)' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] mt-1 font-mono-tabular">
                  <span
                    className={
                      pendingLeader > 0
                        ? 'text-amber-300 font-bold'
                        : 'text-slate-400'
                    }
                  >
                    Chờ duyệt: {pendingLeader}
                  </span>
                  {grp.code === 'EQM' && (
                    <>
                      <span className="text-slate-500">·</span>
                      <span
                        className={
                          pendingAdmin > 0
                            ? 'text-cyan-300 font-bold'
                            : 'text-slate-400'
                        }
                      >
                        Chờ Admin: {pendingAdmin}
                      </span>
                    </>
                  )}
                  <span className="text-slate-500">·</span>
                  <span className="text-emerald-300 font-semibold">
                    Đã duyệt: {approvedForGroup}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSwitchRole(getLeaderRoleForGroup(grp.code))}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  isLeaderActive
                    ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-300'
                    : 'bg-[#08122b] border border-sky-700/70 text-sky-200 hover:border-cyan-400 hover:text-white'
                }`}
              >
                {isLeaderActive
                  ? grp.code === 'EQM'
                    ? 'Đang là Trang (Admin)'
                    : `Đang là ${grp.leaderName}`
                  : grp.code === 'EQM'
                    ? 'Quyền Trang (Admin)'
                    : `Quyền ${grp.leaderName}`}
              </button>
            </div>
          );
        })}
      </div>

      {currentSession.isAdmin && (
        <div className="bg-cyan-950/45 border border-cyan-400/50 rounded-xl px-4 py-2 text-xs text-cyan-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>
            <strong className="text-white">Quyền Admin điều xe (Chị Trang):</strong>{' '}
            Đồng ý phê duyệt cuối cho các yêu cầu ngoại lệ (<strong>Vendor ➔ Vendor</strong> hoặc <strong>Ngoài khung giờ</strong>) sau khi Trưởng nhóm đã duyệt, hoặc duyệt vượt định mức ghế.
          </span>
        </div>
      )}

      {/* Registration Form + Approval Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* Left Form: Employee Submits Request */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 glass-card rounded-xl p-4 flex flex-col gap-2.5 h-fit"
        >
          <div className="flex items-center justify-between border-b border-sky-800/60 pb-2">
            <span className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
              1. Nhân viên đăng ký vãng lai
            </span>
          </div>

          {errorMsg && (
            <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 rounded-lg px-3 py-2">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-[11px] text-sky-200 mb-1">
              Thuộc nhóm nhân viên *
            </label>
            <select
              value={groupCode}
              onChange={(e) => setGroupCode(e.target.value as GroupCode)}
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              {EMPLOYEE_GROUPS.map((g) => (
                <option key={g.code} value={g.code}>
                  {g.code} — Trưởng nhóm {g.leaderName} duyệt
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Họ và tên *
              </label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="VD: Trần Minh Hiếu"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Mã nhân viên *
              </label>
              <input
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="SEV-3901"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Direction Selector (3 options: Go, Return, Inter-vendor Exception) */}
          <div>
            <label className="block text-[11px] text-sky-200 mb-1">
              Loại lộ trình
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleDirectionChange('go')}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  direction === 'go'
                    ? 'bg-sky-600 border-cyan-400 text-white'
                    : 'bg-[#08122b] border-sky-800 text-slate-300'
                }`}
              >
                SEV ➔ Vendor
              </button>
              <button
                type="button"
                onClick={() => handleDirectionChange('return')}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  direction === 'return'
                    ? 'bg-purple-600 border-purple-400 text-white'
                    : 'bg-[#08122b] border-sky-800 text-slate-300'
                }`}
              >
                Vendor ➔ SEV
              </button>
              <button
                type="button"
                onClick={() => handleDirectionChange('inter-vendor')}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  direction === 'inter-vendor'
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-[#08122b] border-amber-500/40 text-amber-200'
                }`}
              >
                Vendor ➔ Vendor
              </button>
            </div>
          </div>

          {/* Origin/Destination Vendor */}
          {direction === 'inter-vendor' ? (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-amber-200 mb-1">
                  Từ Vendor *
                </label>
                <select
                  value={originVendorCode}
                  onChange={(e) =>
                    setOriginVendorCode(e.target.value as VendorCode)
                  }
                  className="w-full bg-[#08122b] border border-amber-500/50 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {VENDORS.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.code} ({v.fullName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-amber-200 mb-1">
                  Đến Vendor *
                </label>
                <select
                  value={vendorCode}
                  onChange={(e) => setVendorCode(e.target.value as VendorCode)}
                  className="w-full bg-[#08122b] border border-amber-500/50 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {VENDORS.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.code} ({v.fullName})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Vendor {direction === 'go' ? 'điểm đến' : 'điểm đón'}
              </label>
              <select
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value as VendorCode)}
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {VENDORS.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.code} — {v.fullName} (
                    {v.routeId === 'route-1' ? 'Lộ trình 1' : 'Lộ trình 2'})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Time Slot Selector + Outside Schedule Toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] text-sky-200">
                Khung giờ chạy
              </label>
              <button
                type="button"
                onClick={() => setIsCustomTime((v) => !v)}
                className={`text-[11px] font-bold px-2 py-0.5 rounded border transition cursor-pointer ${
                  isCustomTime
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-[#08122b] border-sky-700/60 text-sky-300 hover:border-amber-400'
                }`}
              >
                {isCustomTime
                  ? 'Đang chọn: Ngoài khung giờ'
                  : 'Chọn ngoài khung giờ (Ngoại lệ)'}
              </button>
            </div>

            {isCustomTime ? (
              <input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full bg-[#08122b] border border-amber-500/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-amber-400"
              />
            ) : (
              <select
                value={tripTime}
                onChange={(e) => setTripTime(e.target.value)}
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-cyan-400"
              >
                {direction === 'go' &&
                  STANDARD_GO_TIMES.map((t) => (
                    <option key={t} value={t}>
                      {t} (Chuyến đi chuẩn)
                    </option>
                  ))}
                {direction === 'return' &&
                  STANDARD_RETURN_TIMES.map((t) => (
                    <option key={t} value={t}>
                      {t} (Chuyến về chuẩn)
                    </option>
                  ))}
                {direction === 'inter-vendor' &&
                  [...STANDARD_GO_TIMES, ...STANDARD_RETURN_TIMES].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Bộ phận
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder={`${groupCode} - QA`}
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Số điện thoại
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="098xxxxxxx"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-sky-200 mb-1">
              Lý do / Ghi chú công tác
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Di chuyển gấp giữa Vendor hoặc tăng ca..."
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Live Exception Notice */}
          {exceptionPreview.isException ? (
            <div className="bg-amber-950/55 border border-amber-400/60 rounded-lg p-2.5 text-[11px] text-amber-200 space-y-1">
              <div className="font-extrabold flex items-center gap-1.5 text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Yêu cầu NGOẠI LỆ (Cần 2 cấp duyệt)</span>
              </div>
              <div className="text-amber-100">
                {exceptionPreview.exceptionReasons.join(' · ')}
              </div>
              <div className="text-[10px] text-cyan-200 font-semibold">
                Quy trình: Trưởng nhóm {getLeaderByGroup(groupCode)} phê duyệt{' '}
                ➔ Admin điều xe Trang đồng ý.
              </div>
            </div>
          ) : (
            <div className="bg-sky-950/40 border border-sky-700/50 rounded-lg px-2.5 py-2 text-[11px] text-sky-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span>
                Lộ trình chuẩn: Trưởng nhóm {getLeaderByGroup(groupCode)} phê duyệt.
              </span>
            </div>
          )}

          <button
            type="submit"
            className={`mt-1 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-extrabold text-xs transition cursor-pointer shadow-lg ${
              exceptionPreview.isException
                ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 hover:brightness-110'
                : 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 hover:brightness-110'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>
              {exceptionPreview.isException
                ? 'Gửi yêu cầu NGOẠI LỆ'
                : 'Gửi đăng ký chờ Trưởng nhóm duyệt'}
            </span>
          </button>
        </form>

        {/* Right List: 2-Stage Approval Queue */}
        <div className="lg:col-span-8 glass-card rounded-xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Status Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#08122b] border border-sky-800/60 rounded-lg">
              {(
                [
                  { id: 'ALL', label: `Tất cả (${statusCounts.all})` },
                  {
                    id: 'pending',
                    label: `Chờ Trưởng nhóm (${statusCounts.pending})`,
                  },
                  {
                    id: 'pending_admin',
                    label: `Chờ Admin Trang (${statusCounts.pending_admin})`,
                  },
                  { id: 'approved', label: `Đã duyệt (${statusCounts.approved})` },
                  { id: 'rejected', label: `Từ chối (${statusCounts.rejected})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    filterStatus === tab.id
                      ? tab.id === 'pending'
                        ? 'bg-amber-500 text-slate-950'
                        : tab.id === 'pending_admin'
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm nhân viên..."
                  className="bg-[#08122b] border border-sky-700/60 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400 w-36"
                />
              </div>
              <select
                value={filterGroup}
                onChange={(e) =>
                  setFilterGroup(e.target.value as GroupCode | 'ALL')
                }
                className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2 py-1.5 text-xs text-white"
              >
                <option value="ALL">Tất cả nhóm</option>
                {EMPLOYEE_GROUPS.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.code} ({g.leaderName})
                  </option>
                ))}
              </select>
              <select
                value={filterVendor}
                onChange={(e) =>
                  setFilterVendor(e.target.value as VendorCode | 'ALL')
                }
                className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2 py-1.5 text-xs text-white"
              >
                <option value="ALL">Tất cả Vendor</option>
                {VENDORS.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#091533] border-b border-sky-800/70 text-sky-300 text-[11px] uppercase">
                  <th className="py-2 px-2.5 font-bold">Nhân viên / Nhóm</th>
                  <th className="py-2 px-2.5 font-bold">Chặng & Giờ</th>
                  <th className="py-2 px-2.5 font-bold">Tiến trình duyệt</th>
                  <th className="py-2 px-2.5 font-bold text-right">
                    Thao tác duyệt
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-900/50">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-400">
                      Không có đăng ký vãng lai nào khớp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => {
                    const leaderName = getLeaderByGroup(b.groupCode);
                    const isMatchingLeader =
                      currentSession.groupCode === b.groupCode;
                    const isAdmin = Boolean(currentSession.isAdmin);

                    return (
                      <tr key={b.id} className="hover:bg-sky-950/50 transition">
                        <td className="py-2.5 px-2.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-white">
                              {b.employeeName}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-cyan-300">
                              {b.employeeCode}
                            </span>
                            <span className="text-[11px] font-bold text-indigo-300">
                              · {b.groupCode}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[240px]">
                            {b.department} · {b.note}
                          </div>
                          {b.isException && (
                            <div className="text-[10px] text-amber-300 font-semibold mt-0.5 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>{b.exceptionReasons.join(' · ')}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <div
                            className={`font-bold ${
                              b.direction === 'inter-vendor'
                                ? 'text-amber-300'
                                : 'text-white'
                            }`}
                          >
                            {formatRouteText(b)}
                          </div>
                          <div
                            className={`text-[11px] font-bold font-mono-tabular ${
                              b.isOutsideSchedule
                                ? 'text-amber-300'
                                : b.direction === 'go'
                                  ? 'text-emerald-300'
                                  : 'text-purple-300'
                            }`}
                          >
                            {b.tripTime}
                            {b.isOutsideSchedule ? ' (Ngoài giờ)' : ''}
                          </div>
                        </td>

                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          {b.status === 'pending' && (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Chờ {leaderName} duyệt</span>
                              </span>
                              {b.isException && (
                                <div className="text-[10px] text-cyan-300">
                                  Sau đó chờ Admin Trang đồng ý
                                </div>
                              )}
                            </div>
                          )}
                          {b.status === 'pending_admin' && (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Chờ Admin Trang đồng ý</span>
                              </span>
                              <div className="text-[10px] text-emerald-300">
                                ✓ {b.leaderApprovedBy || `Trưởng nhóm ${leaderName}`} đã duyệt
                              </div>
                            </div>
                          )}
                          {b.status === 'approved' && (
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 font-bold ${
                                  b.isException || b.isExceptionApproval
                                    ? 'text-cyan-300'
                                    : 'text-emerald-300'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {b.isException || b.isExceptionApproval
                                    ? 'Đã duyệt ngoại lệ'
                                    : 'Đã duyệt'}
                                </span>
                              </span>
                              <div className="text-[10px] text-slate-400">
                                {b.adminApprovedBy
                                  ? `${b.leaderApprovedBy || ''} + ${b.adminApprovedBy}`
                                  : `Bởi ${b.approvedBy || `Trưởng nhóm ${leaderName}`}`}
                              </div>
                            </div>
                          )}
                          {b.status === 'rejected' && (
                            <div>
                              <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Từ chối</span>
                              </span>
                              <div className="text-[10px] text-slate-400">
                                {b.rejectionReason || `Bởi ${b.approvedBy}`}
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {/* Stage 1: Pending Group Leader */}
                            {b.status === 'pending' &&
                              (isMatchingLeader ? (
                                <>
                                  {b.isException && isAdmin ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onLeaderApprove(
                                          b.id,
                                          `Trưởng nhóm ${leaderName}`,
                                          true,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[11px] font-extrabold transition cursor-pointer"
                                    >
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                      <span>Duyệt &amp; Đồng ý (Admin)</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onLeaderApprove(
                                          b.id,
                                          `Trưởng nhóm ${leaderName}`,
                                          false,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold transition cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>
                                        {b.isException
                                          ? 'Duyệt (Chuyển Admin)'
                                          : 'Phê duyệt'}
                                      </span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onReject(
                                        b.id,
                                        `Trưởng nhóm ${leaderName}`,
                                        `Từ chối bởi Trưởng nhóm ${leaderName}`,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[11px] font-bold transition cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Từ chối</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSwitchRole(getLeaderRoleForGroup(b.groupCode))
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#08122b] border border-amber-500/50 hover:border-cyan-400 text-amber-200 text-[11px] font-semibold transition cursor-pointer"
                                >
                                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Quyền {leaderName} để duyệt</span>
                                </button>
                              ))}

                            {/* Stage 2: Pending Admin Trang Consent */}
                            {b.status === 'pending_admin' &&
                              (isAdmin ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onAdminApprove(b.id, 'Admin điều xe Trang')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[11px] font-extrabold transition cursor-pointer"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Admin đồng ý</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onReject(
                                        b.id,
                                        'Admin điều xe Trang',
                                        'Admin điều xe không đồng ý ngoại lệ',
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[11px] font-bold transition cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Từ chối</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onSwitchRole('leader-EQM')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#08122b] border border-cyan-500/50 hover:border-cyan-300 text-cyan-200 text-[11px] font-semibold transition cursor-pointer"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                                  <span>Quyền Admin Trang</span>
                                </button>
                              ))}

                            {b.status === 'approved' && (
                              <button
                                type="button"
                                onClick={() => onToggleCheckIn(b.id)}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold border transition cursor-pointer ${
                                  b.checkedIn
                                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                    : 'bg-[#08122b] border-sky-700/60 text-slate-300 hover:border-cyan-400'
                                }`}
                              >
                                {b.checkedIn ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>Đã lên xe</span>
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-3 h-3" />
                                    <span>Check-in</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              aria-label="Xóa yêu cầu"
                              onClick={() => onDelete(b.id)}
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
    </div>
  );
};

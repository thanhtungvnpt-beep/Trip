import React, { useState } from 'react';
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
  GroupCode,
  PassengerManifestItem,
  TripDirection,
  TripTime,
  UserRoleId,
  UserSession,
  VendorCode,
  VendorInfo,
} from '../types/booking';
import { formatVietnameseDate } from '../utils/bookingStats';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';

interface VendorDetailDrawerProps {
  vendor: VendorInfo;
  selectedDate: string;
  initialTripFilter: TripTime | 'ALL';
  manifestItems: PassengerManifestItem[];
  pendingBookings: AdHocBooking[];
  remainingSeats: number;
  currentSession: UserSession;
  onSwitchRole: (roleId: UserRoleId) => void;
  onClose: () => void;
  onToggleCheckIn: (item: PassengerManifestItem) => void;
  onDeleteAdHoc: (id: string) => void;
  onAddAdHoc: (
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
  onRejectAdHoc: (id: string, approverName: string) => void;
}

export const VendorDetailDrawer: React.FC<VendorDetailDrawerProps> = ({
  vendor,
  selectedDate,
  initialTripFilter,
  manifestItems,
  pendingBookings,
  remainingSeats,
  currentSession,
  onSwitchRole,
  onClose,
  onToggleCheckIn,
  onDeleteAdHoc,
  onAddAdHoc,
  onLeaderApprove,
  onAdminApprove,
  onRejectAdHoc,
}) => {
  const [tripFilter, setTripFilter] = useState<TripTime | 'ALL'>(initialTripFilter);
  const [showQuickForm, setShowQuickForm] = useState(false);

  const defaultDirection: TripDirection =
    initialTripFilter === '17:00' ||
    initialTripFilter === '18:00' ||
    initialTripFilter === '20:00'
      ? 'return'
      : 'go';

  const [employeeName, setEmployeeName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [groupCode, setGroupCode] = useState<GroupCode>(
    currentSession.groupCode || 'QC',
  );
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [direction, setDirection] = useState<TripDirection>(defaultDirection);
  const [destVendor, setDestVendor] = useState<VendorCode>(
    VENDORS.find((v) => v.code !== vendor.code)?.code || 'KHV',
  );
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [tripTime, setTripTime] = useState<TripTime>(
    initialTripFilter !== 'ALL' ? initialTripFilter : '13:05',
  );
  const [customTime, setCustomTime] = useState('10:30');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filteredItems = manifestItems.filter((item) =>
    tripFilter === 'ALL' ? true : item.tripTime === tripFilter,
  );

  const filteredPending = pendingBookings.filter((item) =>
    tripFilter === 'ALL' ? true : item.tripTime === tripFilter,
  );

  const effectiveTime = isCustomTime ? customTime : tripTime;
  const exceptionPreview = evaluateException(direction, effectiveTime);

  const handleDirectionChange = (nextDir: TripDirection) => {
    setDirection(nextDir);
    if (nextDir === 'go') {
      setIsCustomTime(false);
      setTripTime('13:05');
    } else if (nextDir === 'return') {
      setIsCustomTime(false);
      setTripTime('17:00');
    } else {
      setIsCustomTime(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName.trim() || !employeeCode.trim()) {
      setErrorMsg('Vui lòng nhập họ tên và mã nhân viên SEV.');
      return;
    }
    if (direction === 'inter-vendor' && destVendor === vendor.code) {
      setErrorMsg('Vendor điểm đến phải khác Vendor hiện tại.');
      return;
    }

    const exc = evaluateException(direction, effectiveTime);

    onAddAdHoc({
      date: selectedDate,
      employeeName: employeeName.trim(),
      employeeCode: employeeCode.trim().toUpperCase(),
      groupCode,
      department: department.trim() || `${groupCode} - Công tác`,
      phone: phone.trim() || '0980000000',
      originVendorCode: direction === 'inter-vendor' ? vendor.code : undefined,
      vendorCode: direction === 'inter-vendor' ? destVendor : vendor.code,
      direction,
      tripTime: effectiveTime,
      isOutsideSchedule: exc.isOutsideSchedule,
      isException: exc.isException,
      exceptionReasons: exc.exceptionReasons,
      note:
        note.trim() ||
        (exc.isException ? 'Đăng ký ngoại lệ từ Roadmap' : 'Đăng ký nhanh từ Roadmap'),
    });

    setEmployeeName('');
    setEmployeeCode('');
    setDepartment('');
    setPhone('');
    setNote('');
    setErrorMsg('');
    setShowQuickForm(false);
    setTripFilter('ALL');
  };

  const getLeaderRoleForGroup = (g: GroupCode): UserRoleId => {
    if (g === 'QC') return 'leader-QC';
    if (g === 'EQM') return 'leader-EQM';
    return 'leader-HHP';
  };

  const tripTabs: Array<{ value: TripTime | 'ALL'; label: string }> = [
    { value: 'ALL', label: `Tất cả (${manifestItems.length})` },
    { value: '08:05', label: 'Đi 08:05' },
    { value: '13:05', label: 'Đi 13:05' },
    { value: '17:00', label: 'Về 17:00' },
    { value: '18:00', label: 'Về 18:00' },
    { value: '20:00', label: 'Về 20:00' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-[#0a1636] border-l border-cyan-500/40 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-[#08122b] border-b border-sky-800/60 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold text-white tracking-wide">
                {vendor.code}
              </span>
              <span className="text-xs text-sky-300 font-medium">
                ({vendor.fullName})
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {vendor.routeId === 'route-1' ? 'Lộ trình 1' : 'Lộ trình 2'} ·{' '}
              {formatVietnameseDate(selectedDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowQuickForm((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Đăng ký vãng lai</span>
            </button>
            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-sky-900/50 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Trip Filter Tabs */}
        <div className="px-5 py-2.5 bg-[#0c1b3e] border-b border-sky-800/50 flex items-center gap-1.5 overflow-x-auto">
          {tripTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setTripFilter(tab.value)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                tripFilter === tab.value
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-[#08122b] text-slate-300 hover:text-white border border-sky-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Quick Ad-Hoc Form */}
        {showQuickForm && (
          <form
            onSubmit={handleSubmit}
            className="px-5 py-3.5 bg-[#0f224d] border-b border-cyan-500/40 space-y-2.5 overflow-y-auto max-h-[60vh]"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
                Gửi đăng ký vãng lai — {vendor.code}
              </h4>
              <span className="text-[11px] text-emerald-300 font-semibold font-mono-tabular">
                Còn trống {Math.max(0, remainingSeats)} chỗ
              </span>
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] text-sky-200 mb-1">
                  Nhóm nhân viên *
                </label>
                <select
                  value={groupCode}
                  onChange={(e) => setGroupCode(e.target.value as GroupCode)}
                  className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  {EMPLOYEE_GROUPS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.code} — Trưởng nhóm {g.leaderName} duyệt
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-sky-200 mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="VD: Nguyễn Văn B"
                  className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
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
                  placeholder="VD: SEV-3812"
                  className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] text-sky-200 mb-1">
                  Loại lộ trình
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDirectionChange('go')}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      direction === 'go'
                        ? 'bg-sky-600 border-cyan-400 text-white'
                        : 'bg-[#08122b] border-sky-800 text-slate-300'
                    }`}
                  >
                    SEV ➔ {vendor.code}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectionChange('return')}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      direction === 'return'
                        ? 'bg-purple-600 border-purple-400 text-white'
                        : 'bg-[#08122b] border-sky-800 text-slate-300'
                    }`}
                  >
                    {vendor.code} ➔ SEV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectionChange('inter-vendor')}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      direction === 'inter-vendor'
                        ? 'bg-amber-500 border-amber-300 text-slate-950'
                        : 'bg-[#08122b] border-amber-500/40 text-amber-200'
                    }`}
                  >
                    Vendor ➔ Vendor
                  </button>
                </div>
              </div>

              {direction === 'inter-vendor' && (
                <div className="col-span-2">
                  <label className="block text-[11px] text-amber-200 mb-1">
                    Từ {vendor.code} đến Vendor *
                  </label>
                  <select
                    value={destVendor}
                    onChange={(e) => setDestVendor(e.target.value as VendorCode)}
                    className="w-full bg-[#08122b] border border-amber-500/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    {VENDORS.filter((v) => v.code !== vendor.code).map((v) => (
                      <option key={v.code} value={v.code}>
                        {v.code} — {v.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-sky-200">Giờ chuyến</label>
                  <button
                    type="button"
                    onClick={() => setIsCustomTime((v) => !v)}
                    className="text-[10px] text-amber-300 underline cursor-pointer"
                  >
                    {isCustomTime ? 'Giờ chuẩn' : 'Ngoài giờ'}
                  </button>
                </div>
                {isCustomTime ? (
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="w-full bg-[#08122b] border border-amber-500/60 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono-tabular"
                  />
                ) : (
                  <select
                    value={tripTime}
                    onChange={(e) => setTripTime(e.target.value)}
                    className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono-tabular"
                  >
                    {direction === 'go' &&
                      STANDARD_GO_TIMES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    {direction === 'return' &&
                      STANDARD_RETURN_TIMES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    {direction === 'inter-vendor' &&
                      [...STANDARD_GO_TIMES, ...STANDARD_RETURN_TIMES].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ),
                      )}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-[11px] text-sky-200 mb-1">
                  Bộ phận
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder={`${groupCode} - QA`}
                  className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Ghi chú công việc
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Kiểm tra lô hàng IQC..."
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            {exceptionPreview.isException && (
              <div className="bg-amber-950/55 border border-amber-400/60 rounded-lg px-2.5 py-1.5 text-[11px] text-amber-200 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  Ngoại lệ: cần Trưởng nhóm {getLeaderByGroup(groupCode)} duyệt + Admin Trang đồng ý.
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowQuickForm(false)}
                className="px-3 py-1.5 rounded-lg border border-sky-700/60 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {exceptionPreview.isException
                  ? 'Gửi yêu cầu ngoại lệ'
                  : `Gửi chờ ${getLeaderByGroup(groupCode)} duyệt`}
              </button>
            </div>
          </form>
        )}

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Pending Leader / Admin Approval Section */}
          {filteredPending.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Chờ phê duyệt ({filteredPending.length})</span>
              </div>
              {filteredPending.map((req) => {
                const leaderName = getLeaderByGroup(req.groupCode);
                const isMatchingLeader = currentSession.groupCode === req.groupCode;
                const isAdmin = Boolean(currentSession.isAdmin);
                const routeStr =
                  req.direction === 'inter-vendor'
                    ? `${req.originVendorCode} ➔ ${req.vendorCode}`
                    : req.direction === 'go'
                      ? `SEV ➔ ${req.vendorCode}`
                      : `${req.vendorCode} ➔ SEV`;

                return (
                  <div
                    key={req.id}
                    className="bg-amber-950/30 border border-amber-500/45 rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">
                          {req.employeeName}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-cyan-300">
                          {req.employeeCode}
                        </span>
                        <span className="text-[11px] font-bold text-amber-300">
                          · {req.groupCode}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        <strong className="text-amber-200">{routeStr}</strong> ·{' '}
                        <span className="font-mono-tabular">{req.tripTime}</span> ·{' '}
                        {req.status === 'pending_admin'
                          ? `✓ ${leaderName} đã duyệt, chờ Admin Trang`
                          : `Chờ ${leaderName} duyệt`}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {req.status === 'pending' &&
                        (isMatchingLeader ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onLeaderApprove(
                                  req.id,
                                  `Trưởng nhóm ${leaderName}`,
                                  req.isException && isAdmin,
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg text-slate-950 text-[11px] font-bold cursor-pointer ${
                                req.isException && isAdmin
                                  ? 'bg-cyan-400 hover:bg-cyan-300'
                                  : 'bg-emerald-500 hover:bg-emerald-400'
                              }`}
                            >
                              {req.isException && isAdmin
                                ? 'Duyệt & Đồng ý'
                                : req.isException
                                  ? 'Duyệt (Chuyển Admin)'
                                  : 'Duyệt'}
                            </button>
                            <button
                              type="button"
                              aria-label="Từ chối"
                              onClick={() =>
                                onRejectAdHoc(req.id, `Trưởng nhóm ${leaderName}`)
                              }
                              className="p-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 hover:bg-rose-900 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onSwitchRole(getLeaderRoleForGroup(req.groupCode))
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#08122b] border border-amber-500/50 text-amber-200 text-[11px] font-semibold cursor-pointer hover:border-cyan-400"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>Quyền {leaderName}</span>
                          </button>
                        ))}

                      {req.status === 'pending_admin' &&
                        (isAdmin ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onAdminApprove(req.id, 'Admin điều xe Trang')
                              }
                              className="px-2.5 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[11px] font-bold cursor-pointer"
                            >
                              Admin đồng ý
                            </button>
                            <button
                              type="button"
                              aria-label="Từ chối"
                              onClick={() =>
                                onRejectAdHoc(req.id, 'Admin điều xe Trang')
                              }
                              className="p-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 hover:bg-rose-900 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSwitchRole('leader-EQM')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#08122b] border border-cyan-500/50 text-cyan-200 text-[11px] font-semibold cursor-pointer"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>Quyền Admin Trang</span>
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Confirmed Passengers */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
              Danh sách đã xác nhận ({filteredItems.length})
            </div>

            {filteredItems.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-sky-800/70 rounded-xl">
                <Clock className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-300">
                  Chưa có lượt đã duyệt nào trong khung giờ này
                </p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0e1f48] border border-sky-700/50 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-cyan-400/50 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {item.employeeName}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-cyan-300">
                        {item.employeeCode}
                      </span>
                      <span className="text-[11px] font-bold text-indigo-300">
                        · {item.groupCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 flex-wrap">
                      <span
                        className={`font-bold font-mono-tabular ${
                          item.isException
                            ? 'text-amber-300'
                            : item.direction === 'go'
                              ? 'text-emerald-300'
                              : 'text-purple-300'
                        }`}
                      >
                        {item.direction === 'inter-vendor'
                          ? `${item.originVendorCode} ➔ ${item.vendorCode}`
                          : item.direction === 'go'
                            ? 'Đi'
                            : 'Về'}{' '}
                        {item.tripTime}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          item.isException
                            ? 'text-amber-300 font-semibold'
                            : item.bookingType === 'fixed'
                              ? 'text-emerald-400 font-semibold'
                              : 'text-sky-300 font-semibold'
                        }
                      >
                        {item.isException
                          ? 'Ngoại lệ'
                          : item.bookingType === 'fixed'
                            ? 'Cố định'
                            : 'Vãng lai'}
                      </span>
                      <span>·</span>
                      <span className="truncate max-w-[160px]">
                        {item.approvedOrRegisteredBy}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleCheckIn(item)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                        item.checkedIn
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                          : 'bg-[#08122b] border-sky-700/60 text-slate-300 hover:border-cyan-400 hover:text-white'
                      }`}
                    >
                      {item.checkedIn ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Đã lên xe</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Check-in</span>
                        </>
                      )}
                    </button>

                    {item.bookingType === 'adhoc' && (
                      <button
                        type="button"
                        aria-label="Hủy lượt đăng ký"
                        onClick={() => onDeleteAdHoc(item.sourceId)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

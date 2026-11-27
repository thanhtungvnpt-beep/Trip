import React, { useMemo, useState } from 'react';
import {
  EMPLOYEE_GROUPS,
  getLeaderByGroup,
  VENDORS,
} from '../data/seedData';
import {
  FixedRegistration,
  GroupCode,
  ReturnTripTime,
  RouteId,
  UserSession,
  VendorCode,
} from '../types/booking';
import {
  Plus,
  Search,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';

interface FixedRegistrationsViewProps {
  registrations: FixedRegistration[];
  currentSession: UserSession;
  onAdd: (reg: Omit<FixedRegistration, 'id'>) => void;
  onToggleActive: (id: string) => void;
  onUpdateReturnTime: (id: string, returnTime: ReturnTripTime | null) => void;
  onDelete: (id: string) => void;
}

export const FixedRegistrationsView: React.FC<FixedRegistrationsViewProps> = ({
  registrations,
  currentSession,
  onAdd,
  onToggleActive,
  onUpdateReturnTime,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupCode | 'ALL'>('ALL');
  const [routeFilter, setRouteFilter] = useState<RouteId | 'ALL'>('ALL');
  const [vendorFilter, setVendorFilter] = useState<VendorCode | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>(
    'ALL',
  );
  const [showAddForm, setShowAddForm] = useState(false);

  const [employeeName, setEmployeeName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [groupCode, setGroupCode] = useState<GroupCode>(
    currentSession.groupCode || 'QC',
  );
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [vendorCode, setVendorCode] = useState<VendorCode>('HJVN');
  const [returnTime, setReturnTime] = useState<ReturnTripTime | 'NONE'>('17:00');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  const vendorRouteMap = useMemo(
    () => new Map(VENDORS.map((v) => [v.code, v.routeId])),
    [],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((reg) => {
      const rRoute = vendorRouteMap.get(reg.vendorCode);
      if (groupFilter !== 'ALL' && reg.groupCode !== groupFilter) return false;
      if (routeFilter !== 'ALL' && rRoute !== routeFilter) return false;
      if (vendorFilter !== 'ALL' && reg.vendorCode !== vendorFilter) return false;
      if (statusFilter === 'ACTIVE' && !reg.active) return false;
      if (statusFilter === 'PAUSED' && reg.active) return false;
      if (q) {
        return (
          reg.employeeName.toLowerCase().includes(q) ||
          reg.employeeCode.toLowerCase().includes(q) ||
          reg.department.toLowerCase().includes(q) ||
          reg.vendorCode.toLowerCase().includes(q) ||
          reg.groupCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    registrations,
    search,
    groupFilter,
    routeFilter,
    vendorFilter,
    statusFilter,
    vendorRouteMap,
  ]);

  const activeTotal = registrations.filter((r) => r.active).length;

  const handleOpenForm = () => {
    if (!showAddForm && currentSession.groupCode) {
      setGroupCode(currentSession.groupCode);
    }
    setShowAddForm((v) => !v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName.trim() || !employeeCode.trim()) {
      setFormError('Vui lòng nhập đầy đủ họ tên và mã nhân viên SEV.');
      return;
    }

    const leaderName = getLeaderByGroup(groupCode);
    onAdd({
      employeeName: employeeName.trim(),
      employeeCode: employeeCode.trim().toUpperCase(),
      groupCode,
      registeredBy: `Trưởng nhóm ${leaderName}`,
      department: department.trim() || `${groupCode} - Hỗ trợ Vendor`,
      phone: phone.trim() || '0980000000',
      vendorCode,
      goTime: '08:05',
      returnTime: returnTime === 'NONE' ? null : returnTime,
      active: true,
      month: '2026-11',
      note: note.trim() || `Đăng ký cố định tháng 11 (${groupCode})`,
    });

    setEmployeeName('');
    setEmployeeCode('');
    setDepartment('');
    setPhone('');
    setNote('');
    setFormError('');
    setShowAddForm(false);
  };

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
      {/* Header Banner */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <span>Đăng ký cố định theo tháng — 3 Nhóm nhân viên (Tháng 11/2026)</span>
          </h2>
          <p className="text-xs text-sky-200/80 mt-0.5">
            Hàng tháng Trưởng nhóm (Loan · Trang · Thương) đăng ký danh sách nhân sự đi cố định 08:05 · Đang chạy{' '}
            <strong className="text-emerald-300 font-mono-tabular">
              {activeTotal}
            </strong>{' '}
            / {registrations.length} nhân sự
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenForm}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'Đóng biểu mẫu' : 'Trưởng nhóm đăng ký mới'}</span>
        </button>
      </div>

      {/* 3 Group Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {EMPLOYEE_GROUPS.map((grp) => {
          const groupRegs = registrations.filter((r) => r.groupCode === grp.code);
          const groupActive = groupRegs.filter((r) => r.active).length;
          const isSelected = groupFilter === grp.code;
          return (
            <button
              key={grp.code}
              type="button"
              onClick={() =>
                setGroupFilter((prev) => (prev === grp.code ? 'ALL' : grp.code))
              }
              className={`glass-card rounded-xl p-3 text-left transition cursor-pointer flex items-center justify-between gap-3 h-full ${
                isSelected
                  ? 'border-cyan-400 ring-2 ring-cyan-400/35'
                  : 'border-sky-500/40 hover:border-cyan-400/60'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-white">
                    {grp.name}
                  </span>
                  <span className="text-[11px] font-semibold text-cyan-300">
                    · Trưởng nhóm: {grp.leaderName}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {grp.description}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-black text-emerald-300 font-mono-tabular leading-none">
                  {groupActive}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  / {groupRegs.length} người
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-card rounded-xl p-4 border-cyan-400/50 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200 uppercase tracking-wider">
              <UserPlus className="w-4 h-4 text-cyan-400" />
              <span>Đăng ký suất xe cố định theo tháng (Chuyến đi 08:05)</span>
            </div>
            <span className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                Người đăng ký: Trưởng nhóm {getLeaderByGroup(groupCode)} ({groupCode})
              </span>
            </span>
          </div>

          {formError && (
            <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Nhóm & Trưởng nhóm *
              </label>
              <select
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value as GroupCode)}
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {EMPLOYEE_GROUPS.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.code} — Trưởng nhóm {g.leaderName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Họ và tên nhân viên *
              </label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="VD: Nguyễn Văn C"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Mã nhân viên SEV *
              </label>
              <input
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="VD: SEV-2950"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Vendor điểm đến
              </label>
              <select
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value as VendorCode)}
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {VENDORS.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.code} — {v.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Chuyến về mặc định
              </label>
              <select
                value={returnTime}
                onChange={(e) =>
                  setReturnTime(e.target.value as ReturnTripTime | 'NONE')
                }
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="17:00">17:00 (Vendor ➔ SEV)</option>
                <option value="18:00">18:00 (Vendor ➔ SEV)</option>
                <option value="20:00">20:00 (Vendor ➔ SEV)</option>
                <option value="NONE">Không đi xe về</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Bộ phận chi tiết
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder={`VD: ${groupCode} - IQC`}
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
            <div>
              <label className="block text-[11px] text-sky-200 mb-1">
                Ghi chú
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Hỗ trợ kiểm định dây chuyền"
                className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-lg border border-sky-700/60 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Lưu đăng ký cố định
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="glass-card rounded-xl p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, mã SEV, nhóm, bộ phận..."
            className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value as GroupCode | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
        >
          <option value="ALL">Tất cả 3 nhóm</option>
          {EMPLOYEE_GROUPS.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} (Trưởng nhóm {g.leaderName})
            </option>
          ))}
        </select>

        <select
          value={routeFilter}
          onChange={(e) => {
            setRouteFilter(e.target.value as RouteId | 'ALL');
            setVendorFilter('ALL');
          }}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
        >
          <option value="ALL">Tất cả lộ trình</option>
          <option value="route-1">Lộ trình 1 (HJVN, KHV, HS)</option>
          <option value="route-2">Lộ trình 2 (HJ, KT, DREAM, DAALL)</option>
        </select>

        <select
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value as VendorCode | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
        >
          <option value="ALL">Tất cả Vendor</option>
          {VENDORS.filter((v) =>
            routeFilter === 'ALL' ? true : v.routeId === routeFilter,
          ).map((v) => (
            <option key={v.code} value={v.code}>
              {v.code} ({v.fullName})
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 p-1 bg-[#08122b] border border-sky-800/60 rounded-lg">
          {(
            [
              { id: 'ALL', label: 'Tất cả' },
              { id: 'ACTIVE', label: 'Đang chạy' },
              { id: 'PAUSED', label: 'Tạm ngưng' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl overflow-hidden flex-1 flex flex-col min-h-[280px]">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#091533] border-b border-sky-800/70 text-sky-300 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-bold">Mã NV</th>
                <th className="py-2.5 px-3 font-bold">Họ và tên</th>
                <th className="py-2.5 px-3 font-bold">Nhóm / Trưởng nhóm</th>
                <th className="py-2.5 px-3 font-bold">Vendor</th>
                <th className="py-2.5 px-3 font-bold">Chuyến đi</th>
                <th className="py-2.5 px-3 font-bold">Chuyến về</th>
                <th className="py-2.5 px-3 font-bold">Trạng thái</th>
                <th className="py-2.5 px-3 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-900/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Không tìm thấy nhân sự cố định nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                filtered.map((reg) => (
                  <tr
                    key={reg.id}
                    className={`hover:bg-sky-950/50 transition ${
                      !reg.active ? 'opacity-55' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-cyan-300 whitespace-nowrap">
                      {reg.employeeCode}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-white">{reg.employeeName}</div>
                      <div className="text-[10px] text-slate-400">{reg.department}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-bold text-indigo-200">{reg.groupCode}</span>
                      <span className="text-slate-400 text-[11px] ml-1.5">
                        · {reg.registeredBy}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-bold text-white">{reg.vendorCode}</span>
                      <span className="text-slate-400 ml-1 text-[11px]">
                        ·{' '}
                        {vendorRouteMap.get(reg.vendorCode) === 'route-1'
                          ? 'LT1'
                          : 'LT2'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-emerald-300 whitespace-nowrap">
                      {reg.goTime}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <select
                        value={reg.returnTime || 'NONE'}
                        onChange={(e) =>
                          onUpdateReturnTime(
                            reg.id,
                            e.target.value === 'NONE'
                              ? null
                              : (e.target.value as ReturnTripTime),
                          )
                        }
                        className="bg-[#08122b] border border-sky-800 rounded px-2 py-1 text-xs font-mono-tabular text-purple-200 focus:outline-none focus:border-purple-400"
                      >
                        <option value="17:00">17:00</option>
                        <option value="18:00">18:00</option>
                        <option value="20:00">20:00</option>
                        <option value="NONE">Không đi về</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleActive(reg.id)}
                        className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                          reg.active ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {reg.active ? (
                          <>
                            <ToggleRight className="w-5 h-5 text-emerald-400" />
                            <span>Đang chạy</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-5 h-5 text-slate-500" />
                            <span>Tạm ngưng</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        aria-label="Xóa đăng ký"
                        onClick={() => onDelete(reg.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

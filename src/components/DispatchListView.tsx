import React, { useMemo, useState } from 'react';
import {
  EMPLOYEE_GROUPS,
  TRIP_SCHEDULES,
  VENDORS,
} from '../data/seedData';
import {
  AppSettings,
  BookingType,
  GroupCode,
  PassengerManifestItem,
  RouteId,
  TripTime,
  VendorCode,
} from '../types/booking';
import { formatVietnameseDate } from '../utils/bookingStats';
import {
  Bus,
  CheckCircle2,
  Download,
  ListChecks,
  Search,
  UserCheck,
} from 'lucide-react';

interface DispatchListViewProps {
  selectedDate: string;
  manifest: PassengerManifestItem[];
  settings: AppSettings;
  onToggleCheckIn: (item: PassengerManifestItem) => void;
}

export const DispatchListView: React.FC<DispatchListViewProps> = ({
  selectedDate,
  manifest,
  settings,
  onToggleCheckIn,
}) => {
  const [routeFilter, setRouteFilter] = useState<RouteId | 'ALL'>('ALL');
  const [tripFilter, setTripFilter] = useState<TripTime | 'ALL'>('ALL');
  const [vendorFilter, setVendorFilter] = useState<VendorCode | 'ALL'>('ALL');
  const [groupFilter, setGroupFilter] = useState<GroupCode | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<BookingType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return manifest.filter((item) => {
      if (routeFilter !== 'ALL' && item.routeId !== routeFilter) return false;
      if (tripFilter !== 'ALL' && item.tripTime !== tripFilter) return false;
      if (vendorFilter !== 'ALL' && item.vendorCode !== vendorFilter) return false;
      if (groupFilter !== 'ALL' && item.groupCode !== groupFilter) return false;
      if (typeFilter !== 'ALL' && item.bookingType !== typeFilter) return false;
      if (q) {
        return (
          item.employeeName.toLowerCase().includes(q) ||
          item.employeeCode.toLowerCase().includes(q) ||
          item.vendorCode.toLowerCase().includes(q) ||
          item.groupCode.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    manifest,
    routeFilter,
    tripFilter,
    vendorFilter,
    groupFilter,
    typeFilter,
    search,
  ]);

  const checkedInCount = filtered.filter((i) => i.checkedIn).length;

  const handleExportCsv = () => {
    const headers = [
      'Ngay',
      'LoTrinh',
      'Chieu',
      'GioChuyen',
      'Vendor',
      'Nhom',
      'LoaiDangKy',
      'MaNV',
      'HoTen',
      'NguoiDangKyHoacDuyet',
      'BoPhan',
      'DienThoai',
      'TrangThaiLenXe',
      'GhiChu',
    ];
    const rows = filtered.map((item) => [
      selectedDate,
      item.direction === 'inter-vendor'
        ? 'Ngoai le (Vendor -> Vendor)'
        : item.routeId === 'route-1'
          ? 'Lo trinh 1'
          : 'Lo trinh 2',
      item.direction === 'inter-vendor'
        ? `${item.originVendorCode} -> ${item.vendorCode}`
        : item.direction === 'go'
          ? 'Di'
          : 'Ve',
      item.tripTime,
      item.vendorCode,
      item.groupCode,
      item.isException
        ? 'Ngoai le'
        : item.bookingType === 'fixed'
          ? 'Co dinh'
          : 'Vang lai',
      item.employeeCode,
      item.employeeName,
      item.approvedOrRegisteredBy,
      item.department,
      item.phone,
      item.checkedIn ? 'Da len xe' : 'Cho len xe',
      item.note,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) =>
          r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `danh-sach-dieu-phoi-${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
      {/* Top Bar */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-cyan-400" />
            <span>
              Danh sách hành khách đã duyệt & Điều phối —{' '}
              {formatVietnameseDate(selectedDate)}
            </span>
          </h2>
          <p className="text-xs text-sky-200/80 mt-0.5">
            Tổng lượt lên xe:{' '}
            <strong className="text-white font-mono-tabular">{filtered.length}</strong> · Đã check-in:{' '}
            <strong className="text-emerald-300 font-mono-tabular">
              {checkedInCount} / {filtered.length}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer shadow-md"
        >
          <Download className="w-4 h-4" />
          <span>Xuất CSV điều phối</span>
        </button>
      </div>

      {/* Assigned Fleet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-[#0d204d] border border-cyan-500/40 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#2563eb] flex items-center justify-center text-white">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-white">
                Lộ trình 1: SEV ➔ HJVN ➔ KHV ➔ HS
              </div>
              <div className="text-[11px] text-sky-300 mt-0.5">
                Biển số:{' '}
                <strong className="text-white font-mono-tabular">
                  {settings.vehiclePlateRoute1}
                </strong>{' '}
                · Tài xế: <strong className="text-white">{settings.driverRoute1}</strong>
              </div>
            </div>
          </div>
          <div className="text-right font-mono-tabular">
            <div className="text-[11px] text-cyan-300">Lượt tuyến 1</div>
            <div className="text-sm font-black text-white">
              {manifest.filter((m) => m.routeId === 'route-1').length} lượt
            </div>
          </div>
        </div>

        <div className="bg-[#131b4d] border border-indigo-500/40 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#6366f1] flex items-center justify-center text-white">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-white">
                Lộ trình 2: SEV ➔ HJ ➔ KT ➔ DREAM ➔ DAALL
              </div>
              <div className="text-[11px] text-indigo-300 mt-0.5">
                Biển số:{' '}
                <strong className="text-white font-mono-tabular">
                  {settings.vehiclePlateRoute2}
                </strong>{' '}
                · Tài xế: <strong className="text-white">{settings.driverRoute2}</strong>
              </div>
            </div>
          </div>
          <div className="text-right font-mono-tabular">
            <div className="text-[11px] text-indigo-300">Lượt tuyến 2</div>
            <div className="text-sm font-black text-white">
              {manifest.filter((m) => m.routeId === 'route-2').length} lượt
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, mã SEV, nhóm..."
            className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value as GroupCode | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
        >
          <option value="ALL">Tất cả 3 nhóm</option>
          {EMPLOYEE_GROUPS.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} ({g.leaderName})
            </option>
          ))}
        </select>

        <select
          value={routeFilter}
          onChange={(e) => setRouteFilter(e.target.value as RouteId | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
        >
          <option value="ALL">Tất cả lộ trình</option>
          <option value="route-1">Lộ trình 1</option>
          <option value="route-2">Lộ trình 2</option>
        </select>

        <select
          value={tripFilter}
          onChange={(e) => setTripFilter(e.target.value as TripTime | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
        >
          <option value="ALL">Tất cả khung giờ</option>
          {TRIP_SCHEDULES.map((t) => (
            <option key={t.time} value={t.time}>
              {t.time} — {t.label}
            </option>
          ))}
        </select>

        <select
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value as VendorCode | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
        >
          <option value="ALL">Tất cả Vendor</option>
          {VENDORS.map((v) => (
            <option key={v.code} value={v.code}>
              {v.code}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as BookingType | 'ALL')}
          className="bg-[#08122b] border border-sky-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white"
        >
          <option value="ALL">Cố định & Vãng lai</option>
          <option value="fixed">Chỉ Cố định</option>
          <option value="adhoc">Chỉ Vãng lai</option>
        </select>
      </div>

      {/* Manifest Table */}
      <div className="glass-card rounded-xl overflow-hidden flex-1 flex flex-col min-h-[280px]">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#091533] border-b border-sky-800/70 text-sky-300 text-[11px] uppercase">
                <th className="py-2.5 px-3 font-bold">Chuyến</th>
                <th className="py-2.5 px-3 font-bold">Chặng / Vendor</th>
                <th className="py-2.5 px-3 font-bold">Nhóm</th>
                <th className="py-2.5 px-3 font-bold">Họ và tên</th>
                <th className="py-2.5 px-3 font-bold">Loại & Người duyệt</th>
                <th className="py-2.5 px-3 font-bold">Ghi chú</th>
                <th className="py-2.5 px-3 font-bold text-right">Điểm danh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-900/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Không có hành khách nào khớp điều kiện lọc.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-sky-950/50 transition">
                    <td className="py-2 px-3 whitespace-nowrap">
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
                          ? 'Ngoại lệ'
                          : item.direction === 'go'
                            ? 'Đi'
                            : 'Về'}{' '}
                        {item.tripTime}
                      </span>
                      <div className="text-[10px] text-slate-400">
                        {item.routeId === 'route-1' ? 'Lộ trình 1' : 'Lộ trình 2'}
                      </div>
                    </td>
                    <td className="py-2 px-3 font-bold text-cyan-300 whitespace-nowrap">
                      {item.direction === 'inter-vendor'
                        ? `${item.originVendorCode} ➔ ${item.vendorCode}`
                        : item.vendorCode}
                    </td>
                    <td className="py-2 px-3 font-bold text-indigo-200 whitespace-nowrap">
                      {item.groupCode}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <div className="font-semibold text-white">
                        {item.employeeName}{' '}
                        <span className="font-mono-tabular text-[11px] text-cyan-300 font-normal">
                          ({item.employeeCode})
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.department} · {item.phone}
                      </div>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <div
                        className={`font-bold ${
                          item.isException
                            ? 'text-amber-300'
                            : item.bookingType === 'fixed'
                              ? 'text-emerald-400'
                              : 'text-sky-300'
                        }`}
                      >
                        {item.isException
                          ? 'Ngoại lệ'
                          : item.bookingType === 'fixed'
                            ? 'Cố định'
                            : 'Vãng lai'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.approvedOrRegisteredBy}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-slate-300 max-w-[180px] truncate">
                      {item.note}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleCheckIn(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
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
                            <span>Chờ lên xe</span>
                          </>
                        )}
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

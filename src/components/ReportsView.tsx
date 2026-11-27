import React from 'react';
import { EMPLOYEE_GROUPS } from '../data/seedData';
import {
  AdHocBooking,
  DailyOverviewStats,
  FixedRegistration,
  VendorDayStats,
} from '../types/booking';
import {
  computeDailyOverview,
  computeVendorDayStats,
  formatVietnameseDate,
  isSunday,
  shiftDate,
} from '../utils/bookingStats';
import { BarChart3, Bus, TrendingUp, Users } from 'lucide-react';

interface ReportsViewProps {
  selectedDate: string;
  vendorStats: VendorDayStats[];
  overview: DailyOverviewStats;
  fixedRegistrations: FixedRegistration[];
  adHocBookings: AdHocBooking[];
  capacity: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  selectedDate,
  vendorStats,
  overview,
  fixedRegistrations,
  adHocBookings,
  capacity,
}) => {
  const sunday = isSunday(selectedDate);
  const route1TotalGo = vendorStats
    .filter((v) => v.vendor.routeId === 'route-1')
    .reduce((s, v) => s + v.totalGo, 0);
  const route2TotalGo = vendorStats
    .filter((v) => v.vendor.routeId === 'route-2')
    .reduce((s, v) => s + v.totalGo, 0);

  const tripDistribution = [
    {
      label: 'Chuyến 1 – Đi 08:05',
      count: overview.go0805Total,
      color: 'from-emerald-500 to-emerald-400',
    },
    {
      label: 'Chuyến 2 – Đi 13:05',
      count: overview.go1305Total,
      color: 'from-cyan-500 to-sky-400',
    },
    {
      label: 'Chuyến 3 – Về 17:00',
      count: overview.ret1700Total,
      color: 'from-purple-500 to-indigo-400',
    },
    {
      label: 'Chuyến 4 – Về 18:00',
      count: overview.ret1800Total,
      color: 'from-violet-500 to-purple-400',
    },
    {
      label: 'Chuyến 5 – Về 20:00',
      count: overview.ret2000Total,
      color: 'from-fuchsia-500 to-purple-400',
    },
  ];

  const maxTripCount = Math.max(1, ...tripDistribution.map((t) => t.count));

  const groupStats = EMPLOYEE_GROUPS.map((grp) => {
    const fixedActive = sunday
      ? 0
      : fixedRegistrations.filter((r) => r.active && r.groupCode === grp.code)
          .length;
    const dayAdHoc = adHocBookings.filter(
      (b) => b.date === selectedDate && b.groupCode === grp.code,
    );
    const adHocApprovedGo = dayAdHoc.filter(
      (b) => b.status === 'approved' && b.direction === 'go',
    ).length;
    const pendingCount = dayAdHoc.filter((b) => b.status === 'pending').length;
    return {
      ...grp,
      fixedActive,
      adHocApprovedGo,
      pendingCount,
      totalGo: fixedActive + adHocApprovedGo,
    };
  });

  const rollingDays = [-2, -1, 0, 1, 2].map((delta) => {
    const d = shiftDate(selectedDate, delta);
    const vStats = computeVendorDayStats(d, fixedRegistrations, adHocBookings);
    const ov = computeDailyOverview(vStats, capacity);
    return {
      date: d,
      label: formatVietnameseDate(d),
      goTotal: ov.totalGoRegistered,
      retTotal: ov.totalReturnRegistered,
      percent: ov.utilizationPercent,
    };
  });

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
      {/* Title Banner */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>
              Báo cáo & Thống kê vận hành — {formatVietnameseDate(selectedDate)}
            </span>
          </h2>
          <p className="text-xs text-sky-200/80 mt-0.5">
            Phân tích tải trọng 5 chuyến/ngày, 3 nhóm (QC · EQM · HHP) và tỷ lệ lấp đầy ghế
          </p>
        </div>
      </div>

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
        <div className="glass-card rounded-xl p-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sky-300 font-semibold">
            <span>Tổng lượt đi đã duyệt</span>
            <Bus className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white font-mono-tabular">
            {overview.totalGoRegistered} / {overview.capacity}
          </div>
          <div className="text-[11px] text-emerald-300 mt-1 font-semibold">
            Công suất {overview.utilizationPercent}% · Còn{' '}
            {Math.max(0, overview.capacity - overview.totalGoRegistered)} ghế trống
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sky-300 font-semibold">
            <span>Cơ cấu Cố định / Vãng lai (Đi)</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white font-mono-tabular">
            {overview.go0805Fixed}{' '}
            <span className="text-slate-400 text-base">/</span>{' '}
            <span className="text-cyan-300">
              {overview.go0805AdHoc + overview.go1305AdHoc}
            </span>
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            {overview.totalGoRegistered > 0
              ? Math.round((overview.go0805Fixed / overview.totalGoRegistered) * 100)
              : 0}
            % đăng ký cố định theo tháng
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sky-300 font-semibold">
            <span>Lộ trình 1 vs Lộ trình 2</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white font-mono-tabular">
            {route1TotalGo} <span className="text-slate-400 text-base">vs</span>{' '}
            <span className="text-indigo-300">{route2TotalGo}</span>
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            Lộ trình 1 (3 Vendor) · Lộ trình 2 (4 Vendor)
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sky-300 font-semibold">
            <span>Tổng lượt về (3 chuyến tối)</span>
            <Bus className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-purple-200 font-mono-tabular">
            {overview.totalReturnRegistered} lượt
          </div>
          <div className="text-[11px] text-purple-300 mt-1 font-mono-tabular">
            17:00 ({overview.ret1700Total}) · 18:00 ({overview.ret1800Total}) · 20:00 (
            {overview.ret2000Total})
          </div>
        </div>
      </div>

      {/* 3 Groups Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {groupStats.map((g) => (
          <div key={g.code} className="glass-card rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-extrabold text-white">
                  {g.name} · Trưởng nhóm {g.leaderName}
                </div>
                <div className="text-[11px] text-slate-400">{g.description}</div>
              </div>
              <div className="text-lg font-black text-cyan-300 font-mono-tabular">
                {g.totalGo} lượt
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-sky-800/60 font-mono-tabular">
              <span className="text-emerald-300">Cố định: {g.fixedActive}</span>
              <span className="text-sky-300">Vãng lai duyệt: {g.adHocApprovedGo}</span>
              <span
                className={
                  g.pendingCount > 0 ? 'text-amber-300 font-bold' : 'text-slate-400'
                }
              >
                Chờ duyệt: {g.pendingCount}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* 5-Trip Load Distribution */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Phân bổ hành khách theo 5 chuyến trong ngày
          </h3>
          <div className="space-y-3">
            {tripDistribution.map((item) => {
              const widthPct = Math.round((item.count / maxTripCount) * 100);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{item.label}</span>
                    <span className="font-mono-tabular font-bold text-white">
                      {item.count} lượt
                    </span>
                  </div>
                  <div className="w-full bg-[#08122b] rounded-full h-2.5 overflow-hidden border border-sky-800/60">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vendor Load Breakdown */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Chi tiết lượt đi & về theo 7 Vendor
          </h3>
          <div className="space-y-2.5">
            {vendorStats.map((stat) => {
              const total = stat.totalGo;
              const fixedPct = total > 0 ? (stat.go0805Fixed / total) * 100 : 0;
              const adHocPct = total > 0 ? 100 - fixedPct : 0;
              return (
                <div key={stat.vendor.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white w-14">
                        {stat.vendor.code}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {stat.vendor.fullName}
                      </span>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-200">
                      Đi: <strong className="text-cyan-300">{stat.totalGo}</strong> · Về:{' '}
                      <strong className="text-purple-300">{stat.totalReturn}</strong>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-[#08122b] rounded-full overflow-hidden flex border border-sky-800/50">
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${fixedPct}%` }}
                      title={`Cố định: ${stat.go0805Fixed}`}
                    />
                    <div
                      className="bg-sky-400 h-full"
                      style={{ width: `${adHocPct}%` }}
                      title={`Vãng lai: ${stat.go0805AdHoc + stat.go1305AdHoc}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-300 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              Cố định (08:05)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
              Vãng lai đã duyệt (08:05 & 13:05)
            </span>
          </div>
        </div>
      </div>

      {/* 5-day rolling summary */}
      <div className="glass-card rounded-xl p-4">
        <h3 className="text-xs font-bold text-cyan-200 uppercase tracking-wider mb-3">
          Đối chiếu công suất 5 ngày lân cận
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {rollingDays.map((day) => {
            const isCurrent = day.date === selectedDate;
            return (
              <div
                key={day.date}
                className={`rounded-xl p-3 border ${
                  isCurrent
                    ? 'bg-[#12295c] border-cyan-400/70'
                    : 'bg-[#08122b] border-sky-800/60'
                }`}
              >
                <div className="text-[11px] font-bold text-sky-200 truncate">
                  {day.label}
                </div>
                <div className="mt-1.5 text-lg font-black text-white font-mono-tabular">
                  {day.goTotal} chỗ ({day.percent}%)
                </div>
                <div className="text-[11px] text-purple-300 mt-0.5 font-mono-tabular">
                  Chuyến về: {day.retTotal} lượt
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ROUTES, TRIP_SCHEDULES } from '../data/seedData';
import {
  DailyOverviewStats,
  GroupCode,
  RouteId,
  TripTime,
  VendorCode,
  VendorDayStats,
} from '../types/booking';
import { isSunday } from '../utils/bookingStats';
import {
  AlertTriangle,
  Bus,
  Calendar,
  Clock,
  Factory,
  Moon,
  ShieldAlert,
  Sun,
  User,
  Users,
} from 'lucide-react';

interface RoadmapDashboardProps {
  selectedDate: string;
  vendorStats: VendorDayStats[];
  overview: DailyOverviewStats;
  pendingCountByGroup: Record<GroupCode, number>;
  pendingAdminCount: number;
  onOpenVendorDrawer: (vendorCode: VendorCode, tripFilter: TripTime | 'ALL') => void;
  onQuickBookClick: () => void;
}

export const RoadmapDashboard: React.FC<RoadmapDashboardProps> = ({
  selectedDate,
  vendorStats,
  overview,
  pendingCountByGroup,
  pendingAdminCount,
  onOpenVendorDrawer,
  onQuickBookClick,
}) => {
  const [selectedRoute, setSelectedRoute] = useState<RouteId | 'ALL'>('ALL');
  const [highlightedTrip, setHighlightedTrip] = useState<TripTime | null>(null);

  const route1Vendors = vendorStats.filter((v) => v.vendor.routeId === 'route-1');
  const route2Vendors = vendorStats.filter((v) => v.vendor.routeId === 'route-2');
  const sunday = isSunday(selectedDate);

  const toggleRouteFilter = (routeId: RouteId) => {
    setSelectedRoute((prev) => (prev === routeId ? 'ALL' : routeId));
  };

  const toggleTripHighlight = (time: TripTime) => {
    setHighlightedTrip((prev) => (prev === time ? null : time));
  };

  const progressBarColor =
    overview.utilizationPercent >= 95
      ? 'from-rose-500 to-red-400 shadow-[0_0_8px_#f43f5e]'
      : overview.utilizationPercent >= 85
        ? 'from-emerald-500 to-green-400 shadow-[0_0_8px_#10b981]'
        : 'from-cyan-500 to-emerald-400 shadow-[0_0_8px_#06b6d4]';

  const renderVendorCard = (stat: VendorDayStats) => {
    const { vendor } = stat;
    const isRoute1 = vendor.routeId === 'route-1';

    return (
      <article
        key={vendor.code}
        className={`glass-card rounded-xl p-2.5 border ${
          isRoute1 ? 'border-sky-500/50' : 'border-indigo-500/45'
        } flex flex-col justify-between h-full min-h-[196px] transition duration-200 hover:border-cyan-400/75`}
      >
        {/* Uniform Card Header */}
        <button
          type="button"
          onClick={() => onOpenVendorDrawer(vendor.code, highlightedTrip || 'ALL')}
          className="w-full h-9 shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-sky-700/40 text-left group cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Factory
              className={`w-4 h-4 shrink-0 transition ${
                isRoute1
                  ? 'text-sky-400 group-hover:text-cyan-300'
                  : 'text-indigo-400 group-hover:text-cyan-300'
              }`}
            />
            <div className="flex items-baseline gap-1 min-w-0 truncate">
              <span className="text-sm font-extrabold text-white tracking-wide group-hover:text-cyan-200 transition shrink-0">
                {vendor.code}
              </span>
              <span className="text-[11px] text-sky-300/90 font-medium truncate">
                ({vendor.fullName})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {stat.approvedExceptionCount > 0 && (
              <span
                title={`${stat.approvedExceptionCount} lượt ngoại lệ đã duyệt`}
                className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-200 bg-amber-950/80 border border-amber-400/40 px-1.5 py-0.5 rounded-md whitespace-nowrap"
              >
                <AlertTriangle className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                <span className="font-mono-tabular">+{stat.approvedExceptionCount} NL</span>
              </span>
            )}
            <div className="flex items-center gap-1 text-[11px] text-sky-100 bg-sky-950/85 px-2 py-0.5 border border-sky-400/40 font-bold rounded-full shrink-0 whitespace-nowrap">
              <Users className="w-3 h-3 text-sky-300 shrink-0" />
              <span>
                Tổng:{' '}
                <strong className="text-white font-extrabold font-mono-tabular">
                  {stat.totalGo}
                </strong>
              </span>
            </div>
          </div>
        </button>

        {/* Card Content: Equal Two Columns (Đi vs Về) */}
        <div className="grid grid-cols-2 gap-2 mt-2 flex-1 min-h-0">
          {/* Đi (SEV -> Vendor) */}
          <div className="rounded-lg overflow-hidden border border-sky-400/40 bg-slate-900/50 flex flex-col h-full min-w-0">
            <div className="h-6 shrink-0 bg-[#1e40af] text-center text-[11px] font-bold text-white px-1.5 flex items-center justify-center gap-1 leading-none">
              <span className="text-cyan-300 shrink-0">➔</span>
              <span className="truncate">Đi (SEV ➔ {vendor.code})</span>
            </div>
            <div className="p-1.5 grid grid-cols-2 gap-1.5 bg-[#dbeafe] flex-1 text-slate-900 font-semibold min-h-0">
              {/* 08:05 slot */}
              <button
                type="button"
                onClick={() => onOpenVendorDrawer(vendor.code, '08:05')}
                className={`bg-[#bbf7d0] hover:bg-[#a7f3d0] rounded p-1.5 flex flex-col justify-between h-full min-w-0 shadow-sm text-left transition cursor-pointer ${
                  highlightedTrip === '08:05'
                    ? 'ring-2 ring-emerald-600'
                    : ''
                }`}
              >
                <div className="font-extrabold text-center text-xs pb-1 text-emerald-950 border-b border-emerald-300/80 font-mono-tabular w-full leading-none">
                  08:05
                </div>
                <div className="my-auto py-1 space-y-1 font-bold text-[10px] text-slate-800 w-full">
                  <div className="flex items-center justify-between text-emerald-900 leading-none gap-1">
                    <span className="truncate">Cố định</span>
                    <span className="font-black text-xs font-mono-tabular text-emerald-950 shrink-0">
                      {stat.go0805Fixed}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sky-900 leading-none gap-1">
                    <span className="truncate">Vãng lai</span>
                    <span className="font-black text-xs font-mono-tabular text-sky-950 shrink-0">
                      {stat.go0805AdHoc}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-black text-[11px] pt-1 text-slate-900 border-t border-emerald-300/80 leading-none w-full">
                  <span>Tổng</span>
                  <span className="text-xs font-mono-tabular font-black">
                    {stat.go0805Total}
                  </span>
                </div>
              </button>

              {/* 13:05 slot */}
              <button
                type="button"
                onClick={() => onOpenVendorDrawer(vendor.code, '13:05')}
                className={`bg-[#bae6fd] hover:bg-[#93c5fd]/75 rounded p-1.5 flex flex-col justify-between h-full min-w-0 shadow-sm text-left transition cursor-pointer ${
                  highlightedTrip === '13:05'
                    ? 'ring-2 ring-sky-600'
                    : ''
                }`}
              >
                <div className="font-extrabold text-center text-xs pb-1 text-sky-950 border-b border-sky-300/80 font-mono-tabular w-full leading-none">
                  13:05
                </div>
                <div className="my-auto py-1 space-y-1 font-bold text-[10px] text-slate-800 w-full">
                  <div className="flex items-center justify-between text-slate-400 opacity-65 leading-none gap-1">
                    <span className="truncate">Cố định</span>
                    <span className="font-bold text-xs font-mono-tabular text-slate-400 shrink-0">
                      -
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sky-900 leading-none gap-1">
                    <span className="truncate">Vãng lai</span>
                    <span className="font-black text-xs font-mono-tabular text-sky-950 shrink-0">
                      {stat.go1305AdHoc}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-black text-[11px] pt-1 text-slate-900 border-t border-sky-300/80 leading-none w-full">
                  <span>Tổng</span>
                  <span className="text-xs font-mono-tabular font-black">
                    {stat.go1305Total}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Về (Vendor -> SEV) */}
          <div className="rounded-lg overflow-hidden border border-purple-400/40 bg-slate-900/50 flex flex-col h-full min-w-0">
            <div className="h-6 shrink-0 bg-[#5b21b6] text-center text-[11px] font-bold text-white px-1.5 flex items-center justify-center gap-1 leading-none">
              <Moon className="w-3 h-3 text-purple-200 shrink-0" />
              <span className="truncate">Về ({vendor.code} ➔ SEV)</span>
            </div>
            <div className="p-1.5 flex flex-col justify-between bg-[#ede9fe] flex-1 text-slate-900 min-h-0">
              <div className="grid grid-cols-3 gap-1 flex-1 items-stretch min-h-0">
                {(
                  [
                    { time: '17:00', count: stat.ret1700 },
                    { time: '18:00', count: stat.ret1800 },
                    { time: '20:00', count: stat.ret2000 },
                  ] as const
                ).map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => onOpenVendorDrawer(vendor.code, slot.time)}
                    className={`text-center flex flex-col justify-between h-full min-w-0 py-1 px-0.5 rounded bg-white/45 hover:bg-purple-200/80 transition cursor-pointer ${
                      highlightedTrip === slot.time
                        ? 'bg-purple-300/90 ring-1 ring-purple-700'
                        : ''
                    }`}
                  >
                    <div className="font-extrabold text-[11px] pb-1 text-purple-950 border-b border-purple-300/80 font-mono-tabular leading-none">
                      {slot.time}
                    </div>
                    <div className="flex items-center justify-center gap-0.5 font-black text-xs text-purple-950 my-auto py-1 font-mono-tabular">
                      <User className="w-2.5 h-2.5 text-purple-700 shrink-0" />
                      <span>{slot.count}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between font-black text-[11px] pt-1 px-1 mt-1 text-purple-950 border-t border-purple-300/80 leading-none">
                <span>Tổng về</span>
                <span className="text-xs font-mono-tabular font-black">
                  {stat.totalReturn}
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  const totalPending =
    pendingCountByGroup.QC + pendingCountByGroup.EQM + pendingCountByGroup.HHP;

  return (
    <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto pr-0.5">
      {sunday && (
        <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl px-4 py-2 text-xs text-amber-200 flex items-center justify-between shrink-0">
          <span>
            Ngày Chủ Nhật không chạy lịch xe cố định theo tháng. Chỉ hiển thị các lượt đăng ký vãng lai (nếu có).
          </span>
        </div>
      )}

      {(totalPending > 0 || pendingAdminCount > 0 || overview.approvedExceptionsTotal > 0) && (
        <div className="bg-amber-950/45 border border-amber-400/45 rounded-xl px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-amber-200">
            {totalPending > 0 && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  Chờ Trưởng nhóm:{' '}
                  <strong className="text-white font-mono-tabular">
                    {totalPending}
                  </strong>{' '}
                  (QC – Loan:{' '}
                  <strong className="font-mono-tabular text-amber-100">
                    {pendingCountByGroup.QC}
                  </strong>{' '}
                  · EQM – Trang:{' '}
                  <strong className="font-mono-tabular text-amber-100">
                    {pendingCountByGroup.EQM}
                  </strong>{' '}
                  · HHP – Thương:{' '}
                  <strong className="font-mono-tabular text-amber-100">
                    {pendingCountByGroup.HHP}
                  </strong>
                  )
                </span>
              </span>
            )}
            {pendingAdminCount > 0 && (
              <span className="flex items-center gap-1.5 text-fuchsia-200 bg-fuchsia-950/60 border border-fuchsia-400/40 px-2 py-0.5 rounded-lg">
                <ShieldAlert className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                <span>
                  Chờ Admin Trang đồng ý ngoại lệ:{' '}
                  <strong className="text-white font-mono-tabular">
                    {pendingAdminCount}
                  </strong>
                </span>
              </span>
            )}
            {overview.approvedExceptionsTotal > 0 && (
              <span className="flex items-center gap-1 text-emerald-200 bg-emerald-950/50 border border-emerald-400/40 px-2 py-0.5 rounded-lg">
                <AlertTriangle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>
                  Ngoại lệ đã duyệt:{' '}
                  <strong className="text-white font-mono-tabular">
                    {overview.approvedExceptionsTotal}
                  </strong>
                </span>
              </span>
            )}
          </div>
          {(totalPending > 0 || pendingAdminCount > 0) && (
            <button
              type="button"
              onClick={onQuickBookClick}
              className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] transition cursor-pointer whitespace-nowrap"
            >
              Xem &amp; Phê duyệt ngay
            </button>
          )}
        </div>
      )}

      {/* Top Row: Route Headers (Lộ trình 1 & Lộ trình 2) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-2.5 shrink-0">
        {ROUTES.map((route) => {
          const isSelected = selectedRoute === route.id;
          const isCyan = route.accentColor === 'cyan';
          return (
            <button
              key={route.id}
              type="button"
              onClick={() => toggleRouteFilter(route.id)}
              className={`w-full h-[50px] text-left flex items-center rounded-xl px-3.5 py-2 transition cursor-pointer ${
                isCyan
                  ? `bg-[#0d204d] border ${
                      isSelected
                        ? 'border-cyan-300 ring-2 ring-cyan-400/40'
                        : 'border-cyan-400/50 hover:border-cyan-300'
                    } shadow-[0_0_12px_rgba(0,180,255,0.2)]`
                  : `bg-[#131b4d] border ${
                      isSelected
                        ? 'border-indigo-300 ring-2 ring-indigo-400/40'
                        : 'border-indigo-400/50 hover:border-indigo-300'
                    } shadow-[0_0_12px_rgba(99,102,241,0.2)]`
              }`}
            >
              <div
                className={`flex items-center gap-2 ${
                  isCyan ? 'bg-[#2563eb]' : 'bg-[#6366f1]'
                } text-white px-3.5 py-1.5 rounded-lg text-sm font-bold shadow-md shrink-0 whitespace-nowrap`}
              >
                <Bus className="w-4 h-4 shrink-0" />
                <span>{route.name}</span>
              </div>
              <div className="ml-4 font-extrabold tracking-wider text-sm md:text-base text-white flex items-center gap-2 truncate">
                {route.stops.map((stop, idx) => (
                  <React.Fragment key={stop}>
                    <span>{stop}</span>
                    {idx < route.stops.length - 1 && (
                      <span
                        className={`${
                          isCyan ? 'text-cyan-400' : 'text-indigo-400'
                        } font-bold`}
                      >
                        ➔
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </button>
          );
        })}
      </section>

      {/* Second Row: Daily 5-Trip Timeline Badges (All Equal Size) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setHighlightedTrip(null)}
          className="h-[70px] flex items-center justify-center gap-2 bg-[#0e1f48] border border-cyan-500/40 hover:border-cyan-400 rounded-xl px-2.5 py-2 text-xs font-bold text-cyan-200 shadow-sm text-center cursor-pointer transition"
        >
          <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="leading-tight">
            {highlightedTrip ? 'Bỏ lọc giờ chuyến' : 'Lịch 5 chuyến / ngày'}
          </span>
        </button>

        {TRIP_SCHEDULES.map((trip) => {
          const isHighlighted = highlightedTrip === trip.time;
          const colorClasses =
            trip.time === '08:05'
              ? 'from-[#064e3b] to-[#043327] border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.3)] text-emerald-300'
              : trip.time === '13:05'
                ? 'from-[#0c4a6e] to-[#082f49] border-cyan-400/60 shadow-[0_0_12px_rgba(6,182,212,0.3)] text-cyan-300'
                : 'from-[#4c1d95] to-[#2e1065] border-purple-400/60 shadow-[0_0_12px_rgba(168,85,247,0.3)] text-purple-200';

          return (
            <button
              key={trip.time}
              type="button"
              onClick={() => toggleTripHighlight(trip.time)}
              className={`h-[70px] flex flex-col items-center justify-center bg-gradient-to-b ${colorClasses} border rounded-xl p-1.5 cursor-pointer transition ${
                isHighlighted
                  ? 'ring-2 ring-cyan-300 scale-[1.02]'
                  : 'hover:brightness-110'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold leading-none whitespace-nowrap">
                {trip.isDaytime ? (
                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-indigo-200 shrink-0" />
                )}
                <span>{trip.label}</span>
              </div>
              <div className="text-base font-extrabold text-white tracking-wide leading-none my-1 font-mono-tabular">
                {trip.time}
              </div>
              <div className="text-[10px] opacity-90 font-medium leading-none whitespace-nowrap">
                ({trip.directionText})
              </div>
            </button>
          );
        })}
      </section>

      {/* Vendor Cards Area: Uniform Row Heights */}
      <div className="flex-1 flex flex-col gap-2.5 min-h-0">
        {(selectedRoute === 'ALL' || selectedRoute === 'route-1') && (
          <section className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-2.5 items-stretch">
            {route1Vendors.map((stat) => renderVendorCard(stat))}
          </section>
        )}

        {(selectedRoute === 'ALL' || selectedRoute === 'route-2') && (
          <section className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 items-stretch">
            {route2Vendors.map((stat) => renderVendorCard(stat))}
          </section>
        )}
      </div>

      {/* Bottom Summary Footer Bar (Uniform 54px Height) */}
      <footer className="mt-auto grid grid-cols-2 md:grid-cols-6 xl:grid-cols-12 gap-2 pt-0.5 shrink-0">
        {/* Summary Title Capsule */}
        <div className="col-span-2 md:col-span-2 xl:col-span-2 h-[54px] flex items-center justify-center gap-2 bg-[#0e1f48] border border-cyan-400/40 rounded-xl px-2 py-1.5 text-white font-bold text-xs shadow-md">
          <Users className="w-5 h-5 text-cyan-300 shrink-0" />
          <div className="leading-tight text-center">
            <div className="tracking-wide">Tổng quan</div>
            <div className="text-[10px] text-cyan-300 font-medium">trong ngày</div>
          </div>
        </div>

        {/* Chuyến đi 08:05 Detail Capsule */}
        <div className="col-span-2 md:col-span-2 xl:col-span-2 h-[54px] bg-[#0f2347] border border-emerald-400/50 rounded-xl px-2 py-1.5 flex flex-col justify-center text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-300 leading-none">
            <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Chuyến đi 08:05</span>
          </div>
          <div className="text-[11px] text-slate-200 font-medium mt-1 leading-tight whitespace-nowrap">
            Cố định:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.go0805Fixed}
            </span>{' '}
            | Vãng lai:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.go0805AdHoc}
            </span>{' '}
            | Tổng:{' '}
            <span className="font-black text-emerald-300 text-xs font-mono-tabular">
              {overview.go0805Total}
            </span>
          </div>
        </div>

        {/* Chuyến đi 13:05 Detail Capsule */}
        <div className="col-span-2 md:col-span-2 xl:col-span-2 h-[54px] bg-[#0f2347] border border-sky-400/50 rounded-xl px-2 py-1.5 flex flex-col justify-center text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-300 leading-none">
            <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Chuyến đi 13:05</span>
          </div>
          <div className="text-[11px] text-slate-200 font-medium mt-1 leading-tight whitespace-nowrap">
            Vãng lai:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.go1305AdHoc}
            </span>{' '}
            | Tổng:{' '}
            <span className="font-black text-sky-300 text-xs font-mono-tabular">
              {overview.go1305Total}
            </span>
          </div>
        </div>

        {/* Về 17:00 Capsule */}
        <div className="col-span-1 md:col-span-2 xl:col-span-1 h-[54px] bg-[#171c47] border border-purple-400/50 rounded-xl px-1 py-1.5 flex flex-col justify-center text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-purple-300 leading-none whitespace-nowrap">
            <Moon className="w-3 h-3 text-purple-300 shrink-0" />
            <span>Về 17:00</span>
          </div>
          <div className="text-[11px] text-slate-200 font-medium mt-1 leading-tight whitespace-nowrap">
            Tổng:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.ret1700Total}
            </span>
          </div>
        </div>

        {/* Về 18:00 Capsule */}
        <div className="col-span-1 md:col-span-2 xl:col-span-1 h-[54px] bg-[#171c47] border border-purple-400/50 rounded-xl px-1 py-1.5 flex flex-col justify-center text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-purple-300 leading-none whitespace-nowrap">
            <Moon className="w-3 h-3 text-purple-300 shrink-0" />
            <span>Về 18:00</span>
          </div>
          <div className="text-[11px] text-slate-200 font-medium mt-1 leading-tight whitespace-nowrap">
            Tổng:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.ret1800Total}
            </span>
          </div>
        </div>

        {/* Về 20:00 Capsule */}
        <div className="col-span-2 md:col-span-2 xl:col-span-1 h-[54px] bg-[#171c47] border border-purple-400/50 rounded-xl px-1 py-1.5 flex flex-col justify-center text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-purple-300 leading-none whitespace-nowrap">
            <Moon className="w-3 h-3 text-purple-300 shrink-0" />
            <span>Về 20:00</span>
          </div>
          <div className="text-[11px] text-slate-200 font-medium mt-1 leading-tight whitespace-nowrap">
            Tổng:{' '}
            <span className="font-black text-white text-xs font-mono-tabular">
              {overview.ret2000Total}
            </span>
          </div>
        </div>

        {/* Capacity Utilization Capsule with Progress Bar */}
        <div className="col-span-2 md:col-span-6 xl:col-span-3 h-[54px] bg-[#0d204a] border border-cyan-400/60 rounded-xl px-3 py-1.5 flex items-center justify-between gap-3 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow-md">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 flex flex-col justify-center min-w-0">
            <div className="flex items-center justify-between leading-none gap-2">
              <span className="text-[11px] font-semibold text-sky-200 truncate">
                Tổng đăng ký
              </span>
              <span className="text-xs font-extrabold text-white font-mono-tabular whitespace-nowrap">
                {overview.totalGoRegistered} / {overview.capacity} chỗ
              </span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 mt-1 overflow-hidden border border-emerald-500/40">
              <div
                className={`bg-gradient-to-r ${progressBarColor} h-full rounded-full transition-all duration-300`}
                style={{ width: `${Math.min(100, overview.utilizationPercent)}%` }}
              />
            </div>
          </div>
          <div className="text-base font-black text-emerald-400 shrink-0 font-mono-tabular">
            {overview.utilizationPercent}%
          </div>
        </div>
      </footer>
    </div>
  );
};

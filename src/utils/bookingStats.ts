import { VENDORS } from '../data/seedData';
import {
  AdHocBooking,
  DailyOverviewStats,
  FixedRegistration,
  PassengerManifestItem,
  TripTime,
  VendorCode,
  VendorDayStats,
} from '../types/booking';

const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

export function formatVietnameseDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  const dayName = WEEKDAYS_VI[dateObj.getDay()];
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}/${y}`;
}

export function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  dateObj.setDate(dateObj.getDate() + deltaDays);
  const ny = dateObj.getFullYear();
  const nm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const nd = String(dateObj.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function isSunday(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return dateObj.getDay() === 0;
}

export function computeVendorDayStats(
  dateStr: string,
  fixedRegistrations: FixedRegistration[],
  adHocBookings: AdHocBooking[],
): VendorDayStats[] {
  const sunday = isSunday(dateStr);
  const activeFixed = sunday
    ? []
    : fixedRegistrations.filter((r) => r.active);
  const approvedDayAdHoc = adHocBookings.filter(
    (b) => b.date === dateStr && b.status === 'approved',
  );

  return VENDORS.map((vendor) => {
    const vFixed = activeFixed.filter((r) => r.vendorCode === vendor.code);
    const vAdHoc = approvedDayAdHoc.filter(
      (b) => b.vendorCode === vendor.code || b.originVendorCode === vendor.code,
    );

    const go0805Fixed = vFixed.length;
    const go0805AdHoc = vAdHoc.filter(
      (b) => b.direction === 'go' && b.tripTime === '08:05',
    ).length;
    const go0805Total = go0805Fixed + go0805AdHoc;

    const go1305AdHoc = vAdHoc.filter(
      (b) => b.direction === 'go' && b.tripTime === '13:05',
    ).length;
    const go1305Total = go1305AdHoc;

    const totalGo = go0805Total + go1305Total;

    const ret1700 =
      vFixed.filter((r) => r.returnTime === '17:00').length +
      vAdHoc.filter((b) => b.direction === 'return' && b.tripTime === '17:00')
        .length;

    const ret1800 =
      vFixed.filter((r) => r.returnTime === '18:00').length +
      vAdHoc.filter((b) => b.direction === 'return' && b.tripTime === '18:00')
        .length;

    const ret2000 =
      vFixed.filter((r) => r.returnTime === '20:00').length +
      vAdHoc.filter((b) => b.direction === 'return' && b.tripTime === '20:00')
        .length;

    const totalReturn = ret1700 + ret1800 + ret2000;

    const approvedExceptionCount = vAdHoc.filter((b) => b.isException).length;

    return {
      vendor,
      go0805Fixed,
      go0805AdHoc,
      go0805Total,
      go1305AdHoc,
      go1305Total,
      totalGo,
      ret1700,
      ret1800,
      ret2000,
      totalReturn,
      approvedExceptionCount,
    };
  });
}

export function computeDailyOverview(
  vendorStats: VendorDayStats[],
  capacity: number,
  approvedDayAdHoc?: AdHocBooking[],
): DailyOverviewStats {
  const go0805Fixed = vendorStats.reduce((s, v) => s + v.go0805Fixed, 0);
  const go0805AdHoc = vendorStats.reduce((s, v) => s + v.go0805AdHoc, 0);
  const go0805Total = go0805Fixed + go0805AdHoc;

  const go1305AdHoc = vendorStats.reduce((s, v) => s + v.go1305AdHoc, 0);
  const go1305Total = go1305AdHoc;

  const ret1700Total = vendorStats.reduce((s, v) => s + v.ret1700, 0);
  const ret1800Total = vendorStats.reduce((s, v) => s + v.ret1800, 0);
  const ret2000Total = vendorStats.reduce((s, v) => s + v.ret2000, 0);

  const approvedExceptionsTotal = approvedDayAdHoc
    ? approvedDayAdHoc.filter((b) => b.status === 'approved' && b.isException)
        .length
    : 0;

  const totalGoRegistered = go0805Total + go1305Total;
  const totalReturnRegistered = ret1700Total + ret1800Total + ret2000Total;

  const safeCap = Math.max(1, capacity);
  const utilizationPercent = Math.round((totalGoRegistered / safeCap) * 100);

  return {
    go0805Fixed,
    go0805AdHoc,
    go0805Total,
    go1305AdHoc,
    go1305Total,
    ret1700Total,
    ret1800Total,
    ret2000Total,
    approvedExceptionsTotal,
    totalGoRegistered,
    totalReturnRegistered,
    capacity: safeCap,
    utilizationPercent,
  };
}

export function buildPassengerManifest(
  dateStr: string,
  fixedRegistrations: FixedRegistration[],
  adHocBookings: AdHocBooking[],
  fixedCheckInMap: Record<string, boolean>,
  filterVendor?: VendorCode | 'ALL',
  filterTrip?: TripTime | 'ALL',
): PassengerManifestItem[] {
  const sunday = isSunday(dateStr);
  const vendorRouteMap = new Map(VENDORS.map((v) => [v.code, v.routeId]));
  const items: PassengerManifestItem[] = [];

  if (!sunday) {
    for (const reg of fixedRegistrations) {
      if (!reg.active) continue;
      if (filterVendor && filterVendor !== 'ALL' && reg.vendorCode !== filterVendor)
        continue;

      const routeId = vendorRouteMap.get(reg.vendorCode) || 'route-1';

      if (!filterTrip || filterTrip === 'ALL' || filterTrip === '08:05') {
        const key = `${dateStr}__${reg.id}__08:05`;
        items.push({
          id: key,
          sourceId: reg.id,
          bookingType: 'fixed',
          employeeName: reg.employeeName,
          employeeCode: reg.employeeCode,
          groupCode: reg.groupCode,
          approvedOrRegisteredBy: reg.registeredBy,
          department: reg.department,
          phone: reg.phone,
          vendorCode: reg.vendorCode,
          routeId,
          direction: 'go',
          tripTime: '08:05',
          isException: false,
          exceptionReasons: [],
          checkedIn: Boolean(fixedCheckInMap[key]),
          note: reg.note,
        });
      }

      if (
        reg.returnTime &&
        (!filterTrip || filterTrip === 'ALL' || filterTrip === reg.returnTime)
      ) {
        const key = `${dateStr}__${reg.id}__${reg.returnTime}`;
        items.push({
          id: key,
          sourceId: reg.id,
          bookingType: 'fixed',
          employeeName: reg.employeeName,
          employeeCode: reg.employeeCode,
          groupCode: reg.groupCode,
          approvedOrRegisteredBy: reg.registeredBy,
          department: reg.department,
          phone: reg.phone,
          vendorCode: reg.vendorCode,
          routeId,
          direction: 'return',
          tripTime: reg.returnTime,
          isException: false,
          exceptionReasons: [],
          checkedIn: Boolean(fixedCheckInMap[key]),
          note: reg.note,
        });
      }
    }
  }

  for (const booking of adHocBookings) {
    if (booking.date !== dateStr) continue;
    if (booking.status !== 'approved') continue;
    if (
      filterVendor &&
      filterVendor !== 'ALL' &&
      booking.vendorCode !== filterVendor &&
      booking.originVendorCode !== filterVendor
    )
      continue;
    if (filterTrip && filterTrip !== 'ALL' && booking.tripTime !== filterTrip)
      continue;

    const routeId = vendorRouteMap.get(booking.vendorCode) || 'route-1';
    const approverLabel = booking.adminApprovedBy
      ? `${booking.leaderApprovedBy || ''} + ${booking.adminApprovedBy}`
      : booking.approvedBy || 'Chờ duyệt';

    items.push({
      id: `adhoc__${booking.id}`,
      sourceId: booking.id,
      bookingType: 'adhoc',
      employeeName: booking.employeeName,
      employeeCode: booking.employeeCode,
      groupCode: booking.groupCode,
      approvedOrRegisteredBy: approverLabel,
      department: booking.department,
      phone: booking.phone,
      vendorCode: booking.vendorCode,
      originVendorCode: booking.originVendorCode,
      routeId,
      direction: booking.direction,
      tripTime: booking.tripTime,
      isException: booking.isException,
      exceptionReasons: booking.exceptionReasons,
      checkedIn: booking.checkedIn,
      note: booking.note,
    });
  }

  return items.sort((a, b) => {
    if (a.tripTime !== b.tripTime) return a.tripTime.localeCompare(b.tripTime);
    if (a.vendorCode !== b.vendorCode)
      return a.vendorCode.localeCompare(b.vendorCode);
    return a.employeeName.localeCompare(b.employeeName);
  });
}

export type RouteId = 'route-1' | 'route-2';

export type VendorCode = 'HJVN' | 'KHV' | 'HS' | 'HJ' | 'KT' | 'DREAM' | 'DAALL';

export type GroupCode = 'QC' | 'EQM' | 'HHP';

export type ApprovalStatus =
  | 'pending'
  | 'pending_admin'
  | 'approved'
  | 'rejected';

export type UserRoleId =
  | 'coordinator'
  | 'leader-QC'
  | 'leader-EQM'
  | 'leader-HHP'
  | 'employee';

export interface UserSession {
  roleId: UserRoleId;
  displayName: string;
  roleTitle: string;
  groupCode?: GroupCode;
  isAdmin?: boolean;
}

export interface GroupInfo {
  code: GroupCode;
  name: string;
  leaderName: string;
  description: string;
}

export type GoTripTime = '08:05' | '13:05';
export type ReturnTripTime = '17:00' | '18:00' | '20:00';
export type StandardTripTime = GoTripTime | ReturnTripTime;
export type TripTime = string; // Standard ('08:05'...'20:00') or custom outside-hours ('10:30', '21:30', etc.)

export type TripDirection = 'go' | 'return' | 'inter-vendor';
export type BookingType = 'fixed' | 'adhoc';

export type NavTab =
  | 'roadmap'
  | 'fixed'
  | 'adhoc'
  | 'dispatch'
  | 'reports'
  | 'settings';

export interface RouteInfo {
  id: RouteId;
  name: string;
  stops: string[];
  accentColor: 'cyan' | 'indigo';
}

export interface VendorInfo {
  code: VendorCode;
  fullName: string;
  routeId: RouteId;
  stopOrder: number;
}

export interface TripScheduleMeta {
  time: StandardTripTime;
  label: string;
  direction: 'go' | 'return';
  directionText: string;
  isDaytime: boolean;
}

export interface FixedRegistration {
  id: string;
  employeeName: string;
  employeeCode: string;
  groupCode: GroupCode;
  registeredBy: string;
  department: string;
  phone: string;
  vendorCode: VendorCode;
  goTime: '08:05';
  returnTime: ReturnTripTime | null;
  active: boolean;
  month: string; // e.g., '2026-11'
  note: string;
}

export interface AdHocBooking {
  id: string;
  date: string; // YYYY-MM-DD
  employeeName: string;
  employeeCode: string;
  groupCode: GroupCode;
  department: string;
  phone: string;
  vendorCode: VendorCode; // Destination vendor (or vendor for SEV->Vendor / Vendor->SEV)
  originVendorCode?: VendorCode; // Present when direction === 'inter-vendor' (Vendor -> Vendor)
  direction: TripDirection;
  tripTime: TripTime;
  isOutsideSchedule: boolean;
  isException: boolean;
  exceptionReasons: string[];
  status: ApprovalStatus;
  leaderApprovedBy?: string;
  leaderApprovedAt?: string;
  adminApprovedBy?: string;
  adminApprovedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  isExceptionApproval?: boolean;
  rejectionReason?: string;
  checkedIn: boolean;
  note: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  severity: 'info' | 'warning' | 'success';
}

export interface AppSettings {
  busCapacity: number;
  vehiclePlateRoute1: string;
  vehiclePlateRoute2: string;
  driverRoute1: string;
  driverRoute2: string;
  cutoffMinutes: number;
  coordinatorName: string;
  coordinatorRole: string;
}

export interface VendorDayStats {
  vendor: VendorInfo;
  go0805Fixed: number;
  go0805AdHoc: number;
  go0805Total: number;
  go1305AdHoc: number;
  go1305Total: number;
  totalGo: number;
  ret1700: number;
  ret1800: number;
  ret2000: number;
  totalReturn: number;
  approvedExceptionCount: number;
}

export interface DailyOverviewStats {
  go0805Fixed: number;
  go0805AdHoc: number;
  go0805Total: number;
  go1305AdHoc: number;
  go1305Total: number;
  ret1700Total: number;
  ret1800Total: number;
  ret2000Total: number;
  approvedExceptionsTotal: number;
  totalGoRegistered: number;
  totalReturnRegistered: number;
  capacity: number;
  utilizationPercent: number;
}

export interface PassengerManifestItem {
  id: string;
  sourceId: string;
  bookingType: BookingType;
  employeeName: string;
  employeeCode: string;
  groupCode: GroupCode;
  approvedOrRegisteredBy: string;
  department: string;
  phone: string;
  vendorCode: VendorCode;
  originVendorCode?: VendorCode;
  routeId: RouteId;
  direction: TripDirection;
  tripTime: TripTime;
  isException: boolean;
  exceptionReasons: string[];
  checkedIn: boolean;
  note: string;
}

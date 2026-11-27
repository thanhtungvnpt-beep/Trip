import React, { useEffect, useRef, useState } from 'react';
import { USER_SESSIONS } from '../data/seedData';
import {
  AppNotification,
  AppSettings,
  NavTab,
  UserRoleId,
  UserSession,
} from '../types/booking';
import { formatVietnameseDate, shiftDate } from '../utils/bookingStats';
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';

interface TopHeaderProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onToggleRead: (id: string) => void;
  settings: AppSettings;
  currentSession: UserSession;
  onSwitchRole: (roleId: UserRoleId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  selectedDate,
  onChangeDate,
  notifications,
  onMarkAllRead,
  onToggleRead,
  settings,
  currentSession,
  onSwitchRole,
  onNavigate,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setShowDatePicker(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName =
    currentSession.roleId === 'coordinator'
      ? settings.coordinatorName
      : currentSession.displayName;
  const displayRole =
    currentSession.roleId === 'coordinator'
      ? settings.coordinatorRole
      : currentSession.roleTitle;

  return (
    <header className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2 mb-2 bg-[#091533]/90 rounded-xl border border-sky-600/30 shadow-lg backdrop-blur-md relative z-30">
      {/* Brand Info */}
      <button
        type="button"
        onClick={() => onNavigate('roadmap')}
        className="flex items-center space-x-3 text-left group focus:outline-none cursor-pointer"
      >
        <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-sky-400 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.6)] shrink-0 group-hover:scale-105 transition-transform">
          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg md:text-2xl font-extrabold tracking-wide text-white uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] whitespace-nowrap">
            VENDOR TRIP BOOKING PRO
          </h1>
          <p className="text-xs md:text-[13px] text-sky-200/90 font-medium">
            Quản lý đăng ký xe Vendor – 2 Lộ trình | 5 Chuyến/ngày (Đi: 08:05, 13:05 | Về: 17:00, 18:00, 20:00)
          </p>
        </div>
      </button>

      {/* Date selector, Notifications & User Profile / Role Switcher */}
      <div className="flex items-center space-x-3 shrink-0">
        {/* Date Selector Capsule */}
        <div className="relative" ref={dateRef}>
          <div className="flex items-center bg-[#11234f] border border-cyan-500/40 px-2.5 py-1.5 rounded-full text-xs font-semibold text-cyan-100 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
            <button
              type="button"
              aria-label="Ngày trước"
              onClick={() => onChangeDate(shiftDate(selectedDate, -1))}
              className="hover:text-cyan-300 p-0.5 rounded-full hover:bg-cyan-500/15 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowDatePicker((prev) => !prev)}
              className="flex items-center mx-2 gap-1.5 hover:text-white transition whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="font-mono-tabular">{formatVietnameseDate(selectedDate)}</span>
            </button>
            <button
              type="button"
              aria-label="Ngày tiếp theo"
              onClick={() => onChangeDate(shiftDate(selectedDate, 1))}
              className="hover:text-cyan-300 p-0.5 rounded-full hover:bg-cyan-500/15 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {showDatePicker && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0d1d42] border border-cyan-500/40 rounded-xl shadow-2xl p-3 z-50">
              <label className="block text-[11px] font-semibold text-sky-300 mb-1.5">
                Chọn ngày điều phối
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    onChangeDate(e.target.value);
                    setShowDatePicker(false);
                  }
                }}
                className="w-full bg-[#08122b] border border-sky-500/40 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onChangeDate('2026-11-30');
                    setShowDatePicker(false);
                  }}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-semibold transition cursor-pointer"
                >
                  Ngày mặc định (30/11)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            aria-label="Thông báo điều phối"
            onClick={() => setShowNotifs((prev) => !prev)}
            className="relative cursor-pointer bg-[#11234f] p-2 rounded-full border border-sky-500/30 hover:border-cyan-400 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Bell className="w-5 h-5 text-sky-200" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold rounded-full w-4 h-4 flex items-center justify-center text-[10px] ring-2 ring-slate-900 font-mono-tabular">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0c1b3e] border border-cyan-500/40 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#091533] border-b border-sky-800/60">
                <span className="text-xs font-bold text-white">
                  Thông báo ({unreadCount} mới)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200 font-semibold cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Đọc tất cả</span>
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-sky-900/50">
                {notifications.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onToggleRead(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 transition hover:bg-sky-900/30 cursor-pointer ${
                      item.read ? 'opacity-65' : 'bg-sky-950/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          item.severity === 'warning'
                            ? 'text-amber-300'
                            : item.severity === 'success'
                              ? 'text-emerald-300'
                              : 'text-cyan-300'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono-tabular shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      {item.message}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Role Switcher */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            className="flex items-center space-x-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-[#11234f]/80 border border-sky-500/30 hover:border-cyan-400/70 transition cursor-pointer"
          >
            <div
              className={`w-8 h-8 rounded-full bg-slate-200 text-slate-900 flex items-center justify-center font-bold text-sm shrink-0 ${
                currentSession.isAdmin
                  ? 'ring-2 ring-amber-400'
                  : 'ring-2 ring-cyan-400'
              }`}
            >
              {currentSession.groupCode ? (
                <ShieldCheck
                  className={`w-4 h-4 ${
                    currentSession.isAdmin ? 'text-amber-600' : 'text-indigo-700'
                  }`}
                />
              ) : (
                <User className="w-4 h-4 text-slate-700" />
              )}
            </div>
            <div className="text-left text-xs leading-tight">
              <div className="font-bold text-white tracking-wide whitespace-nowrap">
                {displayName}
              </div>
              <div className="text-[11px] text-sky-300 whitespace-nowrap">
                {displayRole}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-[#0c1b3e] border border-cyan-500/40 rounded-xl shadow-2xl p-2 z-50">
              <div className="px-2.5 py-2 border-b border-sky-800/60 mb-1">
                <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                  Chuyển vai trò thao tác
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Kiểm thử luồng Nhân viên đăng ký ➔ Trưởng nhóm duyệt
                </div>
              </div>

              <div className="space-y-1">
                {USER_SESSIONS.map((session) => {
                  const isCurrent = session.roleId === currentSession.roleId;
                  return (
                    <button
                      key={session.roleId}
                      type="button"
                      onClick={() => {
                        onSwitchRole(session.roleId);
                        setShowProfileMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-600/80 text-white font-bold border border-indigo-400/50'
                          : 'text-slate-200 hover:bg-sky-900/40 hover:text-white'
                      }`}
                    >
                      <div>
                        <div>
                          {session.roleId === 'coordinator'
                            ? settings.coordinatorName
                            : session.displayName}
                        </div>
                        <div
                          className={`text-[10px] ${
                            isCurrent ? 'text-indigo-100' : 'text-sky-300'
                          }`}
                        >
                          {session.roleId === 'coordinator'
                            ? settings.coordinatorRole
                            : session.roleTitle}
                        </div>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-cyan-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 pt-2 border-t border-sky-800/60">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2 text-left px-2.5 py-2 rounded-lg text-xs text-slate-200 hover:bg-sky-900/40 hover:text-white transition cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Cài đặt hệ thống</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

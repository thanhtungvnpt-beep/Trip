import React, { useState } from 'react';
import { NavTab } from '../types/booking';
import {
  BarChart3,
  Bus,
  CalendarPlus,
  ListChecks,
  Map,
  Settings,
  Users,
} from 'lucide-react';

interface LeftSidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  fixedCount: number;
  adHocCount: number;
  pendingCount: number;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onSelectTab,
  fixedCount,
  adHocCount,
  pendingCount,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const navItems: Array<{
    id: NavTab;
    label: string;
    subLabel?: string;
    badge?: string | number;
    badgeHighlight?: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: 'roadmap',
      label: 'Roadmap & Đăng ký',
      icon: <Map className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'fixed',
      label: 'Đăng ký cố định',
      subLabel: '(Theo tháng)',
      badge: fixedCount,
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'adhoc',
      label: 'Đăng ký vãng lai',
      subLabel: '(Theo ngày)',
      badge: pendingCount > 0 ? `${pendingCount} chờ` : adHocCount,
      badgeHighlight: pendingCount > 0,
      icon: <CalendarPlus className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'dispatch',
      label: 'Danh sách & Điều phối',
      icon: <ListChecks className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'reports',
      label: 'Báo cáo & Thống kê',
      icon: <BarChart3 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'settings',
      label: 'Cài đặt',
      icon: <Settings className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <aside className="w-full md:w-56 shrink-0 flex flex-col justify-between bg-[#091533]/90 rounded-xl border border-sky-600/30 p-2.5 backdrop-blur-md">
      {/* Menu Navigation */}
      <nav aria-label="Main Navigation" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-1.5">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-xs transition cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-md border border-purple-400/40'
                  : 'text-slate-300 hover:text-white hover:bg-sky-950/60 font-medium border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={isActive ? 'text-white' : 'text-sky-400'}>
                  {item.icon}
                </span>
                <div className="leading-tight truncate">
                  <div className="truncate">{item.label}</div>
                  {item.subLabel && (
                    <div
                      className={`text-[10px] ${
                        isActive ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {item.subLabel}
                    </div>
                  )}
                </div>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-bold font-mono-tabular px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                    item.badgeHighlight
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                      : isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-sky-950/80 text-sky-300 border border-sky-700/50'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Bus Thumbnail Graphic */}
      <div className="hidden md:block mt-4 rounded-xl overflow-hidden border border-cyan-500/40 relative shadow-lg group">
        {!imgFailed ? (
          <img
            src="/src/assets/images/vendor_bus_sunset_1795769158695.jpg"
            alt="Xe bus vận chuyển vendor tại cao tốc hoàng hôn"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-36 object-cover object-center transform group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="w-full h-36 bg-gradient-to-br from-[#0e2657] via-[#172554] to-[#081125] flex flex-col items-center justify-center gap-1.5 p-3">
            <Bus className="w-9 h-9 text-cyan-400" />
            <span className="text-[11px] font-semibold text-sky-200">
              SEV Vendor Shuttle
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-85 pointer-events-none" />
        <div className="absolute bottom-2 left-2 right-2 text-center text-[10px] text-cyan-200/95 font-medium pointer-events-none">
          Dịch vụ xe đưa đón Vendor SEV
        </div>
      </div>
    </aside>
  );
};

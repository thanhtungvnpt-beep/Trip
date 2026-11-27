import React, { useState } from 'react';
import { AppSettings } from '../types/booking';
import { RotateCcw, Save, Settings as SettingsIcon } from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<AppSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      busCapacity: Math.max(16, Math.min(200, Number(form.busCapacity) || 64)),
      cutoffMinutes: Math.max(5, Math.min(180, Number(form.cutoffMinutes) || 30)),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
      <div className="glass-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-cyan-400" />
            <span>Cài đặt tuyến xe & Điều phối viên</span>
          </h2>
          <p className="text-xs text-sky-200/80 mt-0.5">
            Cấu hình định mức ghế, biển số xe cho 2 lộ trình và thông tin ca trực
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemoData}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-500/50 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 text-xs font-bold transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Khôi phục dữ liệu mẫu ban đầu</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-xl p-5 max-w-3xl space-y-4"
      >
        {savedNotice && (
          <div className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 rounded-lg px-3 py-2 font-semibold">
            Đã lưu cấu hình hệ thống thành công.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Định mức tổng số chỗ (Chỗ/ngày)
            </label>
            <input
              type="number"
              min={16}
              max={200}
              value={form.busCapacity}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  busCapacity: Number(e.target.value),
                }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Thời gian khóa đăng ký trước giờ chạy (Phút)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              value={form.cutoffMinutes}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  cutoffMinutes: Number(e.target.value),
                }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Biển số xe — Lộ trình 1 (HJVN, KHV, HS)
            </label>
            <input
              type="text"
              value={form.vehiclePlateRoute1}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, vehiclePlateRoute1: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Tài xế phụ trách — Lộ trình 1
            </label>
            <input
              type="text"
              value={form.driverRoute1}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, driverRoute1: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Biển số xe — Lộ trình 2 (HJ, KT, DREAM, DAALL)
            </label>
            <input
              type="text"
              value={form.vehiclePlateRoute2}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, vehiclePlateRoute2: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Tài xế phụ trách — Lộ trình 2
            </label>
            <input
              type="text"
              value={form.driverRoute2}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, driverRoute2: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Tên người điều phối
            </label>
            <input
              type="text"
              value={form.coordinatorName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coordinatorName: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-200 mb-1.5">
              Chức danh hiển thị
            </label>
            <input
              type="text"
              value={form.coordinatorRole}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coordinatorRole: e.target.value }))
              }
              className="w-full bg-[#08122b] border border-sky-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition cursor-pointer shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Lưu cấu hình</span>
          </button>
        </div>
      </form>
    </div>
  );
};

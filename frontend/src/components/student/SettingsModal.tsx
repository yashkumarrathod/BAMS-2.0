"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { X, Settings, Loader2, Eye, EyeOff, Lock, Moon, Sun, Bell, BellOff } from "lucide-react";
import { motion } from "framer-motion";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  themePreference?: 'light' | 'dark';
  notificationsEnabled?: boolean;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUpdateUser: (userData: User) => void;
}

export default function SettingsModal({ isOpen, onClose, user, onUpdateUser }: SettingsModalProps) {
  const [themeMode, setThemeMode] = useState<"light" | "dark">(user.themePreference || "dark");
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user.notificationsEnabled !== undefined ? user.notificationsEnabled : true
  );

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setThemeMode(user.themePreference || "dark");
    setNotificationsEnabled(user.notificationsEnabled !== undefined ? user.notificationsEnabled : true);
  }, [user]);

  if (!isOpen) return null;

  const handleToggleTheme = async () => {
    const nextTheme = themeMode === "light" ? "dark" : "light";
    setThemeMode(nextTheme);

    // Apply class immediately for visual feedback
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    try {
      const { data } = await api.put("/student-profile/settings", {
        themePreference: nextTheme,
      });
      onUpdateUser(data);
    } catch (err) {
      console.error("Failed to save theme setting", err);
    }
  };

  const handleToggleNotifications = async () => {
    const nextNotify = !notificationsEnabled;
    setNotificationsEnabled(nextNotify);

    try {
      const { data } = await api.put("/student-profile/settings", {
        notificationsEnabled: nextNotify,
      });
      onUpdateUser(data);
    } catch (err) {
      console.error("Failed to save notification settings", err);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.put("/student-profile/settings", {
        currentPassword,
        newPassword,
      });
      onUpdateUser(data);
      setSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-slate-900 border border-slate-800 text-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-500" /> Settings
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-450 p-3 rounded-xl text-sm text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-sm text-center font-medium">
              {success}
            </div>
          )}

          {/* Preferences Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Preferences
            </h3>

            {/* Dark Mode Toggle */}
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-950/50 border border-slate-850">
              <div className="flex items-center gap-3">
                {themeMode === "dark" ? (
                  <Moon className="w-5 h-5 text-blue-400" />
                ) : (
                  <Sun className="w-5 h-5 text-amber-500" />
                )}
                <div>
                  <h4 className="text-sm font-semibold text-white">Dark Mode</h4>
                  <p className="text-2xs text-slate-500">Toggle dark theme for dashboard</p>
                </div>
              </div>
              <button
                onClick={handleToggleTheme}
                className={`w-12 h-6.5 rounded-full p-1 transition-colors outline-none cursor-pointer flex items-center ${
                  themeMode === "dark" ? "bg-blue-650 justify-end" : "bg-slate-700 justify-start"
                }`}
              >
                <motion.div layout className="w-4.5 h-4.5 bg-white rounded-full shadow" />
              </button>
            </div>

            {/* Notifications Toggle */}
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-950/50 border border-slate-850">
              <div className="flex items-center gap-3">
                {notificationsEnabled ? (
                  <Bell className="w-5 h-5 text-emerald-500" />
                ) : (
                  <BellOff className="w-5 h-5 text-slate-500" />
                )}
                <div>
                  <h4 className="text-sm font-semibold text-white">Notifications</h4>
                  <p className="text-2xs text-slate-500">Enable learning reminders</p>
                </div>
              </div>
              <button
                onClick={handleToggleNotifications}
                className={`w-12 h-6.5 rounded-full p-1 transition-colors outline-none cursor-pointer flex items-center ${
                  notificationsEnabled ? "bg-emerald-650 justify-end" : "bg-slate-700 justify-start"
                }`}
              >
                <motion.div layout className="w-4.5 h-4.5 bg-white rounded-full shadow" />
              </button>
            </div>
          </div>

          {/* Change Password Form */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-slate-500" /> Security
            </h3>

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/55 text-white text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-white"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/55 text-white text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-white"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/55 text-white text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-white"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !currentPassword || !newPassword || !confirmPassword}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-650 hover:bg-blue-750 disabled:bg-blue-800/40 disabled:text-slate-500 text-white font-semibold rounded-xl shadow-lg transition-all text-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

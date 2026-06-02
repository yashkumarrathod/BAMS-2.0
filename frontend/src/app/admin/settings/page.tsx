"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { 
  User as UserIcon, Settings as SettingsIcon, ShieldCheck, Database, 
  Paintbrush, Upload, Mail, Phone, Lock, Save, RotateCcw, 
  Activity, Server, FileJson, Clock, Loader2, HelpCircle, CheckCircle, AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Toast {
  message: string;
  type: "success" | "error";
}

interface ActivityLog {
  _id: string;
  adminName: string;
  action: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

interface SystemHealth {
  dbStatus: "connected" | "disconnected";
  dbLatencyMs: number;
  dbName: string;
  stats: {
    totalUsers: number;
    students: number;
    subjects: number;
    resources: number;
  };
  latestBackup: string | null;
  nodeVersion: string;
  platform: string;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "website" | "theme" | "security" | "database">("profile");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  // Profile State
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    profileImage: "",
  });

  // Website Settings State
  const [websiteData, setWebsiteData] = useState({
    websiteName: "Ayuverse 360°",
    websiteLogo: "",
    contactEmail: "",
    contactPhone: "",
    footerText: "",
    sessionTimeout: 30,
    passwordExpiry: 90,
  });

  // Theme Settings State
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [accentColor, setAccentColor] = useState("blue");

  // Security/Activity Logs State
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);

  // Health and System Stats
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    // Read theme mode on mount
    const isDark = document.documentElement.classList.contains("dark");
    setThemeMode(isDark ? "dark" : "light");

    const savedAccent = localStorage.getItem("accentColor") || "blue";
    setAccentColor(savedAccent);

    loadAllData();
  }, []);

  useEffect(() => {
    if (activeTab === "security") {
      fetchActivityLogs();
    } else if (activeTab === "database") {
      fetchSystemHealth();
    }
  }, [activeTab, logsPage]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      // Fetch admin profile
      const profileRes = await api.get("/auth/me");
      setProfileData({
        name: profileRes.data.name || "",
        email: profileRes.data.email || "",
        password: "",
        phoneNumber: profileRes.data.phoneNumber || "",
        profileImage: profileRes.data.profileImage || "",
      });

      // Fetch global settings
      const settingsRes = await api.get("/settings");
      setWebsiteData({
        websiteName: settingsRes.data.websiteName || "Ayuverse 360°",
        websiteLogo: settingsRes.data.websiteLogo || "",
        contactEmail: settingsRes.data.contactEmail || "",
        contactPhone: settingsRes.data.contactPhone || "",
        footerText: settingsRes.data.footerText || "",
        sessionTimeout: settingsRes.data.sessionTimeout || 30,
        passwordExpiry: settingsRes.data.passwordExpiry || 90,
      });
    } catch (error: any) {
      showToast("Failed to load settings data", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const { data } = await api.get(`/settings/logs?page=${logsPage}&limit=6`);
      setActivityLogs(data.logs);
      setLogsTotalPages(data.pages || 1);
    } catch (error) {
      showToast("Failed to load activity logs", "error");
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const { data } = await api.get("/settings/health");
      setSystemHealth(data);
    } catch (error) {
      showToast("Failed to load system diagnostics", "error");
    }
  };

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData(prev => ({ ...prev, profileImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWebsiteLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setWebsiteData(prev => ({ ...prev, websiteLogo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: any = { ...profileData };
      if (!payload.password) delete payload.password;

      await api.put("/settings/profile", payload);
      showToast("Profile updated successfully", "success");
      setProfileData(prev => ({ ...prev, password: "" }));
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWebsiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.put("/settings", websiteData);
      showToast("Website configuration saved", "success");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to save website configuration", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleThemeMode = () => {
    const newTheme = themeMode === "light" ? "dark" : "light";
    setThemeMode(newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const changeAccentColor = (color: string) => {
    setAccentColor(color);
    localStorage.setItem("accentColor", color);
    showToast(`Accent color updated to ${color}!`, "success");
  };

  const handleBackup = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post("/settings/backup");
      showToast("Database backup successfully created!", "success");
      fetchSystemHealth();
    } catch (error) {
      showToast("Backup failed. Please check backend files status.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestore = async () => {
    if (!confirm("Warning: This will overwrite all current database collections with the latest backup. Are you sure you want to proceed?")) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/settings/restore");
      showToast("Database successfully restored from backup!", "success");
      fetchSystemHealth();
    } catch (error) {
      showToast("Restore failed. No backups found or invalid backup file.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8 min-h-screen pb-24 relative">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Configure profile, site metadata, theme palettes, and database backups.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-3 mb-8">
          <button 
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === "profile" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <UserIcon className="w-4.5 h-4.5" /> Profile Details
          </button>
          <button 
            onClick={() => setActiveTab("website")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === "website" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <SettingsIcon className="w-4.5 h-4.5" /> Website Config
          </button>
          <button 
            onClick={() => setActiveTab("theme")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === "theme" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Paintbrush className="w-4.5 h-4.5" /> Theme Preferences
          </button>
          <button 
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === "security" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <ShieldCheck className="w-4.5 h-4.5" /> Security & Logs
          </button>
          <button 
            onClick={() => setActiveTab("database")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === "database" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Database className="w-4.5 h-4.5" /> Database & Backup
          </button>
        </div>

        {/* Content Tabs */}
        {loading ? (
          <div className="p-16 flex flex-col justify-center items-center text-slate-500 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span>Loading settings console...</span>
          </div>
        ) : (
          <div className="max-w-4xl">
            {/* TAB 1: PROFILE SETTINGS */}
            {activeTab === "profile" && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Profile Settings</h3>
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  {/* Photo Upload */}
                  <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 w-fit">
                    <div className="relative group">
                      {profileData.profileImage ? (
                        <img 
                          src={profileData.profileImage} 
                          alt="Profile Avatar" 
                          className="w-20 h-20 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xl">
                          {profileData.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <label className="absolute inset-0 bg-black/40 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload className="w-5 h-5" />
                        <input type="file" accept="image/*" onChange={handleProfileImageChange} className="hidden" />
                      </label>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-850 dark:text-white text-sm">Upload Avatar</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Click photo to update. PNG or JPG, Max 2MB.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><UserIcon className="w-4 h-4 text-slate-400" /> Full Name</label>
                      <input 
                        type="text" 
                        value={profileData.name} 
                        onChange={e => setProfileData({...profileData, name: e.target.value})}
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-400" /> Email Address</label>
                      <input 
                        type="email" 
                        value={profileData.email} 
                        onChange={e => setProfileData({...profileData, email: e.target.value})}
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-400" /> Mobile Phone</label>
                      <input 
                        type="tel" 
                        value={profileData.phoneNumber} 
                        onChange={e => setProfileData({...profileData, phoneNumber: e.target.value})}
                        placeholder="Mobile details"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><Lock className="w-4 h-4 text-slate-400" /> New Password <span className="text-xs text-slate-400 font-normal">(Leave blank to keep current)</span></label>
                      <input 
                        type="password" 
                        value={profileData.password} 
                        onChange={e => setProfileData({...profileData, password: e.target.value})}
                        placeholder="Create strong password"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/70 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* TAB 2: WEBSITE SETTINGS */}
            {activeTab === "website" && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Website Configuration</h3>
                <form onSubmit={handleWebsiteSubmit} className="space-y-6">
                  {/* Website Logo */}
                  <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 w-fit">
                    <div className="relative group">
                      {websiteData.websiteLogo ? (
                        <img 
                          src={websiteData.websiteLogo} 
                          alt="Website Logo" 
                          className="w-24 h-12 object-contain border border-slate-200 dark:border-slate-800 p-1 bg-white dark:bg-slate-900 rounded-lg"
                        />
                      ) : (
                        <div className="w-24 h-12 bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs rounded-lg">
                          No Logo
                        </div>
                      )}
                      <label className="absolute inset-0 bg-black/40 hover:bg-black/50 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <input type="file" accept="image/*" onChange={handleWebsiteLogoChange} className="hidden" />
                      </label>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-850 dark:text-white text-sm">Website Logo</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Click image area to upload. Transparent PNG preferred.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Portal Name</label>
                      <input 
                        type="text" 
                        value={websiteData.websiteName} 
                        onChange={e => setWebsiteData({...websiteData, websiteName: e.target.value})}
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Footer Text</label>
                      <input 
                        type="text" 
                        value={websiteData.footerText} 
                        onChange={e => setWebsiteData({...websiteData, footerText: e.target.value})}
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-400" /> Helpdesk Email</label>
                      <input 
                        type="email" 
                        value={websiteData.contactEmail} 
                        onChange={e => setWebsiteData({...websiteData, contactEmail: e.target.value})}
                        placeholder="support@ayuverse.com"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-400" /> Support Hotline</label>
                      <input 
                        type="tel" 
                        value={websiteData.contactPhone} 
                        onChange={e => setWebsiteData({...websiteData, contactPhone: e.target.value})}
                        placeholder="Hotline details"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/70 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* TAB 3: THEME SETTINGS */}
            {activeTab === "theme" && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2"><Paintbrush className="w-5 h-5 text-blue-500" /> Theme Settings</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Configure appearance preferences for your administrator dashboard console.</p>
                </div>

                {/* Dark mode toggle */}
                <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                  <div>
                    <h4 className="font-semibold text-slate-850 dark:text-white">Interface Mode</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Toggle between clean light mode and eyes-friendly dark mode.</p>
                  </div>
                  <button 
                    onClick={toggleThemeMode}
                    className="relative w-14 h-8 bg-slate-200 dark:bg-blue-600 rounded-full transition-colors flex items-center p-1 cursor-pointer focus:outline-none"
                  >
                    <span className="sr-only">Toggle Theme</span>
                    <motion.div 
                      layout
                      className="w-6 h-6 bg-white dark:bg-slate-900 rounded-full shadow flex items-center justify-center text-xs"
                      animate={{ x: themeMode === "dark" ? 24 : 0 }}
                    >
                      {themeMode === "dark" ? "🌙" : "☀️"}
                    </motion.div>
                  </button>
                </div>

                {/* Color accents */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-850 dark:text-white">Accent Brand Color</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Select a brand highlight color to customize active buttons and links.</p>
                  </div>

                  <div className="flex gap-4">
                    {/* Blue */}
                    <button 
                      onClick={() => changeAccentColor("blue")}
                      className={`w-12 h-12 bg-blue-600 hover:scale-105 active:scale-95 transition-all rounded-2xl flex items-center justify-center text-white cursor-pointer relative ${
                        accentColor === "blue" ? "ring-4 ring-blue-300 dark:ring-blue-800" : ""
                      }`}
                    >
                      {accentColor === "blue" && <CheckCircle className="w-5 h-5" />}
                    </button>

                    {/* Indigo */}
                    <button 
                      onClick={() => changeAccentColor("indigo")}
                      className={`w-12 h-12 bg-indigo-600 hover:scale-105 active:scale-95 transition-all rounded-2xl flex items-center justify-center text-white cursor-pointer relative ${
                        accentColor === "indigo" ? "ring-4 ring-indigo-300 dark:ring-indigo-800" : ""
                      }`}
                    >
                      {accentColor === "indigo" && <CheckCircle className="w-5 h-5" />}
                    </button>

                    {/* Emerald */}
                    <button 
                      onClick={() => changeAccentColor("emerald")}
                      className={`w-12 h-12 bg-emerald-600 hover:scale-105 active:scale-95 transition-all rounded-2xl flex items-center justify-center text-white cursor-pointer relative ${
                        accentColor === "emerald" ? "ring-4 ring-emerald-300 dark:ring-emerald-800" : ""
                      }`}
                    >
                      {accentColor === "emerald" && <CheckCircle className="w-5 h-5" />}
                    </button>

                    {/* Rose */}
                    <button 
                      onClick={() => changeAccentColor("rose")}
                      className={`w-12 h-12 bg-rose-600 hover:scale-105 active:scale-95 transition-all rounded-2xl flex items-center justify-center text-white cursor-pointer relative ${
                        accentColor === "rose" ? "ring-4 ring-rose-300 dark:ring-rose-800" : ""
                      }`}
                    >
                      {accentColor === "rose" && <CheckCircle className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: SECURITY & ACTIVITY LOGS */}
            {activeTab === "security" && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                
                {/* Security config card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Security Settings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Session Timeout */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Session Idle Timeout (Minutes)</label>
                      <input 
                        type="number" 
                        value={websiteData.sessionTimeout}
                        onChange={e => setWebsiteData({...websiteData, sessionTimeout: Number(e.target.value)})}
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                    {/* Password Expire */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Force Password Expiry (Days)</label>
                      <input 
                        type="number" 
                        value={websiteData.passwordExpiry}
                        onChange={e => setWebsiteData({...websiteData, passwordExpiry: Number(e.target.value)})}
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 items-center bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 mt-6 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="w-8 h-8 text-emerald-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300">JWT Token Security Status: SECURE</p>
                      <p className="mt-0.5">Authorization headers are signed using high-entropy HMAC keys, rotating on 30-day user session timeouts.</p>
                    </div>
                  </div>
                </div>

                {/* Audit Logs list */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Admin Activity Audit Logs</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Immutable tracking logs of system events executed by administrators.</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">Admin User</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">Event Action</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">Details</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">IP Address</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activityLogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">No activity logs recorded.</td>
                          </tr>
                        ) : (
                          activityLogs.map((log) => (
                            <tr key={log._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-sm">
                              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-350">{log.adminName}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-2xs font-bold ${
                                  log.action === "LOGIN" 
                                    ? "bg-blue-50 dark:bg-blue-950/20 text-blue-600 border border-blue-200 dark:border-blue-900/30" 
                                    : log.action.includes("BACKUP") || log.action.includes("RESTORE")
                                    ? "bg-purple-50 dark:bg-purple-950/20 text-purple-600 border border-purple-200 dark:border-purple-900/30"
                                    : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 border border-amber-200 dark:border-amber-900/30"
                                }`}>
                                  {log.action}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs truncate max-w-xs">{log.details}</td>
                              <td className="px-6 py-4 text-slate-400 text-xs font-mono">{log.ipAddress || "Unknown"}</td>
                              <td className="px-6 py-4 text-slate-400 text-xs">
                                {new Date(log.createdAt).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Log pagination */}
                  {logsTotalPages > 1 && (
                    <div className="flex justify-end gap-2 p-4 border-t border-slate-200 dark:border-slate-800">
                      <button 
                        disabled={logsPage === 1}
                        onClick={() => setLogsPage(logsPage - 1)}
                        className="p-1 border border-slate-200 dark:border-slate-700 rounded text-slate-500 disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <span className="text-xs font-semibold text-slate-500 px-2 mt-1">Page {logsPage} of {logsTotalPages}</span>
                      <button 
                        disabled={logsPage === logsTotalPages}
                        onClick={() => setLogsPage(logsPage + 1)}
                        className="p-1 border border-slate-200 dark:border-slate-700 rounded text-slate-500 disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 5: DATABASE HEALTH & BACKUP */}
            {activeTab === "database" && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                
                {/* Health Cards */}
                {systemHealth && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* DB Status */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-500 flex items-center justify-center">
                          <Server className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs text-slate-400 block font-semibold">MongoDB Atlas</span>
                          <span className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5 capitalize">
                            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                            {systemHealth.dbStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Latency */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/20 text-blue-600 dark:text-blue-500 flex items-center justify-center">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs text-slate-400 block font-semibold">Connection Latency</span>
                          <span className="text-md font-bold text-slate-800 dark:text-white">
                            {systemHealth.dbLatencyMs} ms
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Latest Backup */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/20 text-purple-600 dark:text-purple-500 flex items-center justify-center">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs text-slate-400 block font-semibold">Latest JSON Backup</span>
                          <span className="text-xs font-bold text-slate-800 dark:text-white mt-0.5 block truncate">
                            {systemHealth.latestBackup ? (
                              new Date(systemHealth.latestBackup).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit"
                              })
                            ) : (
                              "No backups created"
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Operations card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Database Backup & Disaster Recovery</h3>
                    <p className="text-xs text-slate-400 mt-1">Export full database snapshots in clean JSON formatting or restore from your latest backup files.</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button 
                      onClick={handleBackup}
                      disabled={submitting}
                      className="flex-1 flex items-center justify-center gap-2 px-5 py-3 border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 active:scale-98 font-bold rounded-2xl transition-all cursor-pointer"
                    >
                      {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileJson className="w-5 h-5" />}
                      Generate JSON Backup
                    </button>
                    <button 
                      onClick={handleRestore}
                      disabled={submitting}
                      className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 active:scale-98 transition-all cursor-pointer"
                    >
                      {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <RotateCcw className="w-5 h-5" />}
                      Restore Latest Backup
                    </button>
                  </div>
                </div>

                {/* Diagnostic Details */}
                {systemHealth && (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Diagnostics Information</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/40">
                        <span className="text-xs text-slate-400 block">Total Users</span>
                        <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">{systemHealth.stats.totalUsers}</span>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/40">
                        <span className="text-xs text-slate-400 block">Active Students</span>
                        <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">{systemHealth.stats.students}</span>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/40">
                        <span className="text-xs text-slate-400 block">Course Subjects</span>
                        <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">{systemHealth.stats.subjects}</span>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/40">
                        <span className="text-xs text-slate-400 block">Study Resources</span>
                        <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">{systemHealth.stats.resources}</span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}

        {/* Toast Alert */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className={`fixed bottom-8 right-8 z-50 px-5 py-4 rounded-2xl shadow-xl text-white font-semibold flex items-center gap-3 border ${
                toast.type === "success" 
                  ? "bg-emerald-600 border-emerald-500 shadow-emerald-500/10" 
                  : "bg-rose-600 border-rose-500 shadow-rose-500/10"
              }`}
            >
              {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              <span>{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

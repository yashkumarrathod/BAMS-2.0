"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogOut, BookOpen, User as UserIcon, Settings, CreditCard, HelpCircle, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

// Modals
import ProfileModal from './student/ProfileModal';
import SettingsModal from './student/SettingsModal';
import PlanModal from './student/PlanModal';
import SupportModal from './student/SupportModal';

export default function Navbar() {
  const { user, token, login, logout } = useAuth();
  const router = useRouter();

  // Dropdown & Modal states
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    router.push('/');
  };

  const handleUpdateUser = (updatedUserData: any) => {
    if (token) {
      login(token, updatedUserData);
    }
  };

  const backendUrl = process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '')
    : 'http://localhost:5001';

  const avatarSrc = user?.profileImage ? `${backendUrl}${user.profileImage}` : null;

  return (
    <>
      <nav className="fixed w-full z-40 glass border-b border-white/10 dark:border-white/5 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center gap-2">
                <img src="/logo.png?v=3" alt="Ayuverse 360° Logo" className="h-8 w-8 object-contain" />
                <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
                  Ayuverse 360°
                </span>
              </Link>
            </div>
            
            {/* Nav Menu */}
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <Link 
                    href={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                    className="text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 font-semibold transition-colors text-sm"
                  >
                    Dashboard
                  </Link>

                  {user.role === 'admin' ? (
                    // ADMIN PROFILE SECTION (Unchanged)
                    <>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <UserIcon className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {user.name}
                        </span>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="p-2 text-slate-500 hover:text-red-500 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Logout"
                      >
                        <LogOut className="h-5 w-5" />
                      </button>
                    </>
                  ) : (
                    // STUDENT PROFILE TOGGLE SECTION (NEW)
                    <div className="relative">
                      {/* Avatar Button */}
                      <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer focus:outline-none"
                      >
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt="Avatar"
                            className="w-7 h-7 rounded-full object-cover border border-blue-500/30"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 max-w-[100px] truncate">
                          {user.name.split(' ')[0]}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown Overlay (for click outside close) */}
                      {dropdownOpen && (
                        <div 
                          className="fixed inset-0 z-30" 
                          onClick={() => setDropdownOpen(false)} 
                        />
                      )}

                      {/* Dropdown Box */}
                      <AnimatePresence>
                        {dropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl z-40 overflow-hidden"
                          >
                            {/* User details header */}
                            <div className="p-4 border-b border-slate-850 bg-slate-950/20">
                              <span className="font-semibold block truncate text-sm">{user.name}</span>
                              <span className="text-xs text-slate-400 block truncate mt-0.5">{user.email}</span>
                              {user.subscriptionPlan && (
                                <span className={`inline-block mt-2 px-2 py-0.5 text-3xs font-extrabold rounded-full ${
                                  user.subscriptionPlan === "premium"
                                    ? "bg-amber-400/10 text-amber-400 border border-amber-400/20"
                                    : "bg-slate-800 text-slate-400"
                                }`}>
                                  {user.subscriptionPlan.toUpperCase()} PLAN
                                </span>
                              )}
                            </div>

                            {/* Options */}
                            <div className="p-2 space-y-0.5">
                              {/* My Profile */}
                              <button
                                onClick={() => { setDropdownOpen(false); setIsProfileOpen(true); }}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all text-left cursor-pointer"
                              >
                                <UserIcon className="w-4.5 h-4.5 text-blue-500" />
                                <span>My Profile</span>
                              </button>

                              {/* Settings */}
                              <button
                                onClick={() => { setDropdownOpen(false); setIsSettingsOpen(true); }}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all text-left cursor-pointer"
                              >
                                <Settings className="w-4.5 h-4.5 text-emerald-500" />
                                <span>Settings</span>
                              </button>

                              {/* Subscription */}
                              <button
                                onClick={() => { setDropdownOpen(false); setIsPlanOpen(true); }}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all text-left cursor-pointer"
                              >
                                <CreditCard className="w-4.5 h-4.5 text-amber-500" />
                                <span>Subscription & Plan</span>
                              </button>

                              {/* Help */}
                              <button
                                onClick={() => { setDropdownOpen(false); setIsSupportOpen(true); }}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all text-left cursor-pointer"
                              >
                                <HelpCircle className="w-4.5 h-4.5 text-purple-500" />
                                <span>Help & Support</span>
                              </button>

                              {/* Divider */}
                              <div className="h-px bg-slate-850 my-1" />

                              {/* Logout */}
                              <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:text-rose-350 hover:bg-rose-950/20 transition-all text-left cursor-pointer"
                              >
                                <LogOut className="w-4.5 h-4.5" />
                                <span>Logout</span>
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-slate-600 hover:text-blue-600 dark:text-slate-300 font-medium px-3 py-2 rounded-md transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-md shadow-blue-500/20 transition-all hover:shadow-blue-500/40"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      {user && isProfileOpen && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          onUpdateUser={handleUpdateUser}
        />
      )}

      {/* Settings Modal */}
      {user && isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          user={user}
          onUpdateUser={handleUpdateUser}
        />
      )}

      {/* Plan Modal */}
      {user && isPlanOpen && (
        <PlanModal
          isOpen={isPlanOpen}
          onClose={() => setIsPlanOpen(false)}
          user={user}
          onUpdateUser={handleUpdateUser}
        />
      )}

      {/* Support Modal */}
      {isSupportOpen && (
        <SupportModal
          isOpen={isSupportOpen}
          onClose={() => setIsSupportOpen(false)}
        />
      )}
    </>
  );
}

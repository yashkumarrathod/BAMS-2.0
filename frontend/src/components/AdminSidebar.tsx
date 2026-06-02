"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, BookOpen, Layers, FileText, Video, Settings, LogOut } from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" />, path: "/admin/dashboard" },
    { name: "Students", icon: <Users className="w-5 h-5" />, path: "/admin/students" },
    { name: "Subjects", icon: <BookOpen className="w-5 h-5" />, path: "/admin/subjects" },
    { name: "Topics", icon: <Layers className="w-5 h-5" />, path: "/admin/topics" },
    { name: "Resources", icon: <FileText className="w-5 h-5" />, path: "/admin/resources" },
    { name: "Videos", icon: <Video className="w-5 h-5" />, path: "/admin/videos" },
    { name: "Settings", icon: <Settings className="w-5 h-5" />, path: "/admin/settings" },
  ];

  return (
    <aside className="w-64 fixed inset-y-0 left-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col z-40">
      <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png?v=3" alt="Ayuverse 360° Logo" className="h-6 w-6 object-contain" />
          <span className="font-bold text-lg text-slate-900 dark:text-white">Admin Panel</span>
        </Link>
      </div>
      
      <div className="flex-1 py-6 flex flex-col gap-1 px-3 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                isActive 
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {item.icon}
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}

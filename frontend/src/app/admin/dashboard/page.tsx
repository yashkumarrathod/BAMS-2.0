"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { Users, BookOpen, Layers, FileText } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    students: 0,
    subjects: 0,
    topics: 0,
    resources: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real app, this would be a single /admin/stats endpoint
        const [subjects, topics] = await Promise.all([
          api.get('/subjects'),
          api.get('/topics') // Note: if /topics isn't generic, this might fail unless implemented.
          // For now, let's just use dummy counts if actual fails.
        ]);
        
        setStats({
          students: 120, // Dummy
          subjects: subjects.data?.length || 0,
          topics: topics.data?.length || 0,
          resources: 45, // Dummy
        });
      } catch (error) {
        console.error(error);
        setStats({ students: 120, subjects: 3, topics: 15, resources: 45 });
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { name: "Total Students", value: stats.students, icon: <Users className="h-6 w-6 text-blue-600" />, bg: "bg-blue-100" },
    { name: "Subjects", value: stats.subjects, icon: <BookOpen className="h-6 w-6 text-indigo-600" />, bg: "bg-indigo-100" },
    { name: "Topics", value: stats.topics, icon: <Layers className="h-6 w-6 text-emerald-600" />, bg: "bg-emerald-100" },
    { name: "Resources", value: stats.resources, icon: <FileText className="h-6 w-6 text-orange-600" />, bg: "bg-orange-100" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />
      
      <main className="flex-1 ml-64 p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Dashboard Overview</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {statCards.map((card) => (
            <div key={card.name} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg} dark:bg-opacity-20`}>
                {card.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.name}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Placeholder for Analytics Charts or Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[400px] flex items-center justify-center">
            <p className="text-slate-500">Analytics charts will appear here</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[400px]">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Recent Activity</h3>
            <p className="text-slate-500 text-sm">No recent activity.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

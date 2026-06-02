"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import Link from "next/link";
import { BookOpen, ChevronRight, Activity, Leaf, User as UserIcon, BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

interface Subject {
  _id: string;
  name: string;
  year: string;
  icon: string;
  description: string;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get("/subjects");
        setSubjects(data);
      } catch (error) {
        console.error("Failed to fetch subjects", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'activity': return <Activity className="h-6 w-6" />;
      case 'user': return <UserIcon className="h-6 w-6" />;
      case 'leaf': return <Leaf className="h-6 w-6" />;
      default: return <BookOpen className="h-6 w-6" />;
    }
  };

  const groupedSubjects = {
    "1st Year": subjects.filter(s => s.year === "1st Year"),
    "2nd Year": subjects.filter(s => s.year === "2nd Year"),
    "Final Year": subjects.filter(s => s.year === "Final Year"),
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Continue your learning journey.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {(Object.keys(groupedSubjects) as Array<keyof typeof groupedSubjects>).map((year) => (
              <section key={year}>
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{year} Subjects</h2>
                  <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1 ml-4" />
                </div>
                
                {groupedSubjects[year].length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupedSubjects[year].map((subject, index) => (
                      <motion.div
                        key={subject._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Link href={`/student/subjects/${subject._id}`}>
                          <div className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all cursor-pointer">
                            <div className="flex items-start justify-between mb-4">
                              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                {getIcon(subject.icon)}
                              </div>
                              <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 transition-colors">
                                <ChevronRight className="h-5 w-5" />
                              </div>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{subject.name}</h3>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mb-2">
                              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">0% completed</p>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400 italic bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg inline-block">No subjects available for this year yet.</p>
                )}
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

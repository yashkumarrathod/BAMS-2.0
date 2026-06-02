"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { 
  ArrowLeft, Mail, Phone, Calendar, ShieldCheck, ShieldAlert, 
  Play, BookOpen, BrainCircuit, Clock, FileText, ChevronRight, Loader2
} from "lucide-react";
import { motion } from "framer-motion";

interface Student {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  enrolledYear?: string;
  profileImage?: string;
  status: "active" | "blocked";
  createdAt: string;
}

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentDetails();
  }, [params.id]);

  const fetchStudentDetails = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/students/${params.id}`);
      setStudent(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load student details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
        <AdminSidebar />
        <main className="flex-1 ml-64 p-8 flex flex-col justify-center items-center text-slate-500 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span>Loading student profile...</span>
        </main>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
        <AdminSidebar />
        <main className="flex-1 ml-64 p-8 flex flex-col justify-center items-center text-slate-500 gap-4">
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30 rounded-xl text-center max-w-md">
            {error || "Student profile could not be found."}
          </div>
          <button 
            onClick={() => router.push("/admin/students")}
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Student Directory
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8 min-h-screen pb-24">
        {/* Back Link */}
        <Link 
          href="/admin/students"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-950 dark:hover:text-white font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>

        {/* Profile Card & Info grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Card */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 text-center relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 dark:from-blue-550/20 dark:to-indigo-550/20" />
              
              <div className="mt-10 relative inline-block mx-auto mb-4">
                {student.profileImage ? (
                  <img 
                    src={student.profileImage} 
                    alt={student.name} 
                    className="w-28 h-28 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-450 flex items-center justify-center font-bold text-3xl border-4 border-white dark:border-slate-900 shadow-md">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                )}
                
                <span className={`absolute bottom-0 right-1 px-2.5 py-0.5 rounded-full text-2xs font-bold border-2 text-white ${
                  student.status === "active" 
                    ? "bg-emerald-500 border-white dark:border-slate-900" 
                    : "bg-rose-500 border-white dark:border-slate-900"
                }`}>
                  {student.status.toUpperCase()}
                </span>
              </div>

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{student.name}</h2>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {student.enrolledYear || "No year assigned"}
              </span>

              <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-left text-sm text-slate-650 dark:text-slate-350">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{student.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <span>{student.phoneNumber || "No mobile added"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <span>Joined {new Date(student.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Dashboard */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Learning Progress</h3>

              {/* Progress Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {/* Stat 1 */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-450 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold block">Total Study Time</span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white">18.4 Hours</span>
                  </div>
                </div>

                {/* Stat 2 */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold block">Avg Quiz Score</span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white">82.5%</span>
                  </div>
                </div>
              </div>

              {/* Learning Sections Progress details */}
              <div className="space-y-5">
                <h4 className="text-md font-bold text-slate-800 dark:text-slate-350">Academic Breakdown</h4>
                
                {/* Subject Item 1 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Play className="w-4 h-4 text-blue-500 fill-blue-500" /> Video lectures completed
                    </span>
                    <span className="text-slate-900 dark:text-white">12 / 16 (75%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: "75%" }} />
                  </div>
                </div>

                {/* Subject Item 2 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-500" /> Syllabus topics studied
                    </span>
                    <span className="text-slate-900 dark:text-white">8 / 12 (66%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: "66%" }} />
                  </div>
                </div>

                {/* Subject Item 3 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-500" /> Study guides downloaded
                    </span>
                    <span className="text-slate-900 dark:text-white">4 / 5 (80%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: "80%" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Mock Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-5">Recent Platform Activity</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-start text-sm">
                  <div className="flex gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-800 dark:text-slate-300 font-semibold">Completed lecture: cell membrane physiology</p>
                      <p className="text-xs text-slate-400 mt-0.5">Physiology • 1st Year</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">2 hours ago</span>
                </div>

                <div className="flex justify-between items-start text-sm border-t border-slate-100 dark:border-slate-800/50 pt-3.5">
                  <div className="flex gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-800 dark:text-slate-300 font-semibold">Passed MCQ Quiz: Transport Mechanisms</p>
                      <p className="text-xs text-slate-400 mt-0.5">Scored 90% (9/10 correct)</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">1 day ago</span>
                </div>

                <div className="flex justify-between items-start text-sm border-t border-slate-100 dark:border-slate-800/50 pt-3.5">
                  <div className="flex gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-800 dark:text-slate-300 font-semibold">Downloaded PDF Study Guide: cell biology</p>
                      <p className="text-xs text-slate-400 mt-0.5">Physiology notes section</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">2 days ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

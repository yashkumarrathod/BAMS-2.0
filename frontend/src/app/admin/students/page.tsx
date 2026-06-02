"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { 
  Users, Plus, Search, Filter, Edit, Trash2, Eye, X, 
  Upload, User as UserIcon, Phone, Mail, GraduationCap, 
  ShieldCheck, ShieldAlert, Loader2, ChevronLeft, ChevronRight 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Wait, let's verify if AdminSidebar exists or if they use Navbar.
// Let's import AdminSidebar from "@/components/AdminSidebar" as seen in subjects/page.tsx! Yes, SubjectsPage line 4 had:
// import AdminSidebar from "@/components/AdminSidebar";
import AdminSidebar from "@/components/AdminSidebar";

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

interface Toast {
  message: string;
  type: "success" | "error";
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    enrolledYear: "1st Year",
    profileImage: "",
    status: "active" as "active" | "blocked",
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchStudents();
  }, [page, yearFilter, statusFilter]);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setPage(1);
      fetchStudents();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit: 8,
      };
      if (search) params.search = search;
      if (yearFilter) params.year = yearFilter;
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get("/students", { params });
      setStudents(data.students);
      setTotalPages(data.pages || 1);
      setTotalStudents(data.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to load students", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("Image must be smaller than 2MB", "error");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profileImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      phoneNumber: "",
      enrolledYear: "1st Year",
      profileImage: "",
      status: "active",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      password: "", // Leave blank unless changing
      phoneNumber: student.phoneNumber || "",
      enrolledYear: student.enrolledYear || "1st Year",
      profileImage: student.profileImage || "",
      status: student.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingStudent) {
        // Edit student
        const payload: any = { ...formData };
        if (!payload.password) delete payload.password; // Do not send empty password

        await api.put(`/students/${editingStudent._id}`, payload);
        showToast("Student updated successfully", "success");
      } else {
        // Add student
        if (!formData.password) {
          showToast("Password is required for new students", "error");
          setSubmitting(false);
          return;
        }
        await api.post("/students", formData);
        showToast("Student added successfully", "success");
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to save student", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await api.delete(`/students/${deleteConfirmId}`);
      showToast("Student removed successfully", "success");
      setDeleteConfirmId(null);
      fetchStudents();
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to delete student", "error");
    }
  };

  const toggleStatus = async (student: Student) => {
    try {
      const newStatus = student.status === "active" ? "blocked" : "active";
      await api.put(`/students/${student._id}`, { status: newStatus });
      showToast(`Student ${newStatus === "active" ? "activated" : "blocked"} successfully`, "success");
      fetchStudents();
    } catch (error: any) {
      showToast(error.response?.data?.message || "Failed to update status", "error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8 relative min-h-screen pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Students Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage, search, edit and verify student accounts.</p>
          </div>
          <button 
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all"
          >
            <Plus className="w-5 h-5" /> Add Student
          </button>
        </div>

        {/* Filter Controls Card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
            />
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <GraduationCap className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <select
                value={yearFilter}
                onChange={(e) => { setYearFilter(e.target.value); setPage(1); }}
                className="w-full md:w-44 px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
              >
                <option value="">All Years</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="w-full md:w-44 px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table/List View */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-16 flex flex-col justify-center items-center text-slate-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span>Loading student directory...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col justify-center items-center gap-3">
              <Users className="w-12 h-12 text-slate-300" />
              <span className="font-medium text-lg text-slate-700 dark:text-slate-300">No students found</span>
              <span className="text-sm max-w-sm text-slate-400">Try adjusting your search criteria or add a new student account above.</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Student</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Contact Details</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Course Year</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Status</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Joined Date</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr 
                      key={student._id} 
                      className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors"
                    >
                      {/* Name & Photo */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {student.profileImage ? (
                            <img 
                              src={student.profileImage} 
                              alt={student.name} 
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                              {student.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-white block hover:text-blue-600">
                              {student.name}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-slate-500">ID: {student._id.slice(-6)}</span>
                          </div>
                        </div>
                      </td>

                      {/* Email & Phone */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-0.5 text-sm text-slate-600 dark:text-slate-350">
                          <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {student.email}</span>
                          <span className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Phone className="w-3.5 h-3.5 text-slate-400" /> {student.phoneNumber || "No phone added"}
                          </span>
                        </div>
                      </td>

                      {/* Enrolled Year */}
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {student.enrolledYear || "N/A"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(student)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-transform active:scale-95 border cursor-pointer ${
                            student.status === "active"
                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-200 dark:border-emerald-900/30"
                              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 border-rose-200 dark:border-rose-900/30"
                          }`}
                        >
                          {student.status === "active" ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" /> Active
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="w-3.5 h-3.5" /> Blocked
                            </>
                          )}
                        </button>
                      </td>

                      {/* Joined Date */}
                      <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                        {new Date(student.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex gap-2 justify-center">
                          <Link 
                            href={`/admin/students/${student._id}`}
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-lg transition-colors"
                            title="View Profile"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </Link>
                          <button 
                            onClick={() => openEditModal(student)} 
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg transition-colors"
                            title="Edit Student"
                          >
                            <Edit className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => setDeleteConfirmId(student._id)} 
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                            title="Delete Student"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-between items-center bg-white dark:bg-slate-900 px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-350">{students.length}</span> of{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-350">{totalStudents}</span> students
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-2">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Toast Notification */}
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
              {toast.type === "success" ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
              <span>{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal: Add/Edit Student */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
              >
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {editingStudent ? "Edit Student Account" : "Register New Student"}
                  </h2>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                  {/* Profile Image Upload */}
                  <div className="flex flex-col items-center gap-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                    <div className="relative group cursor-pointer">
                      {formData.profileImage ? (
                        <img 
                          src={formData.profileImage} 
                          alt="Avatar" 
                          className="w-24 h-24 rounded-full object-cover border-2 border-blue-500 shadow-md"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
                          <UserIcon className="w-12 h-12" />
                        </div>
                      )}
                      <label className="absolute inset-0 bg-black/40 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload className="w-5 h-5" />
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleFileChange} 
                          className="hidden" 
                        />
                      </label>
                    </div>
                    <span className="text-xs text-slate-400">Click avatar to upload profile photo (Max 2MB)</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                      <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        placeholder="John Doe"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                      <input 
                        type="email" 
                        value={formData.email} 
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        placeholder="john@example.com"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Mobile Number</label>
                      <input 
                        type="tel" 
                        value={formData.phoneNumber} 
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Academic Year</label>
                      <select 
                        value={formData.enrolledYear}
                        onChange={(e) => setFormData({ ...formData, enrolledYear: e.target.value })}
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Password {editingStudent && <span className="text-xs text-slate-400 font-normal">(Leave blank to keep current)</span>}
                      </label>
                      <input 
                        type="password" 
                        value={formData.password} 
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required={!editingStudent}
                        placeholder={editingStudent ? "••••••••" : "Create password"}
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                      />
                    </div>

                    {editingStudent && (
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Account Status</label>
                        <select 
                          value={formData.status}
                          onChange={(e) => setFormData({ ...formData, status: e.target.value as "active" | "blocked" })}
                          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:text-white text-sm"
                        >
                          <option value="active">Active</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-3 pt-5 mt-6 border-t border-slate-200 dark:border-slate-800">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)} 
                      className="px-5 py-2.5 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex items-center gap-2 px-5 py-2.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/70 rounded-xl shadow-lg shadow-blue-500/20 transition-all"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                        </>
                      ) : editingStudent ? (
                        "Save Updates"
                      ) : (
                        "Create Account"
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal: Delete Confirmation */}
        <AnimatePresence>
          {deleteConfirmId && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="p-6 text-center">
                  <div className="w-16 h-16 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-200 dark:border-red-900/30">
                    <Trash2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Student Account?</h3>
                  <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
                    This action is permanent and will completely remove this student's account and learning records.
                  </p>
                </div>
                <div className="flex border-t border-slate-200 dark:border-slate-800">
                  <button 
                    onClick={() => setDeleteConfirmId(null)}
                    className="flex-1 px-4 py-3.5 font-semibold text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850/50 border-r border-slate-200 dark:border-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleDelete}
                    className="flex-1 px-4 py-3.5 font-semibold text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                  >
                    Delete Safely
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

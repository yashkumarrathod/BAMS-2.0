"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { FileText, Plus, Trash2, Edit } from "lucide-react";

interface Subtopic {
  _id: string;
  name: string;
  topic: {
    _id: string;
    name: string;
  };
}

interface Resource {
  _id: string;
  title: string;
  type: string;
  content: string;
  subtopic: {
    _id: string;
    name: string;
  };
  order: number;
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ title: "", type: "pdf", content: "", subtopicId: "", order: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get all resources, but filter out 'video' type in the frontend if needed, 
      // or we can pass a query param ?type=pdf (our backend getResources doesn't support comma separated types yet)
      const [resourcesRes, subtopicsRes] = await Promise.all([
        api.get('/resources'),
        api.get('/subtopics')
      ]);
      
      const filteredResources = resourcesRes.data.filter((r: Resource) => r.type !== 'video');
      setResources(filteredResources);
      setSubtopics(subtopicsRes.data);
      
      if (subtopicsRes.data.length > 0) {
        setFormData(prev => ({ ...prev, subtopicId: subtopicsRes.data[0]._id }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/resources/${editingId}`, { 
          title: formData.title, 
          type: formData.type, 
          content: formData.content, 
          order: formData.order 
        });
      } else {
        await api.post(`/subtopics/${formData.subtopicId}/resources`, { 
          title: formData.title, 
          type: formData.type, 
          content: formData.content, 
          order: formData.order 
        });
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(prev => ({ ...prev, title: "", content: "", order: 0 }));
      
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
      await api.delete(`/resources/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const openEditModal = (resource: Resource) => {
    setFormData({ 
      title: resource.title, 
      type: resource.type,
      content: resource.content,
      subtopicId: resource.subtopic?._id || "", 
      order: resource.order 
    });
    setEditingId(resource._id);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Resources</h1>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormData(prev => ({ ...prev, title: "", content: "", type: "pdf", order: 0 }));
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Resource
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading resources...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Order</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Title</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Type</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Subtopic</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No resources found.</td>
                  </tr>
                ) : (
                  resources.map((resource) => (
                    <tr key={resource._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{resource.order}</td>
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
                          <FileText className="w-4 h-4" />
                        </div>
                        {resource.title}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300 uppercase text-xs font-bold">
                        {resource.type}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {resource.subtopic?.name || "Unknown"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(resource)} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(resource._id)} className="p-1.5 text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingId ? "Edit Resource" : "Add Resource"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!editingId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Subtopic</label>
                  <select 
                    value={formData.subtopicId}
                    onChange={e => setFormData({...formData, subtopicId: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {subtopics.map(s => (
                      <option key={s._id} value={s._id}>{s.name} (Topic: {s.topic?.name})</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Title</label>
                  <input 
                    type="text" 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Type</label>
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="pdf">PDF</option>
                    <option value="note">Note</option>
                    <option value="mcq">MCQ</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Display Order</label>
                  <input 
                    type="number" 
                    value={Number.isNaN(formData.order) ? "" : formData.order} 
                    onChange={e => setFormData({...formData, order: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Content (URL for PDF, Text for Note)</label>
                <textarea 
                  value={formData.content} 
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                  {editingId ? "Save Changes" : "Create Resource"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

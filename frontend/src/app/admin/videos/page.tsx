"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { Video, Plus, Trash2, Edit } from "lucide-react";

interface Subject {
  _id: string;
  name: string;
}

interface Topic {
  _id: string;
  name: string;
  subject: string;
}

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
  thumbnail?: string;
  duration?: number;
  subtopic: {
    _id: string;
    name: string;
  };
  order: number;
}

export default function VideosPage() {
  const [videos, setVideos] = useState<Resource[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ 
    title: "", 
    type: "video", 
    content: "", 
    thumbnail: "", 
    duration: 0, 
    subjectId: "",
    subtopicId: "", 
    order: 0 
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resourcesRes, subtopicsRes, topicsRes, subjectsRes] = await Promise.all([
        api.get('/resources?type=video'),
        api.get('/subtopics'),
        api.get('/topics'),
        api.get('/subjects')
      ]);
      
      setVideos(resourcesRes.data);
      setSubtopics(subtopicsRes.data);
      setTopics(topicsRes.data);
      setSubjects(subjectsRes.data);
      
      if (subjectsRes.data.length > 0) {
        setFormData(prev => ({ ...prev, subjectId: subjectsRes.data[0]._id }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubtopics = subtopics.filter((subtopic) => {
    const topic = topics.find((t) => t._id === subtopic.topic?._id);
    return topic && topic.subject === formData.subjectId;
  });

  const handleSubjectChange = (subjectId: string) => {
    const newFilteredSubtopics = subtopics.filter(s => {
      const topic = topics.find(t => t._id === s.topic?._id);
      return topic?.subject === subjectId;
    });
    setFormData(prev => ({ 
      ...prev, 
      subjectId, 
      subtopicId: newFilteredSubtopics.length > 0 ? newFilteredSubtopics[0]._id : "" 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/resources/${editingId}`, { 
          title: formData.title, 
          type: "video", 
          content: formData.content,
          thumbnail: formData.thumbnail,
          duration: formData.duration,
          order: formData.order 
        });
      } else {
        await api.post(`/subtopics/${formData.subtopicId}/resources`, { 
          title: formData.title, 
          type: "video", 
          content: formData.content,
          thumbnail: formData.thumbnail,
          duration: formData.duration,
          order: formData.order 
        });
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(prev => ({ 
        ...prev, 
        title: "", 
        content: "", 
        thumbnail: "", 
        duration: 0, 
        order: 0,
        subtopicId: filteredSubtopics.length > 0 ? filteredSubtopics[0]._id : ""
      }));
      
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    try {
      await api.delete(`/resources/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const openEditModal = (video: Resource) => {
    let subjectId = "";
    if (video.subtopic?._id) {
      const subtopic = subtopics.find(s => s._id === video.subtopic._id);
      if (subtopic) {
        const topic = topics.find(t => t._id === subtopic.topic?._id);
        if (topic) {
          subjectId = topic.subject;
        }
      }
    }

    setFormData({ 
      title: video.title, 
      type: "video",
      content: video.content,
      thumbnail: video.thumbnail || "",
      duration: video.duration || 0,
      subjectId: subjectId || (subjects.length > 0 ? subjects[0]._id : ""),
      subtopicId: video.subtopic?._id || "", 
      order: video.order 
    });
    setEditingId(video._id);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Videos</h1>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormData(prev => ({ ...prev, title: "", content: "", thumbnail: "", duration: 0, order: 0, subtopicId: filteredSubtopics.length > 0 ? filteredSubtopics[0]._id : "" }));
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Video
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading videos...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Order</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Title</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Subtopic</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Duration</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {videos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No videos found.</td>
                  </tr>
                ) : (
                  videos.map((video) => (
                    <tr key={video._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{video.order}</td>
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                          <Video className="w-4 h-4" />
                        </div>
                        {video.title}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {video.subtopic?.name || "Unknown"}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {video.duration ? `${Math.floor(video.duration / 60)}m ${video.duration % 60}s` : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(video)} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(video._id)} className="p-1.5 text-slate-400 hover:text-red-600 transition-colors">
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
                {editingId ? "Edit Video" : "Add Video"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!editingId && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Subject</label>
                    <select 
                      value={formData.subjectId}
                      onChange={e => handleSubjectChange(e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="">Select a subject...</option>
                      {subjects.map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Subtopic</label>
                    <select 
                      value={formData.subtopicId}
                      onChange={e => setFormData({...formData, subtopicId: e.target.value})}
                      required
                      disabled={!formData.subjectId}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                    >
                      <option value="">Select a subtopic...</option>
                      {filteredSubtopics.map(s => (
                        <option key={s._id} value={s._id}>{s.name} (Topic: {s.topic?.name})</option>
                      ))}
                    </select>
                  </div>
                </>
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
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Video Embed URL</label>
                  <input 
                    type="url" 
                    value={formData.content} 
                    onChange={e => setFormData({...formData, content: e.target.value})}
                    required
                    placeholder="https://iframe.mediadelivery.net/embed/..."
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Thumbnail URL (Optional)</label>
                  <input 
                    type="url" 
                    value={formData.thumbnail} 
                    onChange={e => setFormData({...formData, thumbnail: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Duration (seconds)</label>
                  <input 
                    type="number" 
                    value={Number.isNaN(formData.duration) ? "" : formData.duration} 
                    onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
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
              
              <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                  {editingId ? "Save Changes" : "Add Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

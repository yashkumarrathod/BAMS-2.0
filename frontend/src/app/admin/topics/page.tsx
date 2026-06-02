"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import api from "@/lib/api";
import { Layers, Plus, Trash2, Edit, ListTree } from "lucide-react";

interface Subject {
  _id: string;
  name: string;
}

interface Topic {
  _id: string;
  name: string;
  subject: string;
  order: number;
}

interface Subtopic {
  _id: string;
  name: string;
  topic: {
    _id: string;
    name: string;
  };
  order: number;
}

type ViewMode = "topics" | "subtopics";
type FormMode = "topic" | "subtopic";

export default function TopicsPage() {
  const [activeView, setActiveView] = useState<ViewMode>("topics");
  
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formType, setFormType] = useState<FormMode>("topic");
  const [formData, setFormData] = useState({ name: "", subjectId: "", topicId: "", order: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [topicsRes, subjectsRes, subtopicsRes] = await Promise.all([
        api.get('/topics'),
        api.get('/subjects'),
        api.get('/subtopics')
      ]);
      setTopics(topicsRes.data);
      setSubjects(subjectsRes.data);
      setSubtopics(subtopicsRes.data);
      
      if (subjectsRes.data.length > 0) {
        setFormData(prev => ({ ...prev, subjectId: subjectsRes.data[0]._id }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectChange = (subjectId: string) => {
    const filteredTopics = topics.filter(t => t.subject === subjectId);
    setFormData(prev => ({
      ...prev,
      subjectId,
      topicId: filteredTopics.length > 0 ? filteredTopics[0]._id : ""
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        if (formType === "topic") {
          await api.put(`/topics/${editingId}`, { name: formData.name, order: formData.order });
        } else {
          await api.put(`/subtopics/${editingId}`, { name: formData.name, order: formData.order });
        }
      } else {
        if (formType === "topic") {
          await api.post(`/subjects/${formData.subjectId}/topics`, { name: formData.name, order: formData.order });
        } else {
          await api.post(`/topics/${formData.topicId}/subtopics`, { name: formData.name, order: formData.order });
        }
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(prev => ({ ...prev, name: "", order: 0 }));
      
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteTopic = async (id: string) => {
    if (!confirm("Are you sure you want to delete this topic and all its subtopics?")) return;
    try {
      await api.delete(`/topics/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteSubtopic = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subtopic?")) return;
    try {
      await api.delete(`/subtopics/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const openEditTopicModal = (topic: Topic) => {
    setFormType("topic");
    setFormData({ name: topic.name, subjectId: topic.subject, topicId: "", order: topic.order });
    setEditingId(topic._id);
    setIsModalOpen(true);
  };

  const openEditSubtopicModal = (subtopic: Subtopic) => {
    setFormType("subtopic");
    const parentTopic = topics.find(t => t._id === subtopic.topic._id);
    setFormData({ 
      name: subtopic.name, 
      subjectId: parentTopic ? parentTopic.subject : (subjects[0]?._id || ""), 
      topicId: subtopic.topic._id, 
      order: subtopic.order 
    });
    setEditingId(subtopic._id);
    setIsModalOpen(true);
  };

  const getSubjectName = (id: string) => {
    return subjects.find(s => s._id === id)?.name || "Unknown";
  };
  
  const getSubjectNameForSubtopic = (subtopic: Subtopic) => {
    const parentTopic = topics.find(t => t._id === subtopic.topic._id);
    if (!parentTopic) return "Unknown";
    return getSubjectName(parentTopic.subject);
  };

  const filteredTopics = topics.filter(t => t.subject === formData.subjectId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <AdminSidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Topics & Subtopics</h1>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormType(activeView === "topics" ? "topic" : "subtopic");
              
              // Set defaults
              const defaultSubject = subjects.length > 0 ? subjects[0]._id : "";
              const availableTopics = topics.filter(t => t.subject === defaultSubject);
              const defaultTopic = availableTopics.length > 0 ? availableTopics[0]._id : "";
              
              setFormData({ name: "", subjectId: defaultSubject, topicId: defaultTopic, order: 0 });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add {activeView === "topics" ? "Topic" : "Subtopic"}
          </button>
        </div>
        
        {/* View Toggle */}
        <div className="flex gap-2 mb-6 p-1 bg-slate-200/50 dark:bg-slate-800/50 rounded-lg w-fit">
          <button
            onClick={() => setActiveView("topics")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeView === "topics" 
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" 
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Topics
          </button>
          <button
            onClick={() => setActiveView("subtopics")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeView === "subtopics" 
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" 
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Subtopics
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading data...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Order</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Name</th>
                  {activeView === "subtopics" && (
                    <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Topic</th>
                  )}
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Subject</th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeView === "topics" ? (
                  topics.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No topics found.</td>
                    </tr>
                  ) : (
                    topics.map((topic) => (
                      <tr key={topic._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{topic.order}</td>
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                            <Layers className="w-4 h-4" />
                          </div>
                          {topic.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                          {getSubjectName(topic.subject)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => openEditTopicModal(topic)} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteTopic(topic._id)} className="p-1.5 text-slate-400 hover:text-red-600 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )
                ) : (
                  subtopics.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No subtopics found.</td>
                    </tr>
                  ) : (
                    subtopics.map((subtopic) => (
                      <tr key={subtopic._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{subtopic.order}</td>
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                            <ListTree className="w-4 h-4" />
                          </div>
                          {subtopic.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                          {subtopic.topic?.name || "Unknown"}
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                          {getSubjectNameForSubtopic(subtopic)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => openEditSubtopicModal(subtopic)} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteSubtopic(subtopic._id)} className="p-1.5 text-slate-400 hover:text-red-600 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingId 
                  ? (formType === "topic" ? "Edit Topic" : "Edit Subtopic") 
                  : (formType === "topic" ? "Add Topic" : "Add Subtopic")
                }
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {!editingId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">What are you adding?</label>
                  <select 
                    value={formType}
                    onChange={e => {
                      setFormType(e.target.value as FormMode);
                      setFormData(prev => ({ ...prev, name: "", order: 0 }));
                    }}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="topic">Topic</option>
                    <option value="subtopic">Subtopic</option>
                  </select>
                </div>
              )}

              {!editingId && (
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
              )}
              
              {!editingId && formType === "subtopic" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Topic</label>
                  <select 
                    value={formData.topicId}
                    onChange={e => setFormData({...formData, topicId: e.target.value})}
                    required
                    disabled={!formData.subjectId}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                  >
                    {filteredTopics.length === 0 && <option value="">No topics available</option>}
                    {filteredTopics.map(t => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {formType === "topic" ? "Topic Name" : "Subtopic Name"}
                </label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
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
              
              <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                  {editingId 
                    ? `Save Changes`
                    : `Create ${formType === "topic" ? "Topic" : "Subtopic"}`
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

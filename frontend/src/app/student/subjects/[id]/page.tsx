"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import Link from "next/link";
import { ChevronRight, ArrowLeft, PlayCircle, FileText, FileJson, ChevronDown, ChevronUp } from "lucide-react";
import Navbar from "@/components/Navbar";

interface Resource {
  _id: string;
  title: string;
  type: string;
}

interface Subtopic {
  _id: string;
  name: string;
  resources: Resource[];
}

interface Topic {
  _id: string;
  name: string;
  subtopics: Subtopic[];
}

interface Subject {
  _id: string;
  name: string;
  year: string;
}

export default function SubjectPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [subject, setSubject] = useState<Subject | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchSubjectDetails = async () => {
      try {
        // Since we don't have a direct GET /subjects/:id, we can fetch all and filter or add it.
        // For now, we'll fetch topics and assume the first topic's subject gives us the name.
        // Wait, I should add a getSubjectById in the backend. 
        // For now, let's fetch topics for this subject
        const topicsRes = await api.get(`/subjects/${id}/topics`);
        const fetchedTopics = topicsRes.data;

        // Fetch subtopics and resources for each topic
        const fullyLoadedTopics = await Promise.all(
          fetchedTopics.map(async (topic: any) => {
            const subtopicsRes = await api.get(`/topics/${topic._id}/subtopics`);
            const fetchedSubtopics = subtopicsRes.data;
            
            const fullyLoadedSubtopics = await Promise.all(
              fetchedSubtopics.map(async (subtopic: any) => {
                const resourcesRes = await api.get(`/subtopics/${subtopic._id}/resources`);
                return { ...subtopic, resources: resourcesRes.data };
              })
            );
            
            return { ...topic, subtopics: fullyLoadedSubtopics };
          })
        );
        
        setTopics(fullyLoadedTopics);
        if(fullyLoadedTopics.length > 0) {
          // just setting a dummy subject name for display if subject is missing
          setSubject({ _id: id as string, name: "Subject Syllabus", year: "" });
        }
      } catch (error) {
        console.error("Failed to fetch subject details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjectDetails();
  }, [id]);

  const toggleTopic = (topicId: string) => {
    setExpandedTopics(prev => ({
      ...prev,
      [topicId]: !prev[topicId]
    }));
  };

  const getResourceIcon = (type: string) => {
    switch(type) {
      case 'video': return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case 'note': return <FileText className="h-4 w-4 text-emerald-500" />;
      case 'pdf': return <FileText className="h-4 w-4 text-red-500" />;
      case 'mcq': return <FileJson className="h-4 w-4 text-indigo-500" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{subject?.name || "Subject Syllabus"}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Browse topics and start learning</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <div key={topic._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <button
                  onClick={() => toggleTopic(topic._id)}
                  className="w-full flex items-center justify-between p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{topic.name}</h3>
                  {expandedTopics[topic._id] ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </button>
                
                {expandedTopics[topic._id] && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-6 mt-4">
                      {topic.subtopics.map(subtopic => (
                        <div key={subtopic._id}>
                          <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                            {subtopic.name}
                          </h4>
                          <div className="grid gap-2 pl-4 border-l-2 border-slate-100 dark:border-slate-800 ml-1">
                            {subtopic.resources.map(resource => (
                              <Link 
                                key={resource._id} 
                                href={`/student/resources/${resource._id}`}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 group transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  {getResourceIcon(resource.type)}
                                  <span className="text-slate-700 dark:text-slate-300 font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {resource.title}
                                  </span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-all transform -translate-x-2 group-hover:translate-x-0" />
                              </Link>
                            ))}
                            {subtopic.resources.length === 0 && (
                              <p className="text-sm text-slate-500 italic p-2">No resources available.</p>
                            )}
                          </div>
                        </div>
                      ))}
                      {topic.subtopics.length === 0 && (
                        <p className="text-slate-500 italic">No subtopics available.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

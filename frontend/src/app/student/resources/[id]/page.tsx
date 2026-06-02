"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import Navbar from "@/components/Navbar";
import { ArrowLeft, PlayCircle, FileText } from "lucide-react";

interface Resource {
  _id: string;
  title: string;
  type: string;
  content: string;
}

export default function ResourcePage() {
  const { id } = useParams();
  const router = useRouter();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Actually, we don't have a GET /resources/:id route. Let's assume we can fetch it, 
    // or I'll just write the component to handle the UI.
    const fetchResource = async () => {
      // Dummy fetch implementation since backend doesn't have GET /resources/:id yet.
      // I'll update the backend to support it.
      try {
        const { data } = await api.get(`/resources/${id}`);
        setResource(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResource();
  }, [id]);

  const renderContent = () => {
    if (!resource) return null;

    if (resource.type === "video") {
      return (
        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl">
          <iframe 
            src={resource.content} 
            loading="lazy" 
            style={{ border: 0, width: '100%', height: '100%' }}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;" 
            allowFullScreen
          ></iframe>
        </div>
      );
    }

    if (resource.type === "note") {
      return (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 prose dark:prose-invert max-w-none">
          <div dangerouslySetInnerHTML={{ __html: resource.content }} />
        </div>
      );
    }

    return <div>Unsupported resource type</div>;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="pt-24 pb-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {loading ? (
          <div className="h-[60vh] rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ) : (
          <div>
            <div className="mb-6 flex items-center gap-3">
              {resource?.type === 'video' ? <PlayCircle className="h-8 w-8 text-blue-500" /> : <FileText className="h-8 w-8 text-emerald-500" />}
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{resource?.title}</h1>
            </div>
            {renderContent()}
          </div>
        )}
      </main>
    </div>
  );
}

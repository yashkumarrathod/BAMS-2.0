"use client";

import { useState } from "react";
import api from "@/lib/api";
import { X, HelpCircle, Loader2, Send, MessageSquare, AlertTriangle, Heart } from "lucide-react";
import { motion } from "framer-motion";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const [requestType, setRequestType] = useState<"contact_admin" | "report_issue" | "feedback">("contact_admin");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Please describe your request message");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/student-profile/support", {
        requestType,
        message,
      });

      setSuccess("Support ticket submitted successfully! Admin will contact you shortly.");
      setMessage("");
      setTimeout(() => {
        setSuccess("");
        onClose();
      }, 2500);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit support request");
    } finally {
      setLoading(false);
    }
  };

  const getSectionIcon = () => {
    switch (requestType) {
      case "report_issue":
        return <AlertTriangle className="w-8 h-8 text-rose-500" />;
      case "feedback":
        return <Heart className="w-8 h-8 text-amber-500 fill-amber-500/20" />;
      default:
        return <MessageSquare className="w-8 h-8 text-blue-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-slate-900 border border-slate-800 text-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-500" /> Help & Support
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-450 p-3 rounded-xl text-sm text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-sm text-center font-medium">
              {success}
            </div>
          )}

          {/* Icon Badge Indicator */}
          <div className="flex flex-col items-center text-center gap-2 bg-slate-950/40 p-4 rounded-2xl border border-slate-850">
            {getSectionIcon()}
            <span className="text-xs text-slate-400">
              {requestType === "contact_admin" && "Submit details to contact our administrators."}
              {requestType === "report_issue" && "Provide details of the issue so we can investigate and fix it."}
              {requestType === "feedback" && "We appreciate any ideas, feedback, or portal reviews!"}
            </span>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Support Type
              </label>
              <select
                value={requestType}
                onChange={(e) => setRequestType(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/55 transition-all text-white text-sm"
              >
                <option value="contact_admin">Contact Administrator</option>
                <option value="report_issue">Report System Issue</option>
                <option value="feedback">Submit Portal Feedback</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Detailed Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/55 transition-all text-white text-sm resize-none"
                placeholder={
                  requestType === "feedback"
                    ? "Type your feedback here..."
                    : requestType === "report_issue"
                    ? "Please describe the issue, page URL, and steps to reproduce..."
                    : "Type your query for the administrator here..."
                }
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 font-semibold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-650/70 rounded-xl shadow-lg shadow-blue-500/20 transition-all text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Send Request
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

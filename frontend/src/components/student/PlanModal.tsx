"use client";

import { useState } from "react";
import api from "@/lib/api";
import { X, CreditCard, Loader2, Check, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  subscriptionPlan?: "free" | "premium";
  subscriptionExpiry?: string | Date;
}

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUpdateUser: (userData: any) => void;
}

export default function PlanModal({ isOpen, onClose, user, onUpdateUser }: PlanModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await api.post("/student-profile/upgrade");
      // Merge updated subscription plan and expiry to current user details
      onUpdateUser({
        ...user,
        subscriptionPlan: data.subscriptionPlan,
        subscriptionExpiry: data.subscriptionExpiry,
      });
      setSuccess("Upgraded successfully! Enjoy Premium Access.");
      setTimeout(() => {
        setSuccess("");
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to process plan upgrade");
    } finally {
      setLoading(false);
    }
  };

  const isPremium = user.subscriptionPlan === "premium";
  const expiryDateString = user.subscriptionExpiry
    ? new Date(user.subscriptionExpiry).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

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
            <CreditCard className="w-5 h-5 text-blue-500" /> Plan & Subscription
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-450 p-3 rounded-xl text-sm text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-sm text-center font-medium animate-pulse">
              {success}
            </div>
          )}

          {/* Current Plan Overview */}
          <div className="relative overflow-hidden bg-slate-950 p-6 rounded-2xl border border-slate-850 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-2xs uppercase tracking-wider text-slate-500 font-semibold block">
                  Current Status
                </span>
                <h3 className="text-2xl font-black mt-1 flex items-center gap-2">
                  {isPremium ? (
                    <>
                      Premium Plan <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
                    </>
                  ) : (
                    "Free Access"
                  )}
                </h3>
              </div>
              <span
                className={`px-3 py-1 text-2xs font-extrabold rounded-full ${
                  isPremium
                    ? "bg-amber-400/10 text-amber-400 border border-amber-450/20"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {isPremium ? "ACTIVE" : "FREE"}
              </span>
            </div>

            {isPremium && expiryDateString && (
              <div className="text-xs text-slate-400 border-t border-slate-900 pt-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Subscription expires on: <strong className="text-white">{expiryDateString}</strong></span>
              </div>
            )}
          </div>

          {/* Features Comparison / details */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Premium Plan Includes
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-350">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Unlimited access to all video lectures for your academic year</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Downloadable notes, syllabus guides, and reference documents</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Personalized dashboard trackers and diagnostic statistics</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Priority help desk support tickets directly to administrators</span>
              </li>
            </ul>
          </div>

          {/* Action Upgrade button */}
          {!isPremium && (
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-98 transition-all text-sm mt-4 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Upgrading Plan...
                </>
              ) : (
                "Upgrade to Premium Access"
              )}
            </button>
          )}

          {isPremium && (
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-2xl active:scale-98 transition-all text-sm mt-4 cursor-pointer"
            >
              Close Panel
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

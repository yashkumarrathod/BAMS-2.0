"use client";

import Navbar from "@/components/Navbar";
import { ArrowRight, Award } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
      {/* College Background Image */}
      <div className="absolute inset-0 bg-[url('/college_bg.jpg')] bg-cover bg-center -z-20" />
      {/* Premium overlay for readability and color blending */}
      <div className="absolute inset-0 bg-white/75 dark:bg-slate-950/85 backdrop-blur-[6px] -z-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-50 dark:to-slate-950 -z-10" />

      <Navbar />
      
      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-[90vh] flex items-center justify-center">
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-semibold tracking-wide mb-6">
              <Award className="h-4 w-4" />
              #1 Platform for BAMS Students of
            </span>
            <div className="flex justify-center mb-8">
              <div className="bg-white border border-slate-200/80 px-6 py-3 rounded-2xl shadow-lg shadow-slate-200/10 inline-flex items-center justify-center">
                <img 
                  src="/smbt_logo_white.png" 
                  alt="SMBT Ayurved College & Hospital" 
                  className="h-7 md:h-10 max-w-[240px] sm:max-w-[350px] md:max-w-[440px] object-contain"
                />
              </div>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8">
              Learn Smart, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Learn Fast.</span>
              <span className="block mt-4 text-4xl md:text-6xl font-bold text-slate-700 dark:text-slate-300">
                with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-blue-500">AYUVERSE !</span>
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-xl text-slate-600 dark:text-slate-400 mx-auto mb-10">
              Your complete digital companion for BAMS studies. High-quality video lectures, comprehensive notes, and interactive quizzes all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:-translate-y-0.5"
              >
                Start Learning Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Campus Showcase Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 rounded-3xl overflow-hidden shadow-xl grid md:grid-cols-2 items-center gap-8 p-8 md:p-12"
        >
          <div>
            <span className="text-blue-600 dark:text-blue-400 font-semibold tracking-wide uppercase text-sm">Our Campus</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-2 mb-4">
              SMBT Ayurved College & Hospital
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-6">
              Step into a world of traditional wisdom integrated with modern medical education. Our state-of-the-art campus provides the perfect environment for students to master BAMS and excel in Ayurvedic medicine.
            </p>
          </div>
          <div className="relative group overflow-hidden rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
            <img 
              src="/college_bg.jpg" 
              alt="SMBT College Campus" 
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-102"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

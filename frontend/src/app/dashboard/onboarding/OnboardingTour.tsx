"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, MessageSquare, FileText, Sparkles, CreditCard, X, ArrowRight, ArrowLeft } from "lucide-react";

export default function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    // Show tour only on first-time logins
    const completed = localStorage.getItem("onboardingCompleted");
    if (!completed) {
      setIsOpen(true);
    }
  }, []);

  const handleComplete = () => {
    localStorage.setItem("onboardingCompleted", "true");
    setIsOpen(false);
  };

  const steps = [
    {
      title: "Welcome to BhashaBridge AI!",
      desc: "You are standing inside BhashaBridge - India's premium AI Translation SaaS platform optimized for local regional languages.",
      icon: Sparkles,
      color: "text-indigo-400"
    },
    {
      title: "Real-time Dialect Translators",
      desc: "Optimize translation outputs for Telangana, Rayalaseema, Hinglish, or Tenglish. Type or hold-to-speak with instant voice playbacks.",
      icon: Globe,
      color: "text-violetAccent"
    },
    {
      title: "Walkie-Talkie Socket Dialogue",
      desc: "Speak naturally across language barriers. STOMP-based WebSocket rooms translate and synthesize native audio on-the-fly.",
      icon: MessageSquare,
      color: "text-mintAccent"
    },
    {
      title: "OCR Posters & PDF Translators",
      desc: "Drag & drop billing lists, billboards, or multi-page manuals. Ingest, parse paragraph-by-paragraph, and download translated text files.",
      icon: FileText,
      color: "text-indigo-400"
    },
    {
      title: "Razorpay Sandbox Upgrades",
      desc: "Upgrading your limit tier is simple. Initiate payment, confirm the mock checkout overlay, and watch subscription quotas upgrade immediately.",
      icon: CreditCard,
      color: "text-mintAccent"
    }
  ];

  if (!isOpen) return null;

  const ActiveIcon = steps[currentStep].icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-6 select-none">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="w-full max-w-lg glass-panel rounded-3xl p-8 relative overflow-hidden border-indigoAccent/20 shadow-2xl shadow-indigo-950/50"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-2xl rounded-full" />

          {/* Close */}
          <button 
            onClick={handleComplete}
            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Steps Presentation */}
          <div className="space-y-6 pt-2 text-center">
            
            {/* Step Icon */}
            <motion.div 
              key={currentStep}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto ${steps[currentStep].color}`}
            >
              <ActiveIcon className="w-8 h-8" />
            </motion.div>

            {/* Step Text */}
            <div className="space-y-2.5 max-w-md mx-auto">
              <motion.h3 
                key={`t-${currentStep}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-display font-extrabold text-2xl text-white"
              >
                {steps[currentStep].title}
              </motion.h3>
              <motion.p 
                key={`d-${currentStep}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-xs text-slate-400 leading-relaxed font-light"
              >
                {steps[currentStep].desc}
              </motion.p>
            </div>

            {/* Stepper Dots Indicator */}
            <div className="flex justify-center gap-1.5 py-2">
              {steps.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentStep ? 'w-6 bg-indigoAccent' : 'w-1.5 bg-white/10'
                  }`}
                />
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-between border-t border-white/5 pt-5 mt-2">
              <button 
                onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                disabled={currentStep === 0}
                className="px-4 py-2 rounded-xl text-xs font-semibold hover:bg-white/5 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>

              {currentStep < steps.length - 1 ? (
                <button 
                  onClick={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
                  className="px-6 py-2.5 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-colors text-xs font-semibold text-white flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                >
                  Next step <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button 
                  onClick={handleComplete}
                  className="px-6 py-2.5 rounded-xl bg-mintAccent hover:bg-mintAccent/90 transition-colors text-xs font-semibold text-white flex items-center gap-1.5 shadow-md shadow-mintAccent/20"
                >
                  Launch Workspace!
                </button>
              )}
            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}

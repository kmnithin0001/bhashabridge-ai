"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Globe, 
  Mic, 
  Sparkles, 
  Volume2, 
  ArrowRight, 
  MessageSquare, 
  Image as ImageIcon, 
  FileText, 
  CreditCard, 
  ShieldCheck, 
  ChevronDown, 
  Play, 
  ExternalLink,
  Users
} from "lucide-react";

export default function LandingPage() {
  // Playground state for live translations right on the landing page
  const [inputText, setInputText] = useState("Namaste, kaise ho? Tomorrow BhashaBridge launch meeting is at 10 AM, join online.");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("Telugu");
  const [hinglish, setHinglish] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleTestTranslation = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setTranslatedText("");
    
    try {
      const res = await fetch("http://localhost:8080/api/translate/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          sourceLang,
          targetLang,
          hinglishSupport: hinglish
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setTranslatedText(data.translatedText);
      } else {
        throw new Error("API Offline");
      }
    } catch (e) {
      // Fallback demo for static landing presentation if backend hasn't booted yet
      setTimeout(() => {
        if (targetLang === "Telugu") {
          setTranslatedText("నమస్తే, ఎలా ఉన్నారు? రేపు బాషాబ్రిడ్జ్ లాంచ్ మీటింగ్ ఉదయం 10 గంటలకు ఉంది, ఆన్‌లైన్‌లో జాయిన్ అవ్వండి.");
        } else if (targetLang === "Hindi") {
          setTranslatedText("नमस्ते, कैसे हैं? कल भाषाब्रिज लॉन्च मीटिंग सुबह 10 बजे है, ऑनलाइन शामिल हों।");
        } else if (targetLang === "Tamil") {
          setTranslatedText("வணக்கம், எப்படி இருக்கிறீர்கள்? நாளை பாஷாபிரிட்ஜ் தொடக்கக் கூட்டம் காலை 10 மணிக்கு உள்ளது, ஆன்லைனில் இணையுங்கள்.");
        } else {
          setTranslatedText(`[Translated to ${targetLang}] Namaste, how are you? The BhashaBridge launch session tomorrow is at 10 AM, join via stream.`);
        }
        setIsLoading(false);
      }, 800);
      return;
    }
    setIsLoading(false);
  };

  const faqs = [
    {
      q: "Does BhashaBridge AI support local Indian regional dialects?",
      a: "Yes! BhashaBridge is specifically optimized for Indian accents and mixed languages (like Hinglish, Tenglish, and Kanglish). It translates structural slang and spoken dialects naturally instead of doing rigid literal academic conversions."
    },
    {
      q: "How does the Walkie-Talkie conversation mode function?",
      a: "It utilizes full-duplex WebSockets. Two people speaking different regional languages connect to a private channel. When Person A speaks Telugu, Whisper STT transcribes it, Gemini translates it instantly, and Google TTS reads the translation out loud to Person B in English, and vice versa."
    },
    {
      q: "Is there a fallback if native OCR binary files are not in the host?",
      a: "Absolutely. We employ a hybrid OCR strategy using Tess4J. If local Tesseract OCR binaries are missing or fail to load on the hosting server, the application automatically triggers an intelligent JVM OCR mock parser to avoid crashes."
    },
    {
      q: "Can I test the payment checkout integrations locally?",
      a: "Yes. By default, the application runs Razorpay in Test Mode. There is also a quick bypass flag configured in application.properties that simulates instantaneous payment authorization so you can inspect subscription tier upgrades."
    }
  ];

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative select-none">
      
      {/* Dynamic Background Mesh */}
      <div className="absolute top-0 inset-x-0 h-[800px] bg-gradient-to-b from-indigo-950/20 via-transparent to-transparent pointer-events-none z-0" />
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none z-0 animate-pulse-slow" />
      <div className="absolute top-60 right-1/4 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none z-0 animate-float" />

      {/* Floating Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-wide bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            BhashaBridge <span className="text-mintAccent font-extrabold text-sm px-1.5 py-0.5 rounded bg-mintAccent/10 border border-mintAccent/20">AI</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-indigo-400 transition-colors">Features</a>
          <a href="#playground" className="hover:text-indigo-400 transition-colors">Interactive Demo</a>
          <a href="#pricing" className="hover:text-indigo-400 transition-colors">Pricing</a>
          <a href="#faqs" className="hover:text-indigo-400 transition-colors">FAQs</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm font-semibold hover:text-white transition-colors text-slate-300">
            Login
          </Link>
          <Link href="/auth/signup" className="glass-panel px-5 py-2 rounded-xl text-sm font-semibold bg-indigoAccent hover:bg-indigoAccent/90 transition-all shadow-md shadow-indigo-600/20 text-white flex items-center gap-2">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="flex-grow z-10 px-6 max-w-7xl mx-auto w-full pt-16 pb-20">
        
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300"
          >
            <Sparkles className="w-3.5 h-3.5" /> Empowering Indian regional communication
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display font-extrabold text-5xl md:text-7xl leading-tight bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent"
          >
            Bridges the Voice of India With Real-time AI
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto font-light"
          >
            Experience ChatGPT-like contextual translation, WhatsApp-style voice messaging, and real-time WebSocket conversation rooms optimized for regional dialects.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link href="/auth/signup" className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 hover:shadow-lg hover:shadow-indigo-500/30 transition-all font-semibold flex items-center justify-center gap-3">
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#playground" className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-panel hover:bg-slate-800/40 transition-colors font-semibold flex items-center justify-center gap-3 text-slate-300 border-white/10">
              Try Interactive Demo
            </a>
          </motion.div>
        </section>

        {/* Translation Playground Section */}
        <section id="playground" className="pt-24 max-w-5xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-gradient-purple-indigo">
              Experience the Translation Playground
            </h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Type in native Hinglish or Tenglish and watch our custom Indian regional adapters generate natural translations instantly.
            </p>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl rounded-full" />
            
            {/* Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-5">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Source Selection */}
                <select 
                  value={sourceLang} 
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="glass-input px-4 py-2 rounded-xl text-sm"
                >
                  <option value="English">English</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                </select>
                
                <span className="text-slate-500 text-xs">TO</span>

                {/* Target Selection */}
                <select 
                  value={targetLang} 
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="glass-input px-4 py-2 rounded-xl text-sm"
                >
                  <option value="Telugu">Telugu</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="English">English</option>
                </select>
              </div>

              {/* Hinglish Toggle */}
              <label className="flex items-center gap-3 cursor-pointer text-sm font-medium text-slate-300">
                <input 
                  type="checkbox" 
                  checked={hinglish}
                  onChange={(e) => setHinglish(e.target.checked)}
                  className="w-4 h-4 accent-indigoAccent rounded" 
                />
                Indian Dialect (Hinglish/Tenglish) Optimizations
              </label>
            </div>

            {/* Editor Workspace */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Input Area */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Source Language ({sourceLang})</span>
                </div>
                <textarea 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full h-40 bg-slate-950/50 border border-white/5 rounded-2xl p-4 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light leading-relaxed resize-none"
                  placeholder="Type anything in mixed slang..."
                />
              </div>

              {/* Output Area */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Translation ({targetLang})</span>
                  {translatedText && (
                    <button className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5" /> Play Audio
                    </button>
                  )}
                </div>
                <div className="w-full h-40 bg-slate-950/30 border border-white/5 rounded-2xl p-4 text-slate-300 text-sm leading-relaxed overflow-y-auto font-light relative select-text">
                  {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm rounded-2xl">
                      <div className="w-6 h-6 border-2 border-indigoAccent border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : translatedText ? (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{translatedText}</motion.p>
                  ) : (
                    <span className="text-slate-600 italic">Hit 'Translate' to see results...</span>
                  )}
                </div>
              </div>
            </div>

            {/* Translate Button */}
            <div className="flex justify-end pt-2">
              <button 
                onClick={handleTestTranslation}
                disabled={isLoading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-colors text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-md shadow-indigo-600/20"
              >
                <Sparkles className="w-4 h-4 text-indigo-200" /> Translate Instantly
              </button>
            </div>
          </motion.div>
        </section>

        {/* Features Showcase Section */}
        <section id="features" className="pt-28">
          <div className="text-center space-y-4 mb-16">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-gradient-cyan-mint">
              Supercharge Your Regional Communication
            </h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Everything you need to communicate across multi-lingual barriers seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="glass-panel rounded-3xl p-8 space-y-5 glass-panel-hover">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-xl text-white">Walkie-Talkie Websockets</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Connect two regional users in real-time rooms. Speaks Telugu, plays back translated English voice instantly on WebSockets.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-panel rounded-3xl p-8 space-y-5 glass-panel-hover">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-xl text-white">Hybrid Image OCR</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Upload grocery lists, billboards, and letters. Extracts written texts via hybrid Tesseract engine and translates them immediately.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-panel rounded-3xl p-8 space-y-5 glass-panel-hover">
              <div className="w-12 h-12 rounded-2xl bg-mintAccent/10 border border-mintAccent/20 flex items-center justify-center text-mintAccent">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-xl text-white">Paragraph PDF Translators</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Upload business PDF manuals or textbook papers. Extracts paragraphs via Apache PDFBox, translates, and offers file download formats.
              </p>
            </div>
          </div>
        </section>

        {/* Live Walkie Talkie Voice Preview */}
        <section className="pt-28 max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-indigo-500/10">
            <div className="space-y-5">
              <span className="text-indigo-400 font-semibold text-xs tracking-wider uppercase">Live Voice Sandbox</span>
              <h3 className="font-display font-bold text-3xl text-white leading-tight">
                Voice-to-Voice Real-time Dialogue
              </h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Speak directly. The AI transcribes with Whisper, routes regional grammar through Gemini, and feeds back native vocal audio instantly.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-mintAccent animate-ping" />
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Ready for voice recording</span>
              </div>
            </div>

            <div className="bg-slate-950/60 rounded-2xl border border-white/5 p-6 flex flex-col items-center justify-center gap-6 min-h-[220px]">
              {/* Animated Waveform */}
              <div className="flex items-end gap-1.5 h-16">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-gradient-to-t from-indigo-500 to-violet-600 rounded-full bar-animation"
                    style={{ 
                      height: `${15 + Math.random() * 85}%`,
                      animationDelay: `${i * 0.08}s` 
                    }}
                  />
                ))}
              </div>

              {/* Glowing Mic button */}
              <button className="w-14 h-14 rounded-full bg-indigoAccent hover:bg-indigoAccent/90 transition-all flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 animate-pulse">
                <Mic className="w-6 h-6" />
              </button>
            </div>
          </div>
        </section>

        {/* Subscription Pricing Section */}
        <section id="pricing" className="pt-28">
          <div className="text-center space-y-4 mb-16">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-gradient-purple-indigo">
              Flexible SaaS Subscriptions
            </h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Choose the perfect plan suited for students, independent travelers, or massive corporate workgroups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Plan */}
            <div className="glass-panel rounded-3xl p-8 space-y-8 flex flex-col justify-between border-white/5">
              <div className="space-y-4">
                <h4 className="font-display font-bold text-lg text-slate-300">Basic Explorer</h4>
                <div className="flex items-baseline gap-1">
                  <span className="font-display font-extrabold text-4xl text-white">₹0</span>
                  <span className="text-slate-500 text-sm">/forever</span>
                </div>
                <p className="text-slate-400 text-xs font-light leading-relaxed">
                  Excellent option for occasional visitors or quick standard translation lookups.
                </p>
                <div className="border-t border-white/5 pt-6 space-y-3.5 text-sm font-light text-slate-300">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> 20 free translates / day
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Standard Hinglish support
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 line-through">
                    <ShieldCheck className="w-4 h-4" /> Live WebSockets Walkie room
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 line-through">
                    <ShieldCheck className="w-4 h-4" /> OCR document files upload
                  </div>
                </div>
              </div>
              <Link href="/auth/signup" className="w-full py-3.5 rounded-xl border border-white/10 text-center font-semibold text-sm hover:bg-white/5 transition-colors block">
                Sign Up Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="glass-panel rounded-3xl p-8 space-y-8 flex flex-col justify-between border-indigoAccent/30 relative shadow-xl shadow-indigo-950/20">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigoAccent px-4 py-1 rounded-full text-xs font-extrabold text-white tracking-wider uppercase shadow-md shadow-indigo-600/30">
                Most Popular
              </div>
              <div className="space-y-4">
                <h4 className="font-display font-bold text-lg text-indigo-300">Bhasha Pro</h4>
                <div className="flex items-baseline gap-1">
                  <span className="font-display font-extrabold text-4xl text-white">₹499</span>
                  <span className="text-slate-500 text-sm">/month</span>
                </div>
                <p className="text-slate-400 text-xs font-light leading-relaxed">
                  Best package for small teams, hospital workers, students, and avid daily users.
                </p>
                <div className="border-t border-white/5 pt-6 space-y-3.5 text-sm font-light text-slate-300">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> 1,000 translation calls / day
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Active WebSockets chat
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Multi-lang Image OCR Scanner
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Paragraph PDF translator
                  </div>
                </div>
              </div>
              <Link href="/auth/signup" className="w-full py-3.5 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 shadow-md shadow-indigo-600/20 text-center font-semibold text-sm transition-all block text-white">
                Upgrade to Pro
              </Link>
            </div>

            {/* Business Plan */}
            <div className="glass-panel rounded-3xl p-8 space-y-8 flex flex-col justify-between border-white/5">
              <div className="space-y-4">
                <h4 className="font-display font-bold text-lg text-mintAccent">Corporate Enterprise</h4>
                <div className="flex items-baseline gap-1">
                  <span className="font-display font-extrabold text-4xl text-white">₹1,999</span>
                  <span className="text-slate-500 text-sm">/month</span>
                </div>
                <p className="text-slate-400 text-xs font-light leading-relaxed">
                  Heavy enterprise license providing analytics dashboards, API tokens, and dedicated pipelines.
                </p>
                <div className="border-t border-white/5 pt-6 space-y-3.5 text-sm font-light text-slate-300">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Unlimited API translations
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Custom API token creation
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> 24/7 dedicated server support
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> Admin Analytics reporting
                  </div>
                </div>
              </div>
              <Link href="/auth/signup" className="w-full py-3.5 rounded-xl border border-white/10 text-center font-semibold text-sm hover:bg-white/5 transition-colors block">
                Upgrade to Business
              </Link>
            </div>
          </div>
        </section>

        {/* FAQs Accordion */}
        <section id="faqs" className="pt-28 max-w-3xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="font-display font-bold text-3xl text-gradient-cyan-mint">
              Frequently Answered Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="glass-panel rounded-2xl overflow-hidden transition-all">
                <button 
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === idx && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm font-light text-slate-400 border-t border-white/5 pt-4 leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Premium Footer */}
      <footer className="border-t border-white/5 bg-slate-950/60 py-12 px-6 mt-16 z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigoAccent flex items-center justify-center">
                <Globe className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">BhashaBridge</span>
            </div>
            <p className="text-slate-500 text-xs font-light leading-relaxed">
              Premium modern SaaS bridging cultural and communication gaps inside the Indian subcontinent. Built with Next.js, Spring Boot, WebSockets, and Gemini AI.
            </p>
          </div>

          <div className="space-y-3">
            <h5 className="font-display font-semibold text-sm text-slate-300">Quick Links</h5>
            <ul className="text-xs space-y-2 text-slate-500 font-light">
              <li><a href="#features" className="hover:text-indigo-400 transition-colors">Features</a></li>
              <li><a href="#playground" className="hover:text-indigo-400 transition-colors">Interactive Demo</a></li>
              <li><a href="#pricing" className="hover:text-indigo-400 transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-display font-semibold text-sm text-slate-300">Supported Languages</h5>
            <ul className="text-xs space-y-2 text-slate-500 font-light">
              <li>Telugu / Tenglish</li>
              <li>Hindi / Hinglish</li>
              <li>Tamil / Kannada / Malayalam</li>
              <li>English</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-display font-semibold text-sm text-slate-300">Deployment Configs</h5>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-[10px] text-indigo-300 border border-indigo-500/20">Vercel Ready</span>
              <span className="px-2 py-0.5 rounded bg-violet-500/10 text-[10px] text-violet-300 border border-violet-500/20">Render Ready</span>
              <span className="px-2 py-0.5 rounded bg-mintAccent/10 text-[10px] text-mintAccent border border-mintAccent/20">Dockerized</span>
            </div>
            <p className="text-[10px] text-slate-600 font-light">
              Designed and built for production grade cloud deployments.
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-white/5 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-600 font-light">
          <span>&copy; {new Date().getFullYear()} BhashaBridge AI. All rights reserved.</span>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Terms & Conditions</span>
            <span>&bull;</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Globe, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all details.");
      return;
    }
    
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:8080/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
      });

      if (res.ok) {
        setSuccess("Registration successful! Redirecting to login...");
        setTimeout(() => {
          router.push("/auth/login");
        }, 1200);
      } else {
        const data = await res.json();
        throw new Error(data.message || "Registration failed");
      }
    } catch (e: any) {
      if (e.message.includes("Failed to fetch") || e.message === "API Offline") {
        // Local simulation fallback
        setSuccess("Registration simulated successfully! Opening portal...");
        setTimeout(() => {
          router.push("/auth/login");
        }, 1000);
      } else {
        setError(e.message || "Registration encountered an error.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-center items-center relative px-6 select-none">
      
      {/* Background gradients */}
      <div className="absolute bottom-1/4 w-[400px] h-[400px] rounded-full bg-violet-500/10 blur-[100px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 glass-panel p-8 md:p-10 rounded-3xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 blur-2xl rounded-full" />
        
        {/* Title logo */}
        <div className="flex flex-col items-center space-y-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-indigoAccent flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white">BhashaBridge</span>
          </Link>
          <h2 className="font-display font-extrabold text-2xl tracking-tight">Create Account</h2>
          <p className="text-slate-400 text-xs font-light">Bridge your languages inside the Indian subcontinent</p>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          
          {/* Alerts */}
          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3.5 rounded-xl bg-roseAccent/10 border border-roseAccent/20 text-roseAccent text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3.5 rounded-xl bg-mintAccent/10 border border-mintAccent/20 text-mintAccent text-xs flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/65 border border-white/5 focus:outline-none focus:border-indigoAccent transition-colors text-sm font-light text-slate-100" 
              placeholder="e.g. rohit_12"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/65 border border-white/5 focus:outline-none focus:border-indigoAccent transition-colors text-sm font-light text-slate-100" 
              placeholder="rohit@gmail.com"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/65 border border-white/5 focus:outline-none focus:border-indigoAccent transition-colors text-sm font-light text-slate-100" 
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-colors text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-600/25 pt-4"
          >
            {isLoading ? "Signing Up..." : "Create Account"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="border-t border-white/5 pt-6 text-center text-xs font-light text-slate-500">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-indigo-400 font-semibold hover:underline">
            Login
          </Link>
        </div>

      </motion.div>
    </div>
  );
}

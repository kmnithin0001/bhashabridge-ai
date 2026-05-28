"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Globe, 
  MessageSquare, 
  FileText, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  User, 
  Sparkles,
  ShieldAlert
} from "lucide-react";
import OnboardingTour from "./onboarding/OnboardingTour";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState({
    username: "",
    email: "",
    role: "",
    subscriptionType: "FREE",
    apiCallsUsed: 0,
    apiCallsLimit: 20
  });

  useEffect(() => {
    // 1. Verify Authentication token exists
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/auth/login");
      return;
    }

    // 2. Load cached details
    const username = localStorage.getItem("username") || "Explorer";
    const email = localStorage.getItem("email") || "";
    const role = localStorage.getItem("role") || "ROLE_USER";
    const subscriptionType = localStorage.getItem("subscriptionType") || "FREE";
    const apiCallsUsed = Number(localStorage.getItem("apiCallsUsed") || "0");
    const apiCallsLimit = Number(localStorage.getItem("apiCallsLimit") || "20");

    setUser({
      username,
      email,
      role,
      subscriptionType,
      apiCallsUsed,
      apiCallsLimit
    });
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/auth/login");
  };

  const navItems = [
    { name: "Real-time Translator", href: "/dashboard/translator", icon: Globe },
    { name: "Walkie-Talkie Room", href: "/dashboard/conversation", icon: MessageSquare },
    { name: "OCR & PDF translator", href: "/dashboard/documents", icon: FileText },
    { name: "Analytics & History", href: "/dashboard/analytics", icon: TrendingUp },
    { name: "Billing & Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const isAdmin = user.role === "ROLE_ADMIN";

  const getPlanColor = (tier: string) => {
    if (tier === "BUSINESS") return "text-mintAccent bg-mintAccent/10 border-mintAccent/20";
    if (tier === "PRO") return "text-violetAccent bg-violetAccent/10 border-violetAccent/20";
    return "text-slate-400 bg-white/5 border-white/5";
  };

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col md:flex-row select-none">
      
      {/* Background gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none z-0" />

      {/* Onboarding tour overlay */}
      <OnboardingTour />

      {/* Mobile Top Navbar */}
      <header className="md:hidden w-full glass-panel border-b border-white/5 px-6 py-4 flex items-center justify-between z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigoAccent flex items-center justify-center">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-white">BhashaBridge</span>
        </Link>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-300"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Persistent Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-[#0C101B]/80 border-r border-white/5 p-6 space-y-8 z-30 flex-shrink-0">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-white">BhashaBridge</span>
        </Link>

        <div className="p-4 rounded-2xl glass-panel relative overflow-hidden flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-slate-300">
              <User className="w-4 h-4" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="font-medium text-sm text-slate-200 truncate">{user.username}</span>
              <span className={`text-[10px] w-fit font-bold px-2 py-0.5 rounded border mt-0.5 ${getPlanColor(user.subscriptionType)}`}>
                {user.subscriptionType} TIER
              </span>
            </div>
          </div>
          
          <div className="mt-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              <span>Translations Quota</span>
              <span>{user.apiCallsUsed}/{user.apiCallsLimit}</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigoAccent rounded-full" 
                style={{ width: `${Math.min(100, (user.apiCallsUsed / user.apiCallsLimit) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <nav className="flex-grow space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-all font-medium ${
                  isActive 
                    ? "bg-indigoAccent text-white shadow-md shadow-indigo-600/20 font-semibold" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4.5 h-4.5" /> {item.name}
              </Link>
            );
          })}

          {isAdmin && (
            <Link 
              href="/dashboard/admin"
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-all font-semibold ${
                pathname === "/dashboard/admin"
                  ? "bg-roseAccent text-white shadow-md shadow-rose-600/20"
                  : "text-roseAccent/80 hover:text-roseAccent hover:bg-roseAccent/5"
              }`}
            >
              <ShieldAlert className="w-4.5 h-4.5" /> Admin Panel
            </Link>
          )}
        </nav>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3.5 px-4 py-3 rounded-xl text-sm text-roseAccent hover:bg-roseAccent/5 border border-transparent hover:border-roseAccent/15 font-semibold transition-all mt-auto"
        >
          <LogOut className="w-4.5 h-4.5" /> Log Out
        </button>
      </aside>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="md:hidden fixed inset-y-0 left-0 w-80 bg-[#0C101B] border-r border-white/5 p-6 flex flex-col space-y-6 z-50"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigoAccent flex items-center justify-center">
                  <Globe className="w-4 h-4 text-white" />
                </div>
                <span className="font-display font-bold text-lg text-white">BhashaBridge</span>
              </Link>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-white/5 text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-grow space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.name} 
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all font-medium ${
                      isActive 
                        ? "bg-indigoAccent text-white" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" /> {item.name}
                  </Link>
                );
              })}
              
              {isAdmin && (
                <Link 
                  href="/dashboard/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all font-semibold ${
                    pathname === "/dashboard/admin"
                      ? "bg-roseAccent text-white"
                      : "text-roseAccent/85"
                  }`}
                >
                  <ShieldAlert className="w-4.5 h-4.5" /> Admin Panel
                </Link>
              )}
            </nav>

            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl text-sm text-roseAccent hover:bg-roseAccent/5 border border-roseAccent/15 font-semibold transition-all mt-auto"
            >
              <LogOut className="w-4.5 h-4.5" /> Log Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow p-6 md:p-10 z-10 overflow-y-auto max-w-7xl mx-auto w-full md:h-screen md:pb-12">
        {children}
      </main>

    </div>
  );
}

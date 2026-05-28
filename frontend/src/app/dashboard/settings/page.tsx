"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  CreditCard, 
  ShieldCheck, 
  User, 
  Key, 
  Sparkles, 
  DollarSign, 
  AlertCircle,
  HelpCircle,
  X
} from "lucide-react";

export default function SettingsPage() {
  const [user, setUser] = useState({
    username: "",
    email: "",
    role: "",
    subscriptionType: "FREE",
    apiCallsLimit: 20
  });

  const [activeTab, setActiveTab] = useState<"profile" | "billing">("billing");
  
  // Custom Payment modal simulation states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const username = localStorage.getItem("username") || "Rohit";
    const email = localStorage.getItem("email") || "rohit@bhashabridge.ai";
    const role = localStorage.getItem("role") || "ROLE_USER";
    const subscriptionType = localStorage.getItem("subscriptionType") || "FREE";
    const apiCallsLimit = Number(localStorage.getItem("apiCallsLimit") || "20");

    setUser({
      username,
      email,
      role,
      subscriptionType,
      apiCallsLimit
    });
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const handleOpenCheckout = (plan: string) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
    setPaymentSuccess(false);
    setPaymentLoading(false);
  };

  const handleConfirmMockCheckout = async () => {
    setPaymentLoading(true);
    const token = localStorage.getItem("token");

    try {
      // 1. Create order
      const ordRes = await fetch("http://localhost:8080/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ plan: selectedPlan })
      });

      let orderId = "order_mock_12345";
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        orderId = ordData.orderId;
      }

      // 2. Verify payment & upgrade user
      const verRes = await fetch("http://localhost:8080/api/payments/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId,
          plan: selectedPlan,
          paymentId: "pay_mock_" + Math.random().toString(36).substr(2, 9)
        })
      });

      if (verRes.ok) {
        const verData = await verRes.json();
        
        // Update Local Storage
        localStorage.setItem("subscriptionType", verData.subscriptionType);
        localStorage.setItem("apiCallsLimit", String(verData.apiCallsLimit));
        localStorage.setItem("apiCallsUsed", "0"); // Reset count

        setUser((prev) => ({
          ...prev,
          subscriptionType: verData.subscriptionType,
          apiCallsLimit: verData.apiCallsLimit
        }));

        setPaymentSuccess(true);
        triggerConfetti();
      }
    } catch (e) {
      // Offline fallback upgrade
      setTimeout(() => {
        const upgradedLimit = selectedPlan === "PRO" ? 1000 : 100000;
        localStorage.setItem("subscriptionType", selectedPlan);
        localStorage.setItem("apiCallsLimit", String(upgradedLimit));
        localStorage.setItem("apiCallsUsed", "0");

        setUser((prev) => ({
          ...prev,
          subscriptionType: selectedPlan,
          apiCallsLimit: upgradedLimit
        }));

        setPaymentSuccess(true);
        triggerConfetti();
      }, 1000);
    } finally {
      setPaymentLoading(false);
    }
  };

  const getPlanPrice = (plan: string) => {
    if (plan === "BUSINESS") return "₹1,999/month";
    if (plan === "PRO") return "₹499/month";
    return "₹0/forever";
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="space-y-1">
        <h2 className="font-display font-bold text-2xl md:text-3xl text-white">Billing & Settings</h2>
        <p className="text-slate-400 text-xs font-light">Manage subscription payments, edit user details, and check limits.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/5 pb-1">
        <button 
          onClick={() => setActiveTab("billing")}
          className={`px-5 py-3 border-b-2 text-sm font-semibold transition-all ${
            activeTab === "billing" 
              ? "border-indigoAccent text-white" 
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          SaaS Billing & Subscriptions
        </button>
        <button 
          onClick={() => setActiveTab("profile")}
          className={`px-5 py-3 border-b-2 text-sm font-semibold transition-all ${
            activeTab === "profile" 
              ? "border-indigoAccent text-white" 
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          Profile Settings
        </button>
      </div>

      {activeTab === "billing" ? (
        <div className="space-y-8">
          
          {/* Active Plan stats */}
          <div className="glass-panel rounded-3xl p-6 border-indigoAccent/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl rounded-full" />
            
            <div className="space-y-1.5 z-10">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Current Plan Status</span>
              <div className="flex items-center gap-3">
                <h3 className="font-display font-bold text-2xl text-white">
                  Bhasha {user.subscriptionType} Plan
                </h3>
                <span className="px-2.5 py-0.5 rounded bg-mintAccent/15 border border-mintAccent/20 text-[10px] font-bold text-mintAccent uppercase tracking-wider">
                  Active
                </span>
              </div>
              <p className="text-slate-400 text-xs font-light leading-relaxed">
                Quota limit reset occurs every 24 hours. Your sandbox limits permit <b className="text-white">{user.apiCallsLimit}</b> daily translations.
              </p>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-auto z-10">
              <span className="font-display font-bold text-lg text-slate-300">
                {user.subscriptionType === "FREE" ? "₹0" : user.subscriptionType === "PRO" ? "₹499" : "₹1,999"}
              </span>
              <span className="text-slate-500 text-xs">/month</span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Upgrade Options</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Pro upgrade Card */}
              <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-6 hover:border-indigoAccent/30 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-indigo-300">Bhasha PRO</span>
                    <span className="text-sm font-bold text-white">₹499/mo</span>
                  </div>
                  <p className="text-slate-400 text-xs font-light leading-relaxed">
                    Unlocks daily translation quota limits up to 1,000 queries, real-time Walkie-Talkie Websocket dialogs, hybrid OCR image scanning, and PDF document parser.
                  </p>
                </div>
                <button 
                  onClick={() => handleOpenCheckout("PRO")}
                  disabled={user.subscriptionType === "PRO" || user.subscriptionType === "BUSINESS"}
                  className="w-full py-3 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-colors font-semibold text-xs text-white disabled:opacity-40"
                >
                  {user.subscriptionType === "PRO" ? "Current Tier" : user.subscriptionType === "BUSINESS" ? "PRO Unlocked via Enterprise" : "Buy Pro License"}
                </button>
              </div>

              {/* Biz upgrade Card */}
              <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-6 hover:border-mintAccent/30 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-mintAccent">Corporate Enterprise</span>
                    <span className="text-sm font-bold text-white">₹1,999/mo</span>
                  </div>
                  <p className="text-slate-400 text-xs font-light leading-relaxed">
                    Heavy workflow enterprise plan unlocking 100,000 translations/day, dedicated sandbox endpoints, administrator telemetry analytics graphs, and customizable API token key creators.
                  </p>
                </div>
                <button 
                  onClick={() => handleOpenCheckout("BUSINESS")}
                  disabled={user.subscriptionType === "BUSINESS"}
                  className="w-full py-3 rounded-xl bg-mintAccent hover:bg-mintAccent/90 transition-colors font-semibold text-xs text-white disabled:opacity-40"
                >
                  {user.subscriptionType === "BUSINESS" ? "Current Tier" : "Buy Business License"}
                </button>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* Profile tab */
        <div className="glass-panel rounded-3xl p-6 space-y-6 max-w-2xl">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Identity Profiles</span>
          
          <form className="space-y-4 font-display">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-500 font-semibold uppercase">Username</label>
                <input 
                  type="text" 
                  value={user.username} 
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/45 border border-white/5 text-slate-400 text-xs outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-500 font-semibold uppercase">Email ID</label>
                <input 
                  type="email" 
                  value={user.email} 
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/45 border border-white/5 text-slate-400 text-xs outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-2">
              <label className="text-[10px] text-slate-500 font-semibold uppercase">Current Account Permissions</label>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-slate-300 text-xs flex items-center gap-2.5 leading-relaxed font-light">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Your login context carries standard <b className="text-white">USER AUTHORIZED</b> capabilities with regional endpoint access tokens.</span>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Dynamic Payment Sandbox Checkout Overlay */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md glass-panel rounded-3xl p-6 relative overflow-hidden"
            >
              {/* Close */}
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>

              {!paymentSuccess ? (
                <div className="space-y-6">
                  
                  {/* Branding and Price */}
                  <div className="space-y-2 text-center pt-2">
                    <div className="w-10 h-10 rounded-xl bg-indigoAccent flex items-center justify-center text-white mx-auto shadow-md shadow-indigo-600/20">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-xl text-white">Razorpay Checkout Sandbox</h3>
                    <p className="text-xs text-slate-400">Upgrading to Bhasha <b className="text-indigo-400">{selectedPlan}</b> plan</p>
                    <div className="inline-block mt-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-white">
                      {getPlanPrice(selectedPlan)}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-slate-400 leading-relaxed font-light space-y-2">
                    <div className="flex items-center gap-2 text-indigo-300 font-bold uppercase tracking-wider text-[10px]">
                      <Sparkles className="w-3.5 h-3.5" /> Razorpay Test Mode active
                    </div>
                    <p>Testing subscriptions does not require actual credit card details. Click the button below to authorize immediate webhook confirmation and tier upgrade.</p>
                  </div>

                  {/* Buy Button */}
                  <button 
                    onClick={handleConfirmMockCheckout}
                    disabled={paymentLoading}
                    className="w-full py-4 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-all text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25"
                  >
                    {paymentLoading ? "Upgrading Plan..." : "Authorize Instant Sandbox Upgrade"}
                  </button>

                </div>
              ) : (
                /* Success message screen */
                <div className="space-y-6 text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-mintAccent/15 border border-mintAccent/25 text-mintAccent flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-extrabold text-2xl text-white">Payment Confirmed!</h3>
                    <p className="text-xs text-slate-400">Subscription Upgraded successfully</p>
                  </div>

                  <p className="text-xs text-slate-400 font-light leading-relaxed max-w-xs mx-auto">
                    Congratulations! Your account now carries full <b className="text-mintAccent">{selectedPlan}</b> capabilities. Limit has been updated to <b className="text-white">{user.apiCallsLimit}</b> translations/day.
                  </p>

                  <button 
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full py-3.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors font-semibold text-sm"
                  >
                    Close & Resume Work
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

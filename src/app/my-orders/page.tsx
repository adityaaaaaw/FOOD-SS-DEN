"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, ClipboardList, Clock, MapPin, Phone, 
  ShoppingBag, Star, UtensilsCrossed, Bike, CheckCircle, 
  ArrowLeft, Search, User, Compass, HelpCircle, PhoneCall
} from "lucide-react";
import { useOrderStore } from "@/lib/store";
import { Order } from "@/lib/data";

// ── Types ─────────────────────────────────────────────────────────────────────
type OrderStatus = Order["status"];

// ── Live elapsed timer ────────────────────────────────────────────────────────
function useElapsed(isoTime: string) {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const update = () => {
      const placedDate = new Date(isoTime);
      const diffMs = Date.now() - placedDate.getTime();
      const mins = Math.floor(diffMs / 60000);
      const hrs = Math.floor(mins / 60);

      if (mins < 1) {
        setElapsed("Just now");
      } else if (mins === 1) {
        setElapsed("1 min ago");
      } else if (mins < 60) {
        setElapsed(`${mins} mins ago`);
      } else if (hrs === 1) {
        setElapsed("1 hour ago");
      } else {
        setElapsed(`${hrs} hours ago`);
      }
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [isoTime]);
  return elapsed;
}

// ── Status Flow Settings ──────────────────────────────────────────────────────
const STATUS_LABELS: Record<OrderStatus, { label: string; desc: string; color: string; bg: string; dot: string }> = {
  pending:          { label: "Placed",           desc: "Waiting for restaurant approval",  color: "text-yellow-400",   bg: "bg-yellow-500/10 border-yellow-500/30",  dot: "bg-yellow-400" },
  accepted:         { label: "Accepted",         desc: "Order accepted by Chef",           color: "text-blue-400",     bg: "bg-blue-500/10 border-blue-500/30",      dot: "bg-blue-400" },
  preparing:        { label: "Preparing",        desc: "Chef is preparing your delicacies", color: "text-orange-400",   bg: "bg-orange-500/10 border-orange-500/30",  dot: "bg-orange-400" },
  ready:            { label: "Ready",            desc: "Order is hot and ready!",          color: "text-emerald-400",  bg: "bg-emerald-500/10 border-emerald-500/30",dot: "bg-emerald-400" },
  out_for_delivery: { label: "Out for Delivery", desc: "Rider is bringing your order",     color: "text-purple-400",   bg: "bg-purple-500/10 border-purple-500/30",  dot: "bg-purple-400" },
  completed:        { label: "Delivered",        desc: "Order fulfilled! Enjoy your meal",  color: "text-gray-400",     bg: "bg-gray-500/10 border-gray-500/30",      dot: "bg-gray-500" },
};

// ── Live Order Tracker (Progress Line) ─────────────────────────────────────────
function OrderTracker({ order }: { order: Order }) {
  const steps: OrderStatus[] = order.orderType === "delivery"
    ? ["pending", "accepted", "preparing", "ready", "out_for_delivery", "completed"]
    : ["pending", "accepted", "preparing", "ready", "completed"];

  const currentIdx = steps.indexOf(order.status);
  const percent = Math.min(100, Math.max(0, (currentIdx / (steps.length - 1)) * 100));

  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 md:p-6 space-y-6">
      {/* Current Status Message */}
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Live Tracking Status</span>
          <h4 className="text-lg font-black text-white mt-0.5 flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${STATUS_LABELS[order.status].dot} animate-pulse`} />
            {STATUS_LABELS[order.status].desc}
          </h4>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 px-3.5 py-1.5 rounded-xl text-right">
          <span className="text-[10px] text-gray-500 font-semibold block uppercase">Est. Prep Time</span>
          <span className="text-yellow-400 font-black text-sm">{order.estimatedPrepTime}</span>
        </div>
      </div>

      {/* Progress Bar Line */}
      <div className="relative pt-4 pb-2">
        <div className="h-1.5 bg-white/5 rounded-full w-full absolute top-1/2 -translate-y-1/2 overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>

        {/* Milestones */}
        <div className="relative flex justify-between w-full">
          {steps.map((s, idx) => {
            const isCompleted = idx <= currentIdx;
            const isActive = idx === currentIdx;
            const cfg = STATUS_LABELS[s];

            return (
              <div key={s} className="flex flex-col items-center gap-1.5 z-10">
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all border ${
                    isActive 
                      ? "bg-yellow-500 border-yellow-400 text-[#030712] scale-110 shadow-[0_0_15px_rgba(234,179,8,0.5)]"
                      : isCompleted 
                        ? "bg-yellow-600/20 border-yellow-500/40 text-yellow-400"
                        : "bg-[#0d1117] border-white/10 text-gray-600"
                  }`}
                >
                  <CheckCircle className={`w-3.5 h-3.5 ${isCompleted && !isActive ? "opacity-100" : "opacity-0"}`} />
                </div>
                <span className={`text-[10px] md:text-xs font-bold transition-colors whitespace-nowrap hidden sm:inline ${
                  isActive ? "text-yellow-400" : isCompleted ? "text-gray-300" : "text-gray-600"
                }`}>
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Customer Order Card ────────────────────────────────────────────────────────
function CustomerOrderCard({ order }: { order: Order }) {
  const elapsed = useElapsed(order.placedAt);
  const cfg = STATUS_LABELS[order.status];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 md:p-6 space-y-6 hover:border-white/10 transition-all shadow-xl flex flex-col"
    >
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-3 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xl font-black text-white">{order.orderNumber}</h3>
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${order.status !== "completed" ? "animate-pulse" : ""}`} />
              {cfg.label}
            </span>
          </div>
          <p className="text-gray-500 text-xs mt-1.5 flex items-center gap-3">
            <span>Placed {elapsed}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              {order.orderType === "dine-in" 
                ? <><UtensilsCrossed className="w-3 h-3 text-yellow-400" /> Dine-In</>
                : <><Bike className="w-3 h-3 text-blue-400" /> Delivery</>}
            </span>
          </p>
        </div>
        <div className="text-right">
          <div className="text-yellow-400 font-black text-lg">₹{order.totalAmount.toLocaleString()}</div>
          <div className="text-gray-500 text-xs">{order.totalItems} {order.totalItems === 1 ? "item" : "items"}</div>
        </div>
      </div>

      {/* Progress Track */}
      {order.status !== "completed" && <OrderTracker order={order} />}

      {/* Delivery / Table location */}
      <div className="flex items-start gap-2 text-sm text-gray-300 bg-white/[0.01] border border-white/5 rounded-xl p-3.5">
        {order.orderType === "dine-in" ? (
          <>
            <UtensilsCrossed className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-xs text-gray-500 uppercase">Dining Table</span>
              <span className="text-white font-bold text-sm">Table Number {order.tableNumber}</span>
            </div>
          </>
        ) : (
          <>
            <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="font-semibold block text-xs text-gray-500 uppercase">Delivery Destination</span>
              <span className="text-white text-sm leading-snug break-words">{order.deliveryAddress}</span>
            </div>
          </>
        )}
      </div>

      {/* Items Grid */}
      <div className="space-y-3">
        <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Ordered Items</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
              <div className="w-11 h-11 relative rounded-lg overflow-hidden shrink-0 border border-white/10">
                <Image src={item.image} alt={item.name} fill className="object-cover" sizes="44px" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white truncate">{item.name}</h4>
                <div className="text-gray-500 text-xs mt-0.5">× {item.quantity} · ₹{item.price.toLocaleString()} each</div>
              </div>
              <div className="text-yellow-400 font-bold text-sm">₹{(item.price * item.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Customer Orders Tracking Page ──────────────────────────────────────────────
export default function CustomerOrdersPage() {
  const { orders, initListener, isLoading } = useOrderStore();
  const [phone, setPhone] = useState("");
  const [customerPhone, setCustomerPhone] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState("");

  // Check for saved details on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPhone = localStorage.getItem("foodssden_customer_phone");
      if (savedPhone) {
        setCustomerPhone(savedPhone);
      }
    }
  }, []);

  // Set up store real-time database listener
  useEffect(() => {
    const unsubscribe = initListener();
    return () => unsubscribe();
  }, [initListener]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    const trimmed = phone.trim();

    if (!trimmed) {
      setLookupError("Please enter your phone number");
      return;
    }

    // Save locally
    if (typeof window !== "undefined") {
      localStorage.setItem("foodssden_customer_phone", trimmed);
    }
    setCustomerPhone(trimmed);
  };

  const handleReset = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("foodssden_customer_phone");
      localStorage.removeItem("foodssden_customer_name");
    }
    setCustomerPhone(null);
    setPhone("");
  };

  // Filter global real-time orders list by customer phone
  const customerOrders = orders.filter((order) => {
    if (!customerPhone) return false;
    const cleanOrderPhone = order.phone.replace(/[^0-9]/g, "");
    const cleanSearchPhone = customerPhone.replace(/[^0-9]/g, "");
    return cleanOrderPhone.includes(cleanSearchPhone) || cleanSearchPhone.includes(cleanOrderPhone);
  });

  return (
    <div className="min-h-screen bg-[#030712] text-gray-50 flex flex-col">
      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-[#030712]/95 backdrop-blur-xl border-b border-white/5 h-20 flex items-center px-6">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-sm text-gray-400 hover:text-yellow-400 transition-colors bg-white/5 px-3.5 py-2 rounded-full border border-white/10">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <h1 className="text-lg font-black tracking-tight flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-yellow-400" />
            Your Orders
          </h1>
          <Link href="/menu/1" className="text-sm font-bold text-yellow-400 hover:underline">
            Menu
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!customerPhone ? (
            /* 1. Lookup Phone Form */
            <motion.div 
              key="lookup"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -25 }}
              className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-[-30%] left-[-10%] w-[60%] h-[60%] bg-yellow-600/10 rounded-full blur-[140px] pointer-events-none" />
              <div className="relative z-10 text-center space-y-6">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                  <ClipboardList className="w-8 h-8 text-yellow-400" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-white tracking-tight">Track Your Orders Live</h2>
                  <p className="text-gray-500 text-sm max-w-sm mx-auto">
                    Enter the phone number used during checkout to view, track, and get live chef updates for all your orders.
                  </p>
                </div>

                {lookupError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3 max-w-xs mx-auto">
                    {lookupError}
                  </div>
                )}

                <form onSubmit={handleLookup} className="space-y-4 max-w-sm mx-auto">
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="e.g. +91 XXXXX XXXXX"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-yellow-500/50 focus:bg-white/[0.07] transition-all placeholder:text-gray-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-yellow-500 text-[#030712] font-black text-sm hover:bg-yellow-400 transition-all shadow-[0_0_20px_rgba(234,179,8,0.25)]"
                  >
                    Fetch My Orders
                  </button>
                </form>
              </div>
            </motion.div>
          ) : isLoading ? (
            /* 2. Loading State */
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 text-center flex flex-col items-center gap-4"
            >
              <div className="w-10 h-10 border-t-2 border-yellow-500 rounded-full animate-spin" />
              <p className="text-gray-500 text-sm">Syncing live orders...</p>
            </motion.div>
          ) : customerOrders.length === 0 ? (
            /* 3. Empty State */
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 space-y-6"
            >
              <div className="w-20 h-20 mx-auto rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-gray-700">
                <ShoppingBag className="w-10 h-10 opacity-30" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">No orders placed yet</h3>
                <p className="text-gray-500 text-sm max-w-xs mx-auto">
                  We couldn't find any orders matching phone <span className="font-mono text-gray-300 font-semibold">{customerPhone}</span>.
                </p>
              </div>
              <div className="flex flex-col gap-3 justify-center items-center">
                <Link
                  href="/menu/1"
                  className="px-8 py-3.5 rounded-xl bg-yellow-500 text-[#030712] font-black text-sm hover:bg-yellow-400 transition-all shadow-[0_0_20px_rgba(234,179,8,0.3)]"
                >
                  Explore Menu
                </Link>
                <button 
                  onClick={handleReset}
                  className="text-xs text-gray-500 hover:text-yellow-400 font-semibold hover:underline"
                >
                  Lookup another phone number
                </button>
              </div>
            </motion.div>
          ) : (
            /* 4. Active Orders List */
            <motion.div 
              key="orders-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex-wrap gap-3">
                <div className="text-sm">
                  Tracking <strong className="text-yellow-400 font-black">{customerOrders.length}</strong> active order{customerOrders.length !== 1 ? "s" : ""} for <strong className="text-white">{customerPhone}</strong>
                </div>
                <button 
                  onClick={handleReset}
                  className="text-xs text-yellow-400/80 hover:text-yellow-400 font-bold border border-yellow-500/20 hover:border-yellow-500/40 bg-yellow-500/5 px-3 py-1.5 rounded-lg transition-all"
                >
                  Switch Number
                </button>
              </div>

              <div className="space-y-6">
                {customerOrders.map((order) => (
                  <CustomerOrderCard key={order.id} order={order} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer support callout */}
      <footer className="py-8 border-t border-white/5 bg-black/20 text-center text-gray-600 text-xs space-y-2">
        <p>FOOD'SS DEN Live Order Tracking Portal</p>
        <div className="flex items-center justify-center gap-2 text-yellow-500/80 hover:text-yellow-400 text-xs font-semibold">
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Call Table Service: +91 63012 77084</span>
        </div>
      </footer>
    </div>
  );
}

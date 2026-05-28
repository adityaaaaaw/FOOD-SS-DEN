"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, ShoppingBag, TrendingUp, Clock, CheckCircle2,
  ChefHat, LogOut, Bell, DollarSign, Users, BarChart3,
  UtensilsCrossed, Bike, User, Phone, MapPin, Package,
  Menu as MenuIcon, X, RefreshCw, IndianRupee, Star,
  ArrowUpRight, CheckCheck, AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import AdminGuard from "@/components/AdminGuard";
import { useOrderStore } from "@/lib/store";
import { Order } from "@/lib/data";
import Image from "next/image";
import SkeletonCard from "@/components/SkeletonCard";

// ── Types ─────────────────────────────────────────────────────────────────────
type OrderStatus = Order["status"];
type AdminView = "dashboard" | "orders" | "analytics";

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; dot: string }> = {
  pending:   { label: "Pending",   color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30",  dot: "bg-yellow-400" },
  accepted:  { label: "Accepted",  color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/30",      dot: "bg-blue-400" },
  preparing: { label: "Preparing", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30",  dot: "bg-orange-400" },
  ready:     { label: "Ready",     color: "text-green-400",  bg: "bg-green-500/10 border-green-500/30",    dot: "bg-green-400" },
  out_for_delivery: { label: "Out for Delivery", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/30", dot: "bg-purple-400" },
  completed: { label: "Completed", color: "text-gray-500",   bg: "bg-gray-500/10 border-gray-500/30",      dot: "bg-gray-500" },
};

function getNextAction(order: Order) {
  const status = order.status;
  if (status === "pending") {
    return {
      next: "accepted" as OrderStatus,
      label: "Accept Order",
      btnClass: "bg-yellow-500/10 border border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/20"
    };
  }
  if (status === "accepted") {
    return {
      next: "preparing" as OrderStatus,
      label: "Mark Preparing",
      btnClass: "bg-blue-500/10 border border-blue-500/40 text-blue-400 hover:bg-blue-500/20"
    };
  }
  if (status === "preparing") {
    return {
      next: "ready" as OrderStatus,
      label: "Mark Ready",
      btnClass: "bg-orange-500/10 border border-orange-500/40 text-orange-400 hover:bg-orange-500/20"
    };
  }
  if (status === "ready") {
    if (order.orderType === "delivery") {
      return {
        next: "out_for_delivery" as OrderStatus,
        label: "Out for Delivery",
        btnClass: "bg-purple-500/10 border border-purple-500/40 text-purple-400 hover:bg-purple-500/20"
      };
    } else {
      return {
        next: "completed" as OrderStatus,
        label: "Mark Completed",
        btnClass: "bg-green-500/10 border border-green-500/40 text-green-400 hover:bg-green-500/20"
      };
    }
  }
  if (status === "out_for_delivery") {
    return {
      next: "completed" as OrderStatus,
      label: "Mark Completed",
      btnClass: "bg-green-500/10 border border-green-500/40 text-green-400 hover:bg-green-500/20"
    };
  }
  return null;
}

// ── Live elapsed timer ────────────────────────────────────────────────────────
function useElapsed(isoTime: string) {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const update = () => {
      const placedDate = new Date(isoTime);
      const diffMs = Date.now() - placedDate.getTime();
      const mins = Math.floor(diffMs / 60000);
      const hrs = Math.floor(mins / 60);
      const days = Math.floor(hrs / 24);

      if (mins < 1) {
        setElapsed("Just now");
      } else if (mins === 1) {
        setElapsed("1 min ago");
      } else if (mins < 60) {
        setElapsed(`${mins} mins ago`);
      } else if (hrs === 1) {
        setElapsed("1 hour ago");
      } else if (hrs < 24) {
        setElapsed(`${hrs} hours ago`);
      } else if (days === 1) {
        setElapsed("1 day ago");
      } else {
        setElapsed(`${days} days ago`);
      }
    };
    update();
    const id = setInterval(update, 10000); // Update every 10s
    return () => clearInterval(id);
  }, [isoTime]);
  return elapsed;
}

// ── Order Card ────────────────────────────────────────────────────────────────
function OrderCard({ order }: { order: Order }) {
  const { updateStatus } = useOrderStore();
  const cfg = STATUS_CONFIG[order.status];
  const nextAction = getNextAction(order);
  const elapsed = useElapsed(order.placedAt);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-yellow-500/10 transition-all duration-300 flex flex-col"
    >
      {/* ── Header ── */}
      <div className="px-5 pt-5 pb-4 border-b border-white/5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0">
            {order.orderType === "dine-in"
              ? <UtensilsCrossed className="w-5 h-5 text-yellow-400" />
              : <Bike className="w-5 h-5 text-yellow-400" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-black text-base text-white">{order.orderNumber}</span>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${order.status !== "completed" ? "animate-pulse" : ""}`} />
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-3 text-gray-500 text-xs mt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-orange-400" />
                <span className="text-orange-300 font-medium">{elapsed}</span>
              </span>
              {order.orderType === "dine-in"
                ? <span className="flex items-center gap-1"><UtensilsCrossed className="w-3 h-3" />Table {order.tableNumber}</span>
                : <span className="flex items-center gap-1 text-blue-400"><Bike className="w-3 h-3" />Delivery</span>}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-yellow-400 font-black text-lg">₹{order.totalAmount.toLocaleString()}</div>
          <div className="text-gray-500 text-xs">{order.totalItems} {order.totalItems === 1 ? "item" : "items"}</div>
        </div>
      </div>

      {/* ── Customer Info ── */}
      <div className="px-5 py-3 border-b border-white/5 space-y-1.5">
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <User className="w-3.5 h-3.5 text-gray-500 shrink-0" />
          <span className="font-medium">{order.customerName}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" />
          <span>{order.phone}</span>
        </div>
        {order.deliveryAddress && (
          <div className="flex flex-col gap-2 mt-1">
            <div className="flex items-start gap-2 text-sm text-gray-300">
              <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <span className="text-xs leading-snug">{order.deliveryAddress}</span>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.deliveryAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-semibold self-start ml-5 transition-colors bg-blue-500/5 px-2.5 py-1 rounded-md border border-blue-500/10 hover:bg-blue-500/10 active:scale-95"
            >
              <MapPin className="w-3 h-3" />
              Open in Google Maps
            </a>
          </div>
        )}
      </div>

      {/* ── Items ── */}
      <div className="px-5 py-4 border-b border-white/5 space-y-2.5">
        <p className="text-gray-600 text-[10px] font-bold uppercase tracking-widest">Order Items</p>
        {order.items.map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-10 h-10 relative rounded-lg overflow-hidden shrink-0 border border-white/10">
              <Image src={item.image} alt={item.name} fill className="object-cover" sizes="40px" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center gap-2">
                <span className="text-sm font-semibold text-white truncate">{item.name}</span>
                <span className="text-yellow-400 text-sm font-bold shrink-0">₹{(item.price * item.quantity).toLocaleString()}</span>
              </div>
              <div className="text-gray-600 text-xs">× {item.quantity} @ ₹{item.price.toLocaleString()} each</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Bill Summary ── */}
      <div className="px-5 py-3 border-b border-white/5 flex flex-wrap gap-x-6 gap-y-1.5">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Package className="w-3.5 h-3.5 text-gray-600" />
          <span>Items: <strong className="text-white">{order.totalItems}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock className="w-3.5 h-3.5 text-yellow-500" />
          <span>Prep: <strong className="text-yellow-400">{order.estimatedPrepTime}</strong></span>
        </div>
        <div className="ml-auto text-sm font-black text-white">
          Total: <span className="text-yellow-400">₹{order.totalAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* ── Action Button ── */}
      <div className="px-5 py-4">
        {nextAction ? (
          <button
            onClick={() => updateStatus(order.id, nextAction.next!)}
            className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${nextAction.btnClass}`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {nextAction.label}
          </button>
        ) : (
          <div className="flex items-center gap-2 text-green-500 text-sm font-semibold">
            <CheckCheck className="w-4 h-4" />
            Order fulfilled — completed
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Analytics View ────────────────────────────────────────────────────────────
function AnalyticsView({ orders }: { orders: Order[] }) {
  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const completedOrders = orders.filter((o) => o.status === "completed");
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;
  const dineIn = orders.filter((o) => o.orderType === "dine-in").length;
  const delivery = orders.filter((o) => o.orderType === "delivery").length;

  const statusCounts = (["pending", "accepted", "preparing", "ready", "out_for_delivery", "completed"] as OrderStatus[]).map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
    ...STATUS_CONFIG[s],
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black mb-1">Analytics Overview</h2>
        <p className="text-gray-500 text-sm">Real-time business metrics</p>
      </div>

      {/* Big KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, color: "text-yellow-400", sub: "All time" },
          { label: "Total Orders", value: orders.length, icon: ShoppingBag, color: "text-blue-400", sub: `${completedOrders.length} completed` },
          { label: "Avg Order Value", value: `₹${Math.round(avgOrderValue).toLocaleString()}`, icon: BarChart3, color: "text-green-400", sub: "Per order" },
          { label: "Customers Served", value: completedOrders.length, icon: Users, color: "text-purple-400", sub: "Completed orders" },
        ].map((card) => (
          <div key={card.label} className="bg-white/[0.04] border border-white/10 rounded-2xl p-5">
            <div className={`${card.color} mb-3`}><card.icon className="w-5 h-5" /></div>
            <div className="text-2xl font-black mb-0.5">{card.value}</div>
            <div className="text-gray-600 text-xs">{card.label}</div>
            <div className="text-gray-600 text-[10px] mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Order Type Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <h3 className="font-bold mb-4 text-gray-200">Order Type Split</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <UtensilsCrossed className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-300 flex-1">Dine-In</span>
              <span className="font-black text-white">{dineIn}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-500 rounded-full transition-all" style={{ width: orders.length ? `${(dineIn / orders.length) * 100}%` : "0%" }} />
            </div>
            <div className="flex items-center gap-3">
              <Bike className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-gray-300 flex-1">Delivery</span>
              <span className="font-black text-white">{delivery}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: orders.length ? `${(delivery / orders.length) * 100}%` : "0%" }} />
            </div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <h3 className="font-bold mb-4 text-gray-200">Status Breakdown</h3>
          <div className="space-y-2.5">
            {statusCounts.map((s) => (
              <div key={s.status} className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                <span className={`text-xs font-semibold capitalize flex-1 ${s.color}`}>{s.status}</span>
                <span className="font-black text-white text-sm">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Completed Orders */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5">
          <h3 className="font-bold text-gray-200">Order History</h3>
        </div>
        <div className="divide-y divide-white/5">
          {orders.length === 0 && (
            <div className="text-center py-10 text-gray-600 text-sm">No active orders</div>
          )}
          {orders.map((order) => (
            <div key={order.id} className="px-5 py-3 flex items-center gap-4 hover:bg-white/[0.02] transition-colors">
              <div className={`w-2 h-2 rounded-full shrink-0 ${STATUS_CONFIG[order.status].dot}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{order.orderNumber}</span>
                  <span className="text-gray-600 text-xs">{order.customerName}</span>
                </div>
                <div className="text-gray-600 text-xs">{order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-yellow-400 font-bold text-sm">₹{order.totalAmount.toLocaleString()}</div>
                <div className={`text-[10px] font-semibold capitalize ${STATUS_CONFIG[order.status].color}`}>{order.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Orders View ───────────────────────────────────────────────────────────────
function OrdersView({ 
  orders, 
  updateStatus, 
  isLoading 
}: { 
  orders: Order[]; 
  updateStatus: (id: string, s: OrderStatus) => void;
  isLoading: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"all" | OrderStatus>("all");
  const filtered = activeTab === "all" ? orders : orders.filter((o) => o.status === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-black mb-0.5">Order Management</h2>
          <p className="text-gray-500 text-sm">{orders.length} total · {orders.filter(o => o.status !== "completed").length} active</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "pending", "accepted", "preparing", "ready", "out_for_delivery", "completed"] as const).map((tab) => {
            const count = tab === "all" ? orders.length : orders.filter((o) => o.status === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize flex items-center gap-1.5 transition-all active:scale-95 ${
                  activeTab === tab ? "bg-yellow-500 text-[#030712]" : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {tab === "all" ? "All" : tab}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${activeTab === tab ? "bg-[#030712]/20" : "bg-white/10"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((order) => <OrderCard key={order.id} order={order} />)}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="col-span-2 text-center py-20 text-gray-600 flex flex-col items-center gap-3">
              <ShoppingBag className="w-12 h-12 opacity-20" />
              <p>No active orders</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Dashboard Home View ───────────────────────────────────────────────────────
function DashboardHome({ orders, onViewOrders, onViewAnalytics, isLoading }: {
  orders: Order[];
  onViewOrders: () => void;
  onViewAnalytics: () => void;
  isLoading: boolean;
}) {
  const pending = orders.filter((o) => o.status === "pending");
  const active = orders.filter((o) => !["completed"].includes(o.status));
  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);

  const ANALYTICS = [
    { icon: IndianRupee, label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: "text-yellow-400", onClick: onViewAnalytics },
    { icon: ShoppingBag, label: "Active Orders", value: active.length.toString(), color: "text-blue-400", onClick: onViewOrders },
    { icon: Users,       label: "Total Orders",  value: orders.length.toString(),  color: "text-green-400", onClick: onViewOrders },
    { icon: AlertCircle, label: "Need Attention", value: pending.length.toString(),  color: "text-orange-400", onClick: onViewOrders },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-black mb-1">Live Dashboard</h2>
        <p className="text-gray-500 text-sm">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ANALYTICS.map((card, i) => (
          <motion.button
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={card.onClick}
            className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 hover:border-white/20 hover:bg-white/[0.06] transition-all text-left active:scale-95 group"
          >
            <div className="flex justify-between items-start mb-3">
              <div className={card.color}><card.icon className="w-5 h-5" /></div>
              <ArrowUpRight className="w-4 h-4 text-gray-700 group-hover:text-gray-400 transition-colors" />
            </div>
            <div className="text-2xl font-black mb-1">{isLoading ? "..." : card.value}</div>
            <div className="text-gray-600 text-xs">{card.label}</div>
          </motion.button>
        ))}
      </div>

      {/* Pending Orders — need action */}
      {isLoading ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
              Loading Pending Orders...
            </h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      ) : pending.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
              Pending Orders
            </h3>
            <button onClick={onViewOrders} className="text-yellow-400 text-sm font-semibold hover:underline">
              View all →
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {pending.slice(0, 4).map((order) => <OrderCard key={order.id} order={order} />)}
          </div>
        </div>
      ) : null}

      {/* All active orders summary */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold text-gray-200">Recent Activity</h3>
          <button onClick={onViewOrders} className="text-yellow-400 text-xs font-semibold hover:underline">
            Manage all →
          </button>
        </div>
        <div className="divide-y divide-white/5">
          {isLoading ? (
            <div className="p-8 text-center text-gray-600 text-sm">Loading activity feed...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-gray-600 text-sm">No active orders</div>
          ) : (
            orders.slice(0, 6).map((order) => (
              <div key={order.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-white/[0.02] transition-colors">
                <div className={`w-2 h-2 rounded-full shrink-0 ${STATUS_CONFIG[order.status].dot} ${order.status !== "completed" ? "animate-pulse" : ""}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-sm">{order.orderNumber}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold capitalize ${STATUS_CONFIG[order.status].bg} ${STATUS_CONFIG[order.status].color}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="text-gray-500 text-xs truncate">
                    {order.customerName} · {order.orderType === "dine-in" ? `Table ${order.tableNumber}` : "Delivery"} · {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                  </div>
                </div>
                <div className="text-yellow-400 font-bold text-sm shrink-0">₹{order.totalAmount.toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Notification Panel ────────────────────────────────────────────────────────
function NotificationPanel({ orders, onClose }: { orders: Order[]; onClose: () => void }) {
  const pending = orders.filter((o) => o.status === "pending");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div ref={ref} className="absolute right-0 top-12 w-80 bg-[#111827] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <h4 className="font-bold text-sm">Notifications</h4>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-300"><X className="w-4 h-4" /></button>
      </div>
      {pending.length === 0 ? (
        <div className="px-4 py-8 text-center text-gray-600 text-sm">No pending orders</div>
      ) : (
        <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
          {pending.map((order) => (
            <div key={order.id} className="px-4 py-3 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                <span className="font-semibold text-sm">{order.orderNumber}</span>
                <span className="text-gray-500 text-xs">— {order.customerName}</span>
              </div>
              <p className="text-gray-400 text-xs">{order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</p>
              <p className="text-yellow-400 text-xs font-bold mt-1">₹{order.totalAmount.toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
function DashboardContent() {
  const { logout } = useAuth();
  const router = useRouter();
  const { orders, updateStatus, isLoading, error, isFirebase, initListener } = useOrderStore();

  const [view, setView] = useState<AdminView>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showError, setShowError] = useState(true);

  // Subscribe to real-time order updates (handles Firestore or LocalStorage seamlessly)
  useEffect(() => {
    const unsubscribe = initListener();
    return () => unsubscribe();
  }, [initListener]);

  const pending = orders.filter((o) => o.status === "pending").length;

  const handleLogout = () => { logout(); router.push("/admin/login"); };

  const NAV_ITEMS: { icon: React.ElementType; label: string; view: AdminView }[] = [
    { icon: LayoutDashboard, label: "Dashboard", view: "dashboard" },
    { icon: ShoppingBag,     label: "Orders",    view: "orders" },
    { icon: TrendingUp,      label: "Analytics", view: "analytics" },
  ];

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center">
            <ChefHat className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <div className="font-black text-sm leading-none">FOOD'SS DEN</div>
            <div className="text-gray-500 text-[10px] mt-0.5 text-gray-400">Admin Portal</div>
            <div className="mt-1.5">
              {isFirebase ? (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-green-500/15 border border-green-500/30 text-green-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Firestore Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-yellow-500/15 border border-yellow-500/30 text-yellow-400" title="Missing credentials in .env.local">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" /> Local Mode
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            onClick={() => { setView(item.view); setSidebarOpen(false); }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left active:scale-95 ${
              view === item.view
                ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
            {item.view === "orders" && pending > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                {pending}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-1">
        <button
          onClick={() => router.push("/menu/1")}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:bg-white/5 hover:text-gray-300 transition-all w-full text-left"
        >
          <Star className="w-4 h-4" />
          View Menu
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-all w-full active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#030712] text-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white/[0.025] border-r border-white/5 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-[#0d1117] border-r border-white/10 z-50 flex flex-col md:hidden"
            >
              <div className="flex justify-end p-4">
                <button onClick={() => setSidebarOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-auto min-w-0">
        {/* Topbar */}
        <div className="sticky top-0 z-30 bg-[#030712]/90 backdrop-blur-xl border-b border-white/5 px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-black leading-none capitalize truncate">{view}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh button */}
            <button
              onClick={() => setView((v) => v)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition active:scale-95"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4 text-gray-400" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition active:scale-95 relative"
              >
                <Bell className="w-4 h-4 text-gray-400" />
                {pending > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] font-black text-white flex items-center justify-center animate-pulse">
                    {pending}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                  >
                    <NotificationPanel orders={orders} onClose={() => setNotifOpen(false)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 text-xs font-black">
              A
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-5">
          {error && showError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center justify-between gap-3 text-sm"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span><strong>Database Connection Notice:</strong> {error}</span>
              </div>
              <button onClick={() => setShowError(false)} className="text-red-400 hover:text-red-300 font-bold text-xs shrink-0 px-2 py-1 rounded hover:bg-red-500/10">
                Dismiss
              </button>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {view === "dashboard" && (
              <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <DashboardHome
                  orders={orders}
                  onViewOrders={() => setView("orders")}
                  onViewAnalytics={() => setView("analytics")}
                  isLoading={isLoading}
                />
              </motion.div>
            )}
            {view === "orders" && (
              <motion.div key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <OrdersView orders={orders} updateStatus={updateStatus} isLoading={isLoading} />
              </motion.div>
            )}
            {view === "analytics" && (
              <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AnalyticsView orders={orders} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function AdminDashboardPage() {
  return <AdminGuard><DashboardContent /></AdminGuard>;
}

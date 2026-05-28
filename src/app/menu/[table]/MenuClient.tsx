"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, Plus, Minus, Search, MessageCircle, X,
  ChevronLeft, Star, Clock, Flame, User, Phone, MapPin,
  Bike, UtensilsCrossed, CheckCircle, ClipboardList,
} from "lucide-react";
import { MOCK_MENU, CATEGORIES } from "@/lib/data";
import { useCartStore } from "@/lib/store";
import { useOrderStore } from "@/lib/store";

// ── Checkout modal ─────────────────────────────────────────────────────────────
function CheckoutModal({
  tableNumber,
  onClose,
  onSuccess,
}: {
  tableNumber: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const cart = useCartStore();
  const { addOrder } = useOrderStore();
  const [step, setStep] = useState<"summary" | "details">("summary");
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceOrder = async () => {
    if (!cart.customerName.trim() || !cart.phone.trim()) return;
    if (cart.orderType === "delivery" && !cart.deliveryAddress.trim()) return;
    setSubmitting(true);
    try {
      const order = cart.buildOrder();
      await addOrder(order);
      
      // Store customer phone and name to retrieve orders dynamically
      localStorage.setItem("foodssden_customer_phone", cart.phone.trim());
      localStorage.setItem("foodssden_customer_name", cart.customerName.trim());
      
      cart.clearCart();
      onSuccess();
    } catch (error) {
      console.error("Order submission failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // Estimated prep time display — safe for empty carts
  const maxPrep = cart.items.length === 0 ? 0 : Math.max(
    ...cart.items.map((i) => {
      const nums = i.prepTime?.match(/\d+/g);
      return nums ? Math.max(...nums.map(Number)) : 0;
    })
  );
  const prepLabel =
    maxPrep <= 8 ? "5–10 mins" :
    maxPrep <= 15 ? "10–15 mins" :
    maxPrep <= 20 ? "15–20 mins" :
    maxPrep <= 25 ? "20–25 mins" : "25–35 mins";

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-md z-50"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 26, stiffness: 220 }}
        className="fixed bottom-0 left-0 w-full md:w-[480px] md:right-0 md:left-auto h-[92vh] md:h-screen bg-[#0d1117] border-t md:border-l border-white/10 z-50 rounded-t-3xl md:rounded-none flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black">
              {step === "summary" ? "Order Summary" : "Your Details"}
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">Table {tableNumber}</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === "summary" ? (
              <motion.div
                key="summary"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-5 space-y-4"
              >
                {/* Items list */}
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3 bg-white/[0.04] p-3 rounded-xl border border-white/5">
                    <div className="w-14 h-14 relative rounded-lg overflow-hidden shrink-0">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-semibold text-sm leading-snug truncate">{item.name}</h4>
                        <span className="text-yellow-400 font-bold text-sm shrink-0">₹{(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => cart.updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 transition flex items-center justify-center">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                        <button onClick={() => cart.updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 rounded-full bg-yellow-500 hover:bg-yellow-400 transition flex items-center justify-center text-[#030712]">
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="text-gray-600 text-xs ml-auto flex items-center gap-1">
                          <Clock className="w-3 h-3" />{item.prepTime}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Bill Summary */}
                <div className="bg-white/[0.03] rounded-2xl border border-white/10 p-4 space-y-3">
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Total Items</span>
                    <span className="font-semibold text-white">{cart.totalItems()} items</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">₹{cart.totalPrice().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-400 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-yellow-400" /> Est. Prep Time
                    </span>
                    <span className="font-semibold text-yellow-400">{prepLabel}</span>
                  </div>
                  <div className="flex justify-between font-black text-lg pt-2 border-t border-white/5">
                    <span>Grand Total</span>
                    <span className="text-yellow-400">₹{cart.totalPrice().toLocaleString()}</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="p-5 space-y-5"
              >
                {/* Order Type Toggle */}
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-3 block">Order Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(["dine-in", "delivery"] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => cart.setOrderMeta({ orderType: type })}
                        className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition-all font-semibold text-sm ${
                          cart.orderType === type
                            ? "bg-yellow-500/10 border-yellow-500/50 text-yellow-400"
                            : "bg-white/[0.03] border-white/10 text-gray-400 hover:bg-white/[0.06]"
                        }`}
                      >
                        {type === "dine-in" ? <UtensilsCrossed className="w-5 h-5" /> : <Bike className="w-5 h-5" />}
                        {type === "dine-in" ? "Dine-In" : "Delivery"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customer Name */}
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={cart.customerName}
                      onChange={(e) => cart.setOrderMeta({ customerName: e.target.value })}
                      placeholder="e.g. Arjun Mehta"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors placeholder:text-gray-600"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="tel"
                      value={cart.phone}
                      onChange={(e) => cart.setOrderMeta({ phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors placeholder:text-gray-600"
                    />
                  </div>
                </div>

                {/* Table Number (Dine-In) */}
                {cart.orderType === "dine-in" && (
                  <div>
                    <label className="text-sm font-semibold text-gray-300 mb-2 block">Table Number</label>
                    <input
                      type="text"
                      value={cart.tableNumber || tableNumber}
                      onChange={(e) => cart.setOrderMeta({ tableNumber: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors"
                    />
                  </div>
                )}

                {/* Delivery Address */}
                {cart.orderType === "delivery" && (
                  <div>
                    <label className="text-sm font-semibold text-gray-300 mb-2 block">Delivery Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                      <textarea
                        value={cart.deliveryAddress}
                        onChange={(e) => cart.setOrderMeta({ deliveryAddress: e.target.value })}
                        placeholder="Enter full delivery address..."
                        rows={3}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors resize-none placeholder:text-gray-600"
                      />
                    </div>
                    <p className="text-gray-600 text-xs mt-1.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Est. delivery: {prepLabel} + 15–20 mins
                    </p>
                  </div>
                )}

                {/* Mini Bill Recap */}
                <div className="bg-white/[0.03] rounded-xl border border-white/10 p-4 flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    {cart.totalItems()} items · {prepLabel}
                  </div>
                  <div className="text-yellow-400 font-black">₹{cart.totalPrice().toLocaleString()}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-white/10 bg-[#030712] space-y-3">
          {step === "summary" ? (
            <button
              disabled={cart.items.length === 0}
              onClick={() => {
                cart.setOrderMeta({ tableNumber });
                setStep("details");
              }}
              className="w-full py-4 rounded-xl bg-yellow-500 text-[#030712] font-black text-base hover:bg-yellow-400 transition-all shadow-[0_0_25px_rgba(234,179,8,0.3)] disabled:opacity-40"
            >
              Continue to Details →
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() => setStep("summary")}
                className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-gray-300 font-semibold hover:bg-white/10 transition"
              >
                ← Back
              </button>
              <button
                disabled={submitting || !cart.customerName.trim() || !cart.phone.trim() || (cart.orderType === "delivery" && !cart.deliveryAddress.trim())}
                onClick={handlePlaceOrder}
                className="flex-[2] py-4 rounded-xl bg-yellow-500 text-[#030712] font-black text-base hover:bg-yellow-400 transition-all shadow-[0_0_25px_rgba(234,179,8,0.3)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? "Placing..." : "Place Order"}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}

// ── Main Menu Page ─────────────────────────────────────────────────────────────
export default function MenuClient({ tableNumber }: { tableNumber: string }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const cart = useCartStore();

  const filteredMenu = MOCK_MENU.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSuccess = () => {
    setIsCartOpen(false);
    setOrderSuccess(true);
    setTimeout(() => {
      setOrderSuccess(false);
      window.location.href = "/my-orders";
    }, 1800);
  };

  return (
    <div className="min-h-screen pb-32 bg-[#030712]">
      {/* Hero */}
      <div className="relative h-72 w-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1920&auto=format&fit=crop"
          alt="Restaurant ambiance"
          fill
          className="object-cover opacity-40"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/40 to-transparent" />
        <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 text-sm text-gray-300 hover:text-yellow-400 transition-colors z-10 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
          <ChevronLeft className="w-4 h-4" /> Home
        </Link>
        <div className="absolute bottom-0 left-0 p-6 w-full">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="inline-flex items-center gap-2 bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 rounded-full px-3 py-1 text-xs font-semibold mb-3">
              Table {tableNumber}
            </div>
            <h1 className="text-4xl font-black tracking-tighter">
              FOOD'SS <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600">DEN</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1">Select your dishes below</p>
          </motion.div>
        </div>
      </div>

      {/* Sticky filter bar */}
      <div className="px-4 py-3 sticky top-0 z-20 bg-[#030712]/90 backdrop-blur-xl border-b border-white/5">
        <div className="flex gap-3 overflow-x-auto pb-1 items-center" style={{ scrollbarWidth: "none" }}>
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors w-36 md:w-48"
            />
          </div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? "bg-yellow-500 text-[#030712] shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                  : "bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {filteredMenu.map((item, i) => {
            const cartItem = cart.items.find((ci) => ci.id === item.id);
            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                exit={{ opacity: 0, scale: 0.92 }}
                key={item.id}
                className="group relative bg-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-yellow-500/25 transition-all duration-300 hover:shadow-[0_8px_40px_rgba(234,179,8,0.08)] hover:-translate-y-1 flex flex-col"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/10 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {item.popular && (
                      <span className="flex items-center gap-1 bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                        <Flame className="w-2.5 h-2.5" /> Popular
                      </span>
                    )}
                    <span className="bg-black/50 backdrop-blur-sm border border-white/10 text-gray-300 text-[10px] px-2 py-0.5 rounded-full">
                      {item.category}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="absolute bottom-3 left-3 text-yellow-400 font-black text-xl">
                    ₹{item.price.toLocaleString()}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-base mb-1 leading-snug">{item.name}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2 flex-1">{item.description}</p>

                  {/* Rating + Prep Time */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="text-yellow-400 text-xs font-bold">{item.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 text-xs bg-white/[0.05] px-2.5 py-1 rounded-full border border-white/[0.08]">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{item.prepTime}</span>
                    </div>
                  </div>

                  {/* Add / Qty controls */}
                  {cartItem ? (
                    <div className="flex items-center justify-between bg-white/5 rounded-full p-1 border border-white/10">
                      <button
                        onClick={() => cart.updateQuantity(item.id, cartItem.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-black w-8 text-center text-sm">{cartItem.quantity}</span>
                      <button
                        onClick={() => cart.updateQuantity(item.id, cartItem.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-yellow-500 text-[#030712] flex items-center justify-center hover:bg-yellow-400 transition shadow-[0_0_10px_rgba(234,179,8,0.3)]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => cart.addItem(item)}
                      className="w-full py-2.5 rounded-full bg-white/5 hover:bg-yellow-500/10 border border-white/10 hover:border-yellow-500/30 transition-all flex items-center justify-center gap-2 text-sm font-semibold text-gray-300 hover:text-yellow-400"
                    >
                      <Plus className="w-4 h-4" /> Add to Order
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {filteredMenu.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-600">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No dishes found</p>
          </div>
        )}
      </div>

      {/* Floating Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-40">
        <Link
          href="/my-orders"
          className="w-14 h-14 rounded-full bg-[#111827] border border-white/10 text-yellow-400 shadow-lg flex items-center justify-center hover:scale-110 transition-transform hover:shadow-[0_0_20px_rgba(234,179,8,0.2)] active:scale-95 group"
          title="Track Your Orders"
        >
          <ClipboardList className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        </Link>
        <a
          href={`https://wa.me/916301277084?text=Hi FOOD'SS DEN, I am at Table ${tableNumber}.`}
          target="_blank"
          rel="noreferrer"
          className="w-14 h-14 rounded-full bg-green-500 text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
        <AnimatePresence>
          {cart.totalItems() > 0 && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => setIsCartOpen(true)}
              className="w-14 h-14 rounded-full bg-yellow-500 text-[#030712] shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center hover:scale-110 transition-transform relative"
            >
              <ShoppingCart className="w-6 h-6" />
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#030712]">
                {cart.totalItems()}
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Checkout Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <CheckoutModal
            tableNumber={tableNumber}
            onClose={() => setIsCartOpen(false)}
            onSuccess={handleSuccess}
          />
        )}
      </AnimatePresence>

      {/* Order Success Toast */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 bg-green-500/10 border border-green-500/40 backdrop-blur-xl rounded-2xl px-6 py-4 flex items-center gap-4 shadow-2xl min-w-[280px]"
          >
            <div className="w-10 h-10 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="font-black text-white">Order Placed!</p>
              <p className="text-green-400 text-xs">Your food is being prepared 🍽️</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

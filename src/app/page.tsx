"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Star, QrCode, Zap, Shield, Phone, MapPin, ChevronRight, Share2 } from "lucide-react";
import Navbar from "@/components/Navbar";

const FEATURED_DISHES = [
  {
    name: "Truffle Ribeye Steak",
    description: "12oz prime ribeye with black truffle butter",
    price: "$45",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=600&auto=format&fit=crop",
    tag: "Chef's Signature",
  },
  {
    name: "Gold Leaf Risotto",
    description: "Saffron risotto with 24k edible gold leaf",
    price: "$38",
    image: "https://images.unsplash.com/photo-1633504581786-316c8002b1b9?q=80&w=600&auto=format&fit=crop",
    tag: "Most Loved",
  },
  {
    name: "Velvet Chocolate Lava",
    description: "Molten dark chocolate with vanilla bean ice cream",
    price: "$14",
    image: "https://images.unsplash.com/photo-1624353365286-0f8d11fa111c?q=80&w=600&auto=format&fit=crop",
    tag: "Best Dessert",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Food Blogger",
    text: "The QR ordering experience at FOOD'SS DEN is next-level. Scanned the code and had my food in minutes — zero hassle.",
    rating: 5,
    avatar: "PS",
  },
  {
    name: "Arjun Mehta",
    role: "Regular Customer",
    text: "Best dining experience I've had in years. The truffle steak is absolutely divine, and the app makes ordering so seamless.",
    rating: 5,
    avatar: "AM",
  },
  {
    name: "Sarah Williams",
    role: "Restaurant Critic",
    text: "FOOD'SS DEN sets the new gold standard for tech-forward luxury dining. Beautiful food, beautiful app.",
    rating: 5,
    avatar: "SW",
  },
];

const STATS = [
  { value: "500+", label: "Happy Customers" },
  { value: "50+", label: "Premium Dishes" },
  { value: "4.9★", label: "Average Rating" },
  { value: "8min", label: "Avg Delivery Time" },
];

const HOW_IT_WORKS = [
  { icon: QrCode, title: "Scan the QR Code", desc: "Find the QR code on your dining table and scan it with any smartphone camera." },
  { icon: Zap, title: "Browse & Order", desc: "Explore our curated menu, add your favourites to cart and place your order instantly." },
  { icon: Shield, title: "Sit Back & Enjoy", desc: "Your order goes live to our kitchen in real-time. No apps to download, no waiting." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" } }),
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#030712] text-gray-50 overflow-x-hidden">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1920&auto=format&fit=crop"
          alt="FOOD'SS DEN restaurant ambiance"
          fill
          className="object-cover opacity-30"
          priority
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/60 via-transparent to-[#030712]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6 pt-24">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-full px-4 py-1.5 text-sm font-medium mb-8"
          >
            <Star className="w-4 h-4 fill-yellow-400" />
            Rated #1 Dining Experience in the City
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-6xl md:text-8xl font-black tracking-tighter mb-6 leading-none"
          >
            FOOD'SS{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-500 to-amber-600">
              DEN
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-xl text-gray-300 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            A luxury dining experience redefines with QR-based ordering. No waits, no apps — just scan, order, and savour.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/menu/1"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-yellow-500 text-[#030712] font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_30px_rgba(234,179,8,0.4)] hover:shadow-[0_0_50px_rgba(234,179,8,0.6)]"
            >
              View Our Menu
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="/#how-it-works"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/5 border border-white/10 text-gray-200 font-semibold text-lg hover:bg-white/10 transition-all backdrop-blur-sm"
            >
              <QrCode className="w-5 h-5 text-yellow-400" />
              How QR Ordering Works
            </a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500 text-xs animate-bounce">
          <div className="w-0.5 h-10 bg-gradient-to-b from-yellow-500 to-transparent rounded-full" />
          Scroll to explore
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-16 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 mb-2">
                {stat.value}
              </div>
              <div className="text-gray-400 text-sm font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURED DISHES ── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-yellow-400 text-sm font-semibold uppercase tracking-widest mb-3">
            Our Specialties
          </motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1} className="text-4xl md:text-5xl font-black tracking-tighter">
            Featured Dishes
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURED_DISHES.map((dish, i) => (
            <motion.div
              key={dish.name}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="group relative rounded-3xl overflow-hidden bg-white/[0.03] border border-white/10 hover:border-yellow-500/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(234,179,8,0.1)]"
            >
              <div className="relative h-64 overflow-hidden">
                <Image
                  src={dish.image}
                  alt={dish.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/30 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
                    {dish.tag}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">{dish.name}</h3>
                  <span className="text-yellow-400 font-black text-xl">{dish.price}</span>
                </div>
                <p className="text-gray-400 text-sm mb-5">{dish.description}</p>
                <Link
                  href="/menu/1"
                  className="inline-flex items-center gap-2 text-yellow-400 text-sm font-semibold hover:gap-3 transition-all"
                >
                  Order Now <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/menu/1"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-yellow-500/40 text-yellow-400 font-semibold hover:bg-yellow-500/10 transition-all"
          >
            Explore Full Menu <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-yellow-400 text-sm font-semibold uppercase tracking-widest mb-3">
              Effortless Ordering
            </motion.p>
            <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1} className="text-4xl md:text-5xl font-black tracking-tighter">
              How QR Ordering Works
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-14 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-yellow-500/40 to-transparent" />

            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={step.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="relative text-center flex flex-col items-center"
              >
                <div className="w-28 h-28 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(234,179,8,0.15)] relative z-10">
                  <step.icon className="w-12 h-12 text-yellow-400" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-yellow-500 text-[#030712] font-black text-sm flex items-center justify-center shadow-lg">
                    {i + 1}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed max-w-xs">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-yellow-400 text-sm font-semibold uppercase tracking-widest mb-3">
            Guest Reviews
          </motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1} className="text-4xl md:text-5xl font-black tracking-tighter">
            What Our Guests Say
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="bg-white/[0.04] rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all"
            >
              <div className="flex gap-1 mb-5">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-300 leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center text-[#030712] font-black text-sm">
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-gray-500 text-sm">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto rounded-3xl relative overflow-hidden p-12 text-center border border-yellow-500/20"
          style={{ background: "linear-gradient(135deg, rgba(234,179,8,0.08) 0%, rgba(180,83,9,0.08) 100%)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-amber-600/5 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
          <QrCode className="w-16 h-16 text-yellow-400 mx-auto mb-6 relative z-10" />
          <h2 className="text-4xl md:text-5xl font-black mb-4 relative z-10">Ready to Order?</h2>
          <p className="text-gray-400 text-lg mb-8 relative z-10">
            Scan the QR code at your table or browse our menu online right now.
          </p>
          <Link
            href="/menu/1"
            className="relative z-10 inline-flex items-center gap-2 px-10 py-5 rounded-full bg-yellow-500 text-[#030712] font-black text-xl hover:bg-yellow-400 transition-all shadow-[0_0_40px_rgba(234,179,8,0.4)] hover:shadow-[0_0_60px_rgba(234,179,8,0.6)]"
          >
            Order Now <ChevronRight className="w-6 h-6" />
          </Link>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer id="contact" className="bg-white/[0.02] border-t border-white/5 py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
                  <circle cx="12" cy="12" r="10" strokeWidth={2} />
                </svg>
              </div>
              <span className="text-xl font-bold">
                FOOD'SS <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600">DEN</span>
              </span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              Where culinary art meets modern technology. Dine with elegance, order with ease.
            </p>
            <div className="flex gap-4 mt-6">
              <a
                href="https://www.instagram.com/foodssden"
                target="_blank"
                rel="noreferrer"
                id="instagram-link"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:border-pink-500/50 hover:bg-pink-500/10 transition-all text-gray-400 hover:text-pink-400"
              >
                <Share2 className="w-5 h-5" />
              </a>
              <a
                href="https://wa.me/916301277084"
                target="_blank"
                rel="noreferrer"
                id="whatsapp-link"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:border-green-500/50 hover:bg-green-500/10 transition-all text-gray-400 hover:text-green-400"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div id="about">
            <h4 className="font-bold mb-4 text-gray-200">Navigate</h4>
            <ul className="space-y-2 text-gray-500 text-sm">
              <li><Link href="/" className="hover:text-yellow-400 transition-colors">Home</Link></li>
              <li><Link href="/menu/1" className="hover:text-yellow-400 transition-colors">Menu</Link></li>
              <li><a href="/#about" className="hover:text-yellow-400 transition-colors">About Us</a></li>
              <li><a href="/#contact" className="hover:text-yellow-400 transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-gray-200">Contact</h4>
            <ul className="space-y-3 text-gray-500 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                123 Gourmet Lane, Culinary District
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-yellow-400 shrink-0" />
                +91 12345 67890
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-gray-600 text-sm">
          © 2025 FOOD'SS DEN. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

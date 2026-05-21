"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ProductCard, type ProductType } from "@/components/shared/product-card";
import { cn } from "@/lib/utils";
import {
  ShoppingBag,
  Search,
  User,
  Heart,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Truck,
  HeadphonesIcon,
  Laptop,
  Shirt,
  Package,
  Home,
  ShoppingBasket
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { formatMMK } from "@/lib/utils/format";

/* ─── Mock Data ──────────────────────────────── */

const NAV_LINKS = ["All Categories", "New Arrivals", "Best Sellers", "Deals"];

const CATEGORIES = [
  { name: "Groceries", icon: ShoppingBasket, href: "/products?category=groceries", color: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" },
  { name: "Electronics", icon: Laptop, href: "/products?category=electronics", color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
  { name: "Apparel", icon: Shirt, href: "/products?category=apparel", color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" },
  { name: "Essentials", icon: Package, href: "/products?category=essentials", color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" },
  { name: "Home & Living", icon: Home, href: "/products?category=home", color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
  { name: "Beauty", icon: Sparkles, href: "/products?category=beauty", color: "bg-brand-light text-brand-primary dark:bg-brand-primary/20 dark:text-brand-400" },
];

const FEATURED_PRODUCTS: ProductType[] = [
  { id: 1, name: "Organic Whole Milk 1L", price: 5000, rating: 4.8, reviews: 124, image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80", category: "Groceries" },
  { id: 2, name: "Wireless Headphones Pro Active Noise Cancelling", price: 249000, originalPrice: 299000, rating: 4.9, reviews: 892, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80", badge: "Sale", category: "Electronics" },
  { id: 3, name: "Premium Pima Cotton T-Shirt Everyday Fit", price: 28000, rating: 4.5, reviews: 67, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80", category: "Apparel" },
  { id: 4, name: "Antibacterial Hand Wash 500ml", price: 3500, rating: 4.3, reviews: 210, image: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=600&q=80", category: "Essentials" },
  { id: 5, name: "Minimalist Ceramic Mug Set (Set of 4)", price: 34000, rating: 4.7, reviews: 56, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80", badge: "New Arrival", category: "Home & Living" },
  { id: 6, name: "Organic Whole Milk 1L", price: 5000, rating: 4.8, reviews: 124, image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80", category: "Groceries" },
  { id: 7, name: "Wireless Headphones Pro Active Noise Cancelling", price: 249000, originalPrice: 299000, rating: 4.9, reviews: 892, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80", badge: "Sale", category: "Electronics" },
  { id: 8, name: "Premium Pima Cotton T-Shirt Everyday Fit", price: 28000, rating: 4.5, reviews: 67, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80", category: "Apparel" },
  { id: 9, name: "Antibacterial Hand Wash 500ml", price: 3500, rating: 4.3, reviews: 210, image: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=600&q=80", category: "Essentials" },
  { id: 10, name: "Minimalist Ceramic Mug Set (Set of 4)", price: 34000, rating: 4.7, reviews: 56, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80", badge: "New Arrival", category: "Home & Living" },
];

/* ─── Section Header ─────────────────────────── */

function SectionHeader({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return (
    <div className="flex items-end justify-between mb-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center text-xs font-semibold text-brand-primary hover:text-brand-dark transition-colors">
          View All <ChevronRight className="h-3.5 w-3.5 ml-1" />
        </Link>
      )}
    </div>
  );
}

/* ─── Main Component ─────────────────────────── */

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-background">
      <section className="px-4 sm:px-6 lg:px-8 py-6 md:py-8 max-w-7xl mx-auto">
        <div className="bg-brand-light/30 dark:bg-card/30 border border-brand-primary/10 dark:border-gray-800/80 rounded-3xl p-8 md:p-12 lg:p-16 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-light dark:bg-brand-primary/10 border border-brand-primary/20 dark:border-brand-primary/20 shadow-sm mb-6 w-fit">
            <span className="flex h-1.5 w-1.5 rounded-full bg-brand-primary"></span>
            <span className="text-[10px] md:text-xs font-extrabold tracking-wide text-brand-primary dark:text-brand-400 uppercase">
              Free Delivery on First Order
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4 text-gray-900 dark:text-white max-w-2xl">
            Everything You Need, <br className="hidden sm:inline" />
            <span className="text-brand-primary">Delivered Fast.</span>
          </h1>

          <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base leading-relaxed mb-8 max-w-lg font-medium">
            Shop fresh groceries, quality electronics, premium apparel, and daily essentials — seamlessly ordered online and delivered straight to your doorstep.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className={cn(
                buttonVariants({ size: "default" }),
                "rounded-full font-bold px-8 h-11 bg-brand-primary text-white hover:bg-brand-dark transition-all"
              )}
            >
              Start Shopping <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/products?sort=newest"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "rounded-full font-bold px-8 h-11 bg-white/80 dark:bg-black/30 border-gray-200 dark:border-gray-800 hover:bg-white dark:hover:bg-black/60 transition-all"
              )}
            >
              New Arrivals
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs font-bold text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Secure Checkout</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-blue-500" />
              <span>Fast Delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <SectionHeader title="Shop by Category" subtitle="Browse our wide selection of curated products." href="/products" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} href={cat.href} className="group">
              <div className="flex flex-col justify-center gap-4 p-6 rounded-3xl bg-white dark:bg-card border border-gray-100 dark:border-gray-800/60 hover:shadow-xl hover:shadow-brand-primary/5 hover:border-brand-primary/30 transition-all duration-300 h-full group-hover:-translate-y-1.5 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-white/5 z-0 pointer-events-none" />
                <div className="relative z-10">
                  <div className={cn("h-16 w-16 mx-auto rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-sm", cat.color)}>
                    <cat.icon className="h-8 w-8" />
                  </div>
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-brand-primary transition-colors mt-4 block">{cat.name}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="new-arrivals" className="bg-white dark:bg-card/30 border-y border-gray-100 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <SectionHeader title="New Arrivals" subtitle="The latest and greatest products added this week." href="/products?sort=newest" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
            {FEATURED_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-card border-t border-gray-100 dark:border-gray-800/50 mt-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6">
            {[
              { icon: Truck, title: "Fast Delivery", desc: "For nearby zip codes", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
              { icon: ShieldCheck, title: "Secure Payment", desc: "Bank & wallet options", color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
              { icon: HeadphonesIcon, title: "24/7 Support", desc: "Dedicated help staff", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10" },
              { icon: Sparkles, title: "Top Quality", desc: "Curated trusted brands", color: "text-brand-primary", bg: "bg-brand-light dark:bg-brand-primary/10" },
            ].map((item) => (
              <div key={item.title} className="flex flex-col items-center text-center gap-5 p-6 rounded-3xl hover:bg-gray-50/50 dark:hover:bg-muted/20 transition-colors group">
                <div className={cn("h-16 w-16 rounded-2xl flex items-center justify-center border border-white dark:border-gray-800 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-md", item.bg)}>
                  <item.icon className={cn("h-7 w-7", item.color)} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-1.5">{item.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
}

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
];

const DEAL_PRODUCTS: ProductType[] = [
  { id: 6, name: "65W USB-C Fast Charger with GaN Technology", price: 39900, originalPrice: 49900, rating: 4.6, reviews: 340, image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80", badge: "-20%", category: "Electronics" },
  { id: 7, name: "Premium Non-Slip Yoga Mat 6mm", price: 24900, originalPrice: 39900, rating: 4.4, reviews: 88, image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=600&q=80", badge: "-38%", category: "Fitness" },
  { id: 8, name: "Vacuum Insulated Stainless Steel Water Bottle 1L", price: 18900, originalPrice: 29900, rating: 4.8, reviews: 451, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80", badge: "-36%", category: "Essentials" },
  { id: 9, name: "Vintage Canvas Travel Backpack Large", price: 45000, originalPrice: 69000, rating: 4.5, reviews: 132, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80", badge: "-35%", category: "Accessories" },
  { id: 10, name: "Classic Polarized Aviator Sunglasses UV400", price: 32000, originalPrice: 55000, rating: 4.3, reviews: 78, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80", badge: "-42%", category: "Apparel" },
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
        <div className="relative rounded-3xl overflow-hidden min-h-[480px] flex items-center shadow-2xl group">
          {/* Background Image */}
          <div className="absolute inset-0 z-0 bg-gray-200 dark:bg-gray-800">
            <Image
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=2000&q=80"
              alt="Premium E-commerce Delivery"
              fill
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
              priority
            />
          </div>
          
          {/* Gradient Overlays for Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent dark:from-black/95 dark:via-black/80 dark:to-transparent z-10" />
          <div className="absolute inset-0 bg-brand-primary/5 mix-blend-overlay z-10" />

          {/* Content Container */}
          <div className="relative z-20 w-full md:w-2/3 lg:w-[60%] p-8 md:p-12 lg:p-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md border border-white/40 dark:border-white/10 shadow-sm mb-6">
              <span className="flex h-2 w-2 rounded-full bg-brand-primary animate-pulse"></span>
              <span className="text-xs font-bold tracking-wide text-brand-primary dark:text-brand-400 uppercase">
                Free Delivery on First Order
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 text-gray-900 dark:text-white drop-shadow-sm">
              Everything You Need, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-rose-500">
                Delivered Fast.
              </span>
            </h1>
            
            <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-md font-medium">
              Shop curated groceries, electronics, premium apparel, and daily essentials — seamlessly delivered to your door.
            </p>
            
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className={cn(
                  buttonVariants({ size: "lg" }), 
                  "rounded-full font-bold px-8 h-12 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/40 transition-all duration-300 hover:-translate-y-0.5"
                )}
              >
                Start Shopping <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="#deals"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }), 
                  "rounded-full font-bold px-8 h-12 bg-white/50 dark:bg-black/30 backdrop-blur-md border-gray-200/50 dark:border-gray-700/50 hover:bg-white/80 dark:hover:bg-black/50 transition-all duration-300"
                )}
              >
                View Flash Deals
              </Link>
            </div>
            
            {/* Trust Badges */}
            <div className="mt-10 flex items-center gap-6 text-sm font-semibold text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-500" />
                <span>Fast Shipping</span>
              </div>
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

      <section id="best-sellers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative rounded-3xl overflow-hidden bg-brand-primary p-8 md:p-10 text-white min-h-[280px] flex flex-col justify-center group shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none z-10" />
            <Image 
              src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80"
              alt="Watches"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="relative z-20 mt-auto">
              <Badge variant="outline" className="text-white border-white/30 mb-4 text-[10px] uppercase font-black tracking-wider bg-black/20 backdrop-blur-md">Electronics</Badge>
              <h3 className="text-3xl font-extrabold mb-2 drop-shadow-md">Smart Watches</h3>
              <p className="text-sm text-white/90 mb-6 font-medium max-w-[200px]">Up to 40% off on premium brands.</p>
              <Link
                href="/products?category=electronics"
                className={cn(buttonVariants({ variant: "secondary", size: "default" }), "rounded-full font-bold bg-white text-brand-primary h-11 px-6 hover:bg-gray-100 transition-colors shadow-lg")}
              >
                Shop Now <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
          
          <div className="relative rounded-3xl overflow-hidden bg-emerald-600 p-8 md:p-10 text-white min-h-[280px] flex flex-col justify-center group shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none z-10" />
            <Image 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"
              alt="Groceries"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="relative z-20 mt-auto">
              <Badge variant="outline" className="text-white border-white/30 mb-4 text-[10px] uppercase font-black tracking-wider bg-black/20 backdrop-blur-md">Groceries</Badge>
              <h3 className="text-3xl font-extrabold mb-2 drop-shadow-md">Daily Fresh</h3>
              <p className="text-sm text-white/90 mb-6 font-medium max-w-[200px]">Free delivery on your first order.</p>
              <Link
                href="/products?category=groceries"
                className={cn(buttonVariants({ variant: "secondary", size: "default" }), "rounded-full font-bold bg-white text-emerald-700 h-11 px-6 hover:bg-gray-100 transition-colors shadow-lg")}
              >
                Order Now <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="deals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="bg-gradient-to-br from-rose-50 to-brand-light/50 dark:from-rose-950/30 dark:to-brand-primary/5 rounded-[2.5rem] p-6 sm:p-8 md:p-12 border border-rose-100/50 dark:border-rose-900/30 shadow-xl shadow-brand-primary/5 relative overflow-hidden group">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none transition-transform duration-1000 group-hover:scale-110" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-rose-400/10 rounded-full blur-3xl pointer-events-none transition-transform duration-1000 group-hover:scale-110" />
          <div className="relative z-10">
            <SectionHeader title="Flash Deals" subtitle="Grab them before they're gone! Special offers end soon." href="/products?deals=true" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 mt-4">
              {DEAL_PRODUCTS.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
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

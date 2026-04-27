"use client";

import Link from "next/link";
import { Search, User, Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useRouter } from "next/navigation";

const NAV_LINKS = ["All Categories", "New Arrivals", "Best Sellers", "Deals"];

export function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const totalItems = useCartStore((s) => s.totalItems());

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-background/95 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-6">
          {/* Logo */}
          <Link href="/" className="text-xl font-bold tracking-tight shrink-0 text-brand-primary flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-brand-primary text-white flex items-center justify-center">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <span className="hidden sm:block">EzyBuy</span>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-primary transition-colors" />
              <Input
                placeholder="Search for products, categories, or brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
                  }
                }}
                className="pl-11 h-11 w-full rounded-xl bg-gray-100/80 dark:bg-muted/50 border-transparent focus-visible:ring-brand-primary focus-visible:border-brand-primary focus-visible:bg-white dark:focus-visible:bg-background text-sm transition-all"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <ThemeToggle />
            <Button variant="ghost" size="icon" className="md:hidden text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
              <Search className="h-5 w-5" />
            </Button>
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="hidden sm:flex text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/profile/wishlist">
              <Button variant="ghost" size="icon" className="hidden sm:flex text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                <Heart className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full bg-gray-50 dark:bg-muted/30">
                <ShoppingBag className="h-5 w-5 text-gray-900 dark:text-gray-100" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white dark:border-background bg-brand-primary text-[10px] font-bold text-white shadow-sm p-2.5">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="border-t border-gray-100 dark:border-gray-800 hidden lg:block bg-white dark:bg-background">
        <div className="max-w-7xl mx-auto px-8">
          <nav className="flex items-center gap-8 h-12">
            {NAV_LINKS.map((link) => (
              <Link
                key={link}
                href={link === "All Categories" ? "/products" : `/#${link.toLowerCase().replace(' ', '-')}`}
                className="text-sm font-semibold text-gray-600 hover:text-brand-primary dark:text-gray-400 dark:hover:text-brand-primary transition-colors py-2"
              >
                {link}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

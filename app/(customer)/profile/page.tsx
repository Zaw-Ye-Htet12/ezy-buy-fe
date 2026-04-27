"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  User, Mail, Phone, MapPin,
  LogOut, ChevronRight, Package, Heart, Settings,
} from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/shared/back-button";

const MOCK_USER = {
  name: "John Doe",
  email: "john@example.com",
  phone: "+1 (555) 123-4567",
  joined: "March 2026",
};

const MENU_ITEMS = [
  { label: "My Orders", icon: Package, href: "/orders", badge: "4" },
  { label: "Saved Addresses", icon: MapPin, href: "/profile/addresses", badge: "2" },
  { label: "Wishlist", icon: Heart, href: "/profile/wishlist" },
  { label: "Settings", icon: Settings, href: "#" },
];

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <BackButton className="mb-8" />
        
        {/* Minimalist Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16 pb-8 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-gray-50 dark:bg-muted flex items-center justify-center border border-gray-100 dark:border-gray-800">
              <User className="h-8 w-8 text-gray-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{MOCK_USER.name}</h1>
              <p className="text-sm text-gray-500 font-medium">{MOCK_USER.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-brand-primary bg-brand-primary/5 px-2 py-0.5 rounded">Silver Member</span>
                <span className="text-[10px] text-gray-400 font-medium">Joined {MOCK_USER.joined}</span>
              </div>
            </div>
          </div>
          <Link href="/profile/edit">
            <Button variant="outline" className="rounded-xl font-bold px-6 h-11 border-gray-200 dark:border-gray-800">
              Edit Profile
            </Button>
          </Link>
        </div>

        <div className="grid gap-12">
          {/* Menu Sections */}
          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-6">Account Navigation</h2>
            <div className="grid gap-px bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
              {MENU_ITEMS.map((item) => (
                <Link key={item.label} href={item.href} className="flex items-center justify-between px-6 py-5 bg-white dark:bg-card hover:bg-gray-50 dark:hover:bg-muted/50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <item.icon className="h-5 w-5 text-gray-400 group-hover:text-brand-primary transition-colors" />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {item.badge && (
                      <span className="text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded uppercase tracking-tighter">{item.badge} New</span>
                    )}
                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Contact Details Section */}
          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-6">Security & Contact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-gray-50 dark:bg-muted flex items-center justify-center">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase">Email</p>
                   <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{MOCK_USER.email}</p>
                </div>
              </div>
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-gray-50 dark:bg-muted flex items-center justify-center">
                  <Phone className="h-4 w-4 text-gray-400" />
                </div>
                <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase">Phone</p>
                   <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{MOCK_USER.phone}</p>
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-center pt-8">
            <Button variant="ghost" className="text-sm font-bold text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-colors gap-2 px-8">
              <LogOut className="h-4 w-4" /> Sign Out from Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

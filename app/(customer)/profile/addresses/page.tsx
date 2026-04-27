"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Plus, Pencil, Trash2, Home, Briefcase } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BackButton } from "@/components/shared/back-button";

const MOCK_ADDRESSES = [
  { id: "addr-1", label: "Home", type: "home", address: "123 Main Street, Apt 4B", city: "New York", state: "NY", zip: "10001", isDefault: true },
  { id: "addr-2", label: "Office", type: "work", address: "456 Commerce Ave, Suite 100", city: "New York", state: "NY", zip: "10013", isDefault: false },
];

export default function AddressesPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-background pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <BackButton />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Addresses</h1>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl font-bold px-6 h-11 bg-brand-primary text-white hover:bg-brand-primary/90 transition-all flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </Button>
        </div>

        <div className="space-y-8">
          {showForm && (
            <section className="p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                <MapPin className="h-4 w-4" /> New Delivery Location
              </h2>
              <div className="grid gap-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Label Name</Label>
                    <Input placeholder="Home, Office..." className="h-12 rounded-xl bg-gray-50/50 dark:bg-muted/30 border-none focus-visible:ring-brand-primary" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Street Address</Label>
                    <Input placeholder="123 Main St..." className="h-12 rounded-xl bg-gray-50/50 dark:bg-muted/30 border-none focus-visible:ring-brand-primary" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-2 col-span-2 md:col-span-1">
                    <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">City</Label>
                    <Input placeholder="City" className="h-12 rounded-xl bg-white dark:bg-background border-gray-100 dark:border-gray-800 focus-visible:ring-brand-primary" />
                  </div>
                  <div className="space-y-2 col-span-1">
                    <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">ST</Label>
                    <Input placeholder="ST" className="h-12 rounded-xl bg-white dark:bg-background border-gray-100 dark:border-gray-800 focus-visible:ring-brand-primary" />
                  </div>
                  <div className="space-y-2 col-span-3 md:col-span-1">
                    <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Zip Code</Label>
                    <Input placeholder="00000" className="h-12 rounded-xl bg-white dark:bg-background border-gray-100 dark:border-gray-800 focus-visible:ring-brand-primary" />
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button className="rounded-xl h-12 px-8 font-bold">Save Address</Button>
                  <Button variant="ghost" onClick={() => setShowForm(false)} className="rounded-xl h-12 px-6 font-bold text-gray-400">Cancel</Button>
                </div>
              </div>
            </section>
          )}

          <div className="grid gap-4">
            {MOCK_ADDRESSES.map((addr) => (
              <div key={addr.id} className="p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 bg-white dark:bg-card hover:border-brand-primary/20 transition-all group relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-gray-50 dark:bg-muted flex items-center justify-center text-gray-400 group-hover:text-brand-primary transition-colors">
                       <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <p className="text-base font-bold text-gray-900 dark:text-gray-100">{addr.label}</p>
                        {addr.isDefault && (
                          <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-tighter">Default</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                        {addr.address}, {addr.city}, {addr.state} {addr.zip}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-gray-400 hover:text-brand-primary hover:bg-gray-50 dark:hover:bg-muted/50">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

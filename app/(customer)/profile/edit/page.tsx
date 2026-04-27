"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { BackButton } from "@/components/shared/back-button";
import { User, Mail, Phone, Camera, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

const INITIAL_DATA = {
  name: "John Doe",
  email: "john@example.com",
  phone: "+1 (555) 123-4567",
};

export default function EditProfilePage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState(INITIAL_DATA);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      router.push("/profile");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton className="mb-8" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-12">Edit Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-12">
          {/* Avatar Section - Minimalist */}
          <section className="flex flex-col items-center">
            <div className="relative group cursor-pointer">
              <div className="h-24 w-24 rounded-full bg-gray-50 dark:bg-muted border border-gray-100 dark:border-gray-800 flex items-center justify-center overflow-hidden">
                <User className="h-10 w-10 text-gray-300 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-center shadow-sm text-brand-primary">
                <Camera className="w-4 h-4" />
              </div>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-4">Change Avatar</p>
          </section>

          {/* Form Section - Minimalist */}
          <div className="p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 space-y-8">
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</Label>
                <Input 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="h-12 rounded-xl bg-gray-50/50 dark:bg-muted/30 border-none focus-visible:ring-brand-primary font-medium" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</Label>
                <Input 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="h-12 rounded-xl bg-gray-50/50 dark:bg-muted/30 border-none focus-visible:ring-brand-primary font-medium" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</Label>
              <Input 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="h-12 rounded-xl bg-gray-50/50 dark:bg-muted/30 border-none focus-visible:ring-brand-primary font-medium" 
              />
            </div>

            <Separator className="bg-gray-50 dark:bg-gray-800" />

            <div className="flex items-center gap-4 text-emerald-500 bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <p className="text-[11px] font-medium">Your account data is encrypted and secure.</p>
            </div>

            <div className="flex items-center justify-between pt-4">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => router.back()}
                className="rounded-xl font-bold px-8 text-gray-400"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSaving}
                className="rounded-xl font-bold px-12 bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/10 transition-all"
              >
                {isSaving ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

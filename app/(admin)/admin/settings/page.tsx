"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Store, Clock, MapPin, Save } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your store configuration</p>
      </div>

      {/* Store Info */}
      <Card className="p-5 md:p-6 shadow-none border-border/60">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <Store className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-sm font-semibold">Store Information</h2>
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Store Name</Label>
            <Input defaultValue="EzyBuy General Store" className="h-10 rounded-lg text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Description</Label>
            <Input defaultValue="Your one-stop shop for groceries, electronics, and essentials." className="h-10 rounded-lg text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Contact Phone</Label>
            <Input defaultValue="+1 (555) 123-4567" className="h-10 rounded-lg text-sm" />
          </div>
        </div>
      </Card>

      {/* Operating Hours */}
      <Card className="p-5 md:p-6 shadow-none border-border/60">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-sm font-semibold">Operating Hours</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Opening Time</Label>
            <Input type="time" defaultValue="08:00" className="h-10 rounded-lg text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Closing Time</Label>
            <Input type="time" defaultValue="22:00" className="h-10 rounded-lg text-sm" />
          </div>
        </div>
      </Card>

      {/* Delivery */}
      <Card className="p-5 md:p-6 shadow-none border-border/60">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <MapPin className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-sm font-semibold">Delivery Settings</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Delivery Fee</Label>
            <Input type="number" defaultValue="5.00" className="h-10 rounded-lg text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Max Radius (km)</Label>
            <Input type="number" defaultValue="15" className="h-10 rounded-lg text-sm" />
          </div>
        </div>
      </Card>

      <Separator />

      <Button className="h-11 rounded-lg text-sm font-semibold gap-2">
        <Save className="h-4 w-4" /> Save Changes
      </Button>
    </div>
  );
}

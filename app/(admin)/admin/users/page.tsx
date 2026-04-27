"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, User, Mail, ShoppingCart } from "lucide-react";

/* ─── Mock Data ──────────────────────────────── */

const CUSTOMERS = [
  { id: "usr-1", name: "John Doe", email: "john@example.com", orders: 12, spent: 1245.50, joined: "Mar 2026", status: "active" },
  { id: "usr-2", name: "Jane Smith", email: "jane@example.com", orders: 8, spent: 632.0, joined: "Mar 2026", status: "active" },
  { id: "usr-3", name: "Mike Wilson", email: "mike@example.com", orders: 3, spent: 289.99, joined: "Apr 2026", status: "active" },
  { id: "usr-4", name: "Sarah Lee", email: "sarah@example.com", orders: 15, spent: 2100.0, joined: "Feb 2026", status: "active" },
  { id: "usr-5", name: "Tom Brown", email: "tom@example.com", orders: 1, spent: 18.50, joined: "Apr 2026", status: "inactive" },
];

const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);

/* ─── Component ──────────────────────────────── */

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{CUSTOMERS.length} registered customers</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search customers…" className="pl-9 h-10 rounded-lg text-sm" />
      </div>

      {/* Table - Desktop */}
      <Card className="shadow-none border-border/60 overflow-hidden hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Orders</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Spent</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined</th>
            </tr>
          </thead>
          <tbody>
            {CUSTOMERS.map((customer) => (
              <tr key={customer.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="font-semibold">{customer.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{customer.email}</td>
                <td className="px-5 py-3.5">
                  <Badge variant={customer.status === "active" ? "default" : "secondary"} className="text-[10px] font-bold uppercase">
                    {customer.status}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-right text-muted-foreground">{customer.orders}</td>
                <td className="px-5 py-3.5 text-right font-semibold">{formatPrice(customer.spent)}</td>
                <td className="px-5 py-3.5 text-right text-xs text-muted-foreground">{customer.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {CUSTOMERS.map((customer) => (
          <Card key={customer.id} className="p-4 shadow-none border-border/60">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{customer.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" /> {customer.email}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <ShoppingCart className="h-3 w-3" /> {customer.orders} orders
              </span>
              <span className="text-sm font-bold">{formatPrice(customer.spent)}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

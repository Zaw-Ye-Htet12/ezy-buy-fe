"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Filter, Eye } from "lucide-react";
import Link from "next/link";

/* ─── Mock Data ──────────────────────────────── */

interface MockOrder {
  id: string;
  orderNumber: string;
  customer: string;
  items: number;
  total: number;
  status: string;
  fulfillment: string;
  date: string;
}

const ORDERS: MockOrder[] = [
  { id: "ord-001", orderNumber: "EZY-1042", customer: "John Doe", items: 3, total: 286.98, status: "preparing", fulfillment: "Delivery", date: "Apr 8, 2:35 PM" },
  { id: "ord-002", orderNumber: "EZY-1041", customer: "Jane Smith", items: 1, total: 45.99, status: "pending", fulfillment: "Pickup", date: "Apr 8, 2:20 PM" },
  { id: "ord-003", orderNumber: "EZY-1040", customer: "Mike Wilson", items: 4, total: 129.0, status: "delivered", fulfillment: "Delivery", date: "Apr 8, 1:10 PM" },
  { id: "ord-004", orderNumber: "EZY-1039", customer: "Sarah Lee", items: 5, total: 62.47, status: "ready", fulfillment: "Pickup", date: "Apr 8, 12:05 PM" },
  { id: "ord-005", orderNumber: "EZY-1038", customer: "Tom Brown", items: 1, total: 18.50, status: "cancelled", fulfillment: "Delivery", date: "Apr 8, 11:30 AM" },
  { id: "ord-006", orderNumber: "EZY-1037", customer: "Lisa Chen", items: 2, total: 78.0, status: "confirmed", fulfillment: "Delivery", date: "Apr 7, 5:45 PM" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  confirmed: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  preparing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  ready: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  delivered: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);

/* ─── Component ──────────────────────────────── */

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{ORDERS.length} total orders</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search orders…" className="pl-9 h-10 rounded-lg text-sm" />
          </div>
          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex gap-2 flex-wrap">
        {["All", "Pending", "Preparing", "Ready", "Delivered", "Cancelled"].map((s, i) => (
          <button
            key={s}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              i === 0
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:bg-accent"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table - Desktop */}
      <Card className="shadow-none border-border/60 overflow-hidden hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Order #</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Items</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {ORDERS.map((order) => (
              <tr key={order.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-5 py-3.5 font-semibold">{order.orderNumber}</td>
                <td className="px-5 py-3.5 text-muted-foreground">{order.customer}</td>
                <td className="px-5 py-3.5 text-muted-foreground">{order.items}</td>
                <td className="px-5 py-3.5">
                  <Badge variant="outline" className="text-[10px] font-semibold">{order.fulfillment}</Badge>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right font-semibold">{formatPrice(order.total)}</td>
                <td className="px-5 py-3.5 text-right text-xs text-muted-foreground">{order.date}</td>
                <td className="px-5 py-3.5">
                  <Link href={`/admin/orders/${order.id}`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {ORDERS.map((order) => (
          <Card key={order.id} className="p-4 shadow-none border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">{order.orderNumber}</span>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[order.status]}`}>
                {order.status}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>{order.customer}</span>
              <span>{order.items} items</span>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-[10px]">{order.fulfillment}</Badge>
              <span className="text-sm font-bold">{formatPrice(order.total)}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

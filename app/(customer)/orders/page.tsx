"use client";

import { Card } from "@/components/ui/card";
import { Package, ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatMMK } from "@/lib/utils/format";

/* ─── Mock Data ──────────────────────────────── */

const ORDERS = [
  { id: "ord-1042", number: "EZY-1042", date: "Apr 8, 2026", items: 3, total: 286900, status: "preparing" },
  { id: "ord-1039", number: "EZY-1039", date: "Apr 6, 2026", items: 5, total: 62400, status: "delivered" },
  { id: "ord-1035", number: "EZY-1035", date: "Apr 3, 2026", items: 1, total: 15900, status: "cancelled" },
  { id: "ord-1028", number: "EZY-1028", date: "Mar 29, 2026", items: 2, total: 149000, status: "delivered" },
];

const STATUS_MAP: Record<string, { label: string; dotColor: string }> = {
  preparing: { label: "Preparing", dotColor: "bg-amber-500" },
  delivered: { label: "Delivered", dotColor: "bg-emerald-500" },
  cancelled: { label: "Cancelled", dotColor: "bg-red-500" },
};

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100 font-brand">My Orders</h1>
            <p className="text-sm text-gray-500 font-medium mt-1">Track and manage your recent purchases.</p>
          </div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50 dark:bg-muted/30 px-3 py-1.5 rounded-full border border-gray-100 dark:border-gray-800">
            {ORDERS.length} Total Orders
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
          {ORDERS.map((order) => {
            const statusInfo = STATUS_MAP[order.status];
            return (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <Card className="p-5 shadow-none border-gray-200 dark:border-gray-800 hover:border-brand-primary/50 transition-all cursor-pointer h-full bg-white dark:bg-card">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-lg bg-gray-50 dark:bg-muted flex items-center justify-center">
                        <Package className="h-4 w-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{order.number}</p>
                        <p className="text-xs text-gray-500">{order.date}</p>
                      </div>
                    </div>
                    
                    {/* Status Badge from Design System */}
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-200 dark:bg-card dark:border-gray-700 rounded-full text-[10px] font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                      <div className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotColor}`}></div>
                      {statusInfo.label}
                    </div>

                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-500">{order.items} items</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatMMK(order.total)}</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

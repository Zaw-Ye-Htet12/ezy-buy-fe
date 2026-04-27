"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { formatMMK } from "@/lib/utils/format";
import Link from "next/link";

/* ─── Mock Data ──────────────────────────────── */

const STATS = [
  { label: "Revenue", value: "12,845,500 MMK", change: "+12.5%", up: true, icon: DollarSign },
  { label: "Orders", value: "324", change: "+8.2%", up: true, icon: ShoppingCart },
  { label: "Products", value: "156", change: "+3", up: true, icon: Package },
  { label: "Customers", value: "1,240", change: "-2.1%", up: false, icon: Users },
];

const RECENT_ORDERS = [
  { id: "EZY-1042", customer: "John Doe", total: 286900, status: "preparing", time: "2 min ago" },
  { id: "EZY-1041", customer: "Jane Smith", total: 45900, status: "pending", time: "15 min ago" },
  { id: "EZY-1040", customer: "Mike Wilson", total: 129000, status: "delivered", time: "1 hr ago" },
  { id: "EZY-1039", customer: "Sarah Lee", total: 62400, status: "ready", time: "2 hr ago" },
  { id: "EZY-1038", customer: "Tom Brown", total: 18500, status: "cancelled", time: "3 hr ago" },
];

const STATUS_MAP: Record<string, { label: string; dotColor: string }> = {
  pending: { label: "Pending", dotColor: "bg-amber-500" },
  preparing: { label: "Preparing", dotColor: "bg-blue-500" },
  ready: { label: "Ready", dotColor: "bg-emerald-500" },
  delivered: { label: "Delivered", dotColor: "bg-zinc-500" },
  cancelled: { label: "Cancelled", dotColor: "bg-red-500" },
};

/* ─── Component ──────────────────────────────── */

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Your store&apos;s performance overview for today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label} className="p-4 md:p-5 shadow-none border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <div className="h-9 w-9 rounded-lg bg-brand-light dark:bg-brand-primary/20 flex items-center justify-center">
                <stat.icon className="h-4 w-4 text-brand-primary" />
              </div>
              <div className={`flex items-center gap-0.5 text-xs font-semibold ${stat.up ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                {stat.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                {stat.change}
              </div>
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Revenue Chart Placeholder */}
      <Card className="p-5 md:p-6 shadow-none border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Revenue Overview</h2>
          <Badge variant="secondary" className="text-xs font-medium bg-gray-100 dark:bg-gray-800">Last 7 Days</Badge>
        </div>
        <div className="h-48 md:h-64 bg-gray-50 dark:bg-card/50 rounded-xl flex items-center justify-center border border-gray-100 dark:border-gray-800 border-dashed">
          <div className="text-center">
            <TrendingUp className="h-8 w-8 text-gray-300 dark:text-gray-700 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Revenue chart will render here</p>
            <p className="text-xs text-gray-400 mt-1">Powered by Recharts</p>
          </div>
        </div>
      </Card>

      {/* Recent Orders */}
      <Card className="shadow-none border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-5 md:p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand-primary hover:text-brand-dark hover:underline">
              View All →
            </Link>
          </div>
        </div>

        {/* Table - Desktop */}
        <div className="hidden md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-card/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_ORDERS.map((order) => {
                const statusInfo = STATUS_MAP[order.status];
                return (
                  <tr key={order.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-card/50 transition-colors">
                    <td className="px-6 py-3.5 font-semibold text-gray-900 dark:text-gray-100">{order.id}</td>
                    <td className="px-6 py-3.5 text-gray-600 dark:text-gray-400">{order.customer}</td>
                    <td className="px-6 py-3.5">
                      <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-card border border-gray-200 dark:border-gray-700 rounded-full text-[10px] font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                        <div className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotColor}`}></div>
                        {statusInfo.label}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold text-brand-primary">{formatMMK(order.total)}</td>
                    <td className="px-6 py-3.5 text-right text-gray-500 text-xs">{order.time}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Cards - Mobile */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
          {RECENT_ORDERS.map((order) => {
            const statusInfo = STATUS_MAP[order.status];
            return (
              <div key={order.id} className="px-5 py-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{order.id}</span>
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-card border border-gray-200 dark:border-gray-700 rounded-full text-[10px] font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                    <div className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotColor}`}></div>
                    {statusInfo.label}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{order.customer} · {order.time}</span>
                  <span className="text-sm font-semibold text-brand-primary">{formatMMK(order.total)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

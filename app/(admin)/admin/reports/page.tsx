"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, TrendingUp, DollarSign, ShoppingCart, Package } from "lucide-react";

const SUMMARY = [
  { label: "Total Revenue", value: "$48,290", period: "This Month", icon: DollarSign },
  { label: "Total Orders", value: "1,240", period: "This Month", icon: ShoppingCart },
  { label: "Avg. Order Value", value: "$38.94", period: "This Month", icon: TrendingUp },
  { label: "Products Sold", value: "3,450", period: "This Month", icon: Package },
];

const TOP_PRODUCTS = [
  { rank: 1, name: "Organic Whole Milk", sold: 342, revenue: 1706.58 },
  { rank: 2, name: "Antibacterial Hand Wash", sold: 280, revenue: 977.20 },
  { rank: 3, name: "Wireless Headphones Pro", sold: 45, revenue: 11205.0 },
  { rank: 4, name: "65W USB-C Fast Charger", sold: 38, revenue: 1519.62 },
  { rank: 5, name: "Ceramic Mug Set", sold: 32, revenue: 1088.0 },
];

const formatPrice = (p: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(p);

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Sales analytics and performance</p>
        </div>
        <Button variant="outline" className="h-10 rounded-lg text-sm font-semibold gap-2 sm:w-auto w-full">
          <Download className="h-4 w-4" /> Export
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {SUMMARY.map((s) => (
          <Card key={s.label} className="p-4 md:p-5 shadow-none border-border/60">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="text-xl md:text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            <Badge variant="secondary" className="mt-2 text-[10px]">{s.period}</Badge>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 shadow-none border-border/60">
          <h3 className="text-sm font-semibold mb-4">Sales by Category</h3>
          <div className="h-48 bg-muted/50 rounded-xl flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Pie chart placeholder</p>
          </div>
        </Card>
        <Card className="p-5 shadow-none border-border/60">
          <h3 className="text-sm font-semibold mb-4">Daily Revenue</h3>
          <div className="h-48 bg-muted/50 rounded-xl flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Bar chart placeholder</p>
          </div>
        </Card>
      </div>

      <Card className="shadow-none border-border/60 overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="text-sm font-semibold">Top Selling Products</h3>
        </div>
        <div className="divide-y divide-border">
          {TOP_PRODUCTS.map((p) => (
            <div key={p.rank} className="px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-muted-foreground font-mono w-5 shrink-0">{p.rank}</span>
                <span className="text-sm font-semibold truncate">{p.name}</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">{p.sold} sold</span>
              </div>
              <span className="text-sm font-bold shrink-0 ml-3">{formatPrice(p.revenue)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Plus, Pencil, Trash2, Package } from "lucide-react";
import { formatMMK } from "@/lib/utils/format";

/* ─── Mock Data ──────────────────────────────── */

interface MockProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "draft" | "out_of_stock";
  image: string;
}

const PRODUCTS: MockProduct[] = [
  { id: "prod-1", name: "Organic Whole Milk", category: "Groceries", price: 4.99, stock: 150, status: "active", image: "https://images.unsplash.com/photo-1563636619-e910ef2a844b?auto=format&fit=crop&w=80&q=80" },
  { id: "prod-2", name: "Wireless Headphones Pro", category: "Electronics", price: 249.0, stock: 24, status: "active", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=80&q=80" },
  { id: "prod-3", name: "Pima Cotton T-Shirt", category: "Apparel", price: 28.0, stock: 0, status: "out_of_stock", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=80&q=80" },
  { id: "prod-4", name: "Antibacterial Hand Wash", category: "Essentials", price: 3.49, stock: 320, status: "active", image: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=80&q=80" },
  { id: "prod-5", name: "Ceramic Mug Set", category: "Home & Living", price: 34.0, stock: 45, status: "active", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=80&q=80" },
  { id: "prod-6", name: "Premium Notebook", category: "Essentials", price: 12.99, stock: 10, status: "draft", image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=80&q=80" },
];

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  draft: { label: "Draft", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  out_of_stock: { label: "Out of Stock", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};



/* ─── Component ──────────────────────────────── */

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{PRODUCTS.length} products in catalog</p>
        </div>
        <Button className="h-10 rounded-lg text-sm font-semibold gap-2 sm:w-auto w-full">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search products…" className="pl-9 h-10 rounded-lg text-sm" />
      </div>

      {/* Table - Desktop */}
      <Card className="shadow-none border-border/60 overflow-hidden hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Product</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stock</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {PRODUCTS.map((product) => {
              const statusInfo = STATUS_MAP[product.status];
              return (
                <tr key={product.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="font-semibold truncate">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{product.category}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-muted-foreground">{product.stock}</td>
                  <td className="px-5 py-3 text-right font-semibold">{formatMMK(product.price)}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/60 hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {PRODUCTS.map((product) => {
          const statusInfo = STATUS_MAP[product.status];
          return (
            <Card key={product.id} className="p-4 shadow-none border-border/60">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden shrink-0">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusInfo.className}`}>
                    {statusInfo.label}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Package className="h-3 w-3" /> {product.stock}
                  </span>
                </div>
                <span className="text-sm font-bold">{formatMMK(product.price)}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

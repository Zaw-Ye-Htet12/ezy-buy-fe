"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Star, Plus, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMMK } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";

export interface ProductType {
  id: number | string;
  name: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  reviews?: number;
  image: string;
  badge?: string;
  category?: string;
}

interface ProductCardProps {
  product: ProductType;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: String(product.id),
      productName: product.name,
      productImage: product.image,
      basePrice: product.price,
      quantity: 1,
      selectedOptions: [],
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className={cn("group flex flex-col bg-white dark:bg-card rounded-2xl border border-gray-100 dark:border-gray-800/60 overflow-hidden hover:shadow-md transition-all duration-300", className)}>
      <Link href={`/products/${product.id}`} className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-muted block">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
          {product.badge && (
            <Badge className="bg-white/90 dark:bg-black/80 backdrop-blur-md text-brand-primary text-[10px] uppercase tracking-wider font-semibold px-2 py-1 border-none shadow-sm">
              {product.badge}
            </Badge>
          )}
        </div>

        {/* Wishlist Action */}
        <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-gray-900 dark:text-gray-100 border-none hover:bg-rose-500 hover:text-white shadow-sm transition-colors"
            onClick={(e) => { e.preventDefault(); }}
            aria-label="Add to wishlist"
          >
            <Heart className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Desktop Quick Add */}
        <div className="absolute inset-x-3 bottom-3 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <Button
            className={cn(
              "w-full h-9 rounded-xl font-semibold text-xs shadow-md transition-all duration-300",
              isAdded
                ? "bg-green-500 hover:bg-green-600 text-white"
                : "bg-brand-primary hover:bg-brand-dark text-white"
            )}
            onClick={handleAddToCart}
          >
            {isAdded ? (
              <div className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Added
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
              </div>
            )}
          </Button>
        </div>
      </Link>

      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-1">
          {product.category && (
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium tracking-wider uppercase">
              {product.category}
            </span>
          )}
          {product.rating !== undefined && (
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">{product.rating}</span>
            </div>
          )}
        </div>

        <Link href={`/products/${product.id}`} className="block mb-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight line-clamp-2 transition-colors group-hover:text-brand-primary">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50 dark:border-gray-800">
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-[10px] text-gray-400 line-through font-medium">
                {formatMMK(product.originalPrice)}
              </span>
            )}
            <span className="text-sm font-semibold text-brand-primary">
              {formatMMK(product.price)}
            </span>
          </div>

          <Button
            variant="outline"
            size="icon"
            className={cn(
              "h-8 w-8 rounded-xl md:hidden transition-all duration-300",
              isAdded
                ? "bg-green-500 border-green-500 text-white"
                : "border-brand-primary/20 text-brand-primary hover:bg-brand-primary hover:text-white"
            )}
            onClick={handleAddToCart}
          >
            {isAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

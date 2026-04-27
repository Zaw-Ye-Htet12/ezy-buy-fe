"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingBag,
  Minus,
  Plus,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  Share2,
  Check,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { BackButton } from "@/components/shared/back-button";
import { formatMMK } from "@/lib/utils/format";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";

const ALL_PRODUCTS = [
  { id: 1, name: "Organic Whole Milk 1L", description: "Fresh organic whole milk sourced directly from local dairy farms. Rich in calcium and vitamins.", price: 5000, category: "Groceries", stock: 15, rating: 4.8, reviews: 124, images: ["https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80"], badge: null, options: [] },
  { id: 2, name: "Wireless Headphones Pro", description: "Experience premium sound quality with our top-of-the-line active noise cancelling headphones.", price: 249000, originalPrice: 299000, category: "Electronics", stock: 24, rating: 4.9, reviews: 892, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=90", "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=90"], badge: "Sale", options: [{ name: "Color", choices: ["Matte Black", "Silver", "Navy"] }] },
  { id: 3, name: "Premium Pima Cotton T-Shirt", description: "Incredibly soft, breathable Pima cotton t-shirt for everyday wear.", price: 28000, category: "Apparel", stock: 50, rating: 4.5, reviews: 67, images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80"], badge: null, options: [{ name: "Size", choices: ["S", "M", "L", "XL"] }] },
];

/* ─── Component ──────────────────────────────── */

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const idMatch = ALL_PRODUCTS.find(p => String(p.id) === String(params.id));
  const product = idMatch || ALL_PRODUCTS[1]; // Fallback to headphones
  
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(product.options?.[0]?.choices[0] || "");
  const [isAdded, setIsAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = () => {
    addItem({
      productId: String(product.id),
      productName: product.name,
      productImage: product.images[0],
      basePrice: product.price,
      quantity,
      selectedOptions: selectedColor ? [{
        optionId: "Color",
        optionName: "Color",
        valueId: selectedColor,
        valueLabel: selectedColor,
        priceDelta: 0,
      }] : [],
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 3000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background text-gray-900 dark:text-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />
        
        {/* Breadcrumb - Standardized */}
        <nav className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400 mt-6 mb-6">
          <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/products" className="hover:text-brand-primary transition-colors">{product.category}</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-900 dark:text-gray-200 truncate">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-50 dark:bg-muted rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800/50">
              <Image 
                src={product.images[0]} 
                alt={product.name} 
                fill 
                className="object-cover" 
                priority
              />
              {product.badge && (
                <div className="absolute top-4 left-4 z-20">
                  <Badge className="bg-brand-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-none shadow-sm">
                    {product.badge}
                  </Badge>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-3">
               <div className="relative aspect-square bg-gray-50 dark:bg-muted rounded-xl overflow-hidden border-2 border-brand-primary shadow-sm">
                <Image src={product.images[0]} alt="thumbnail" fill className="object-cover" />
               </div>
               <div className="relative aspect-square bg-gray-50 dark:bg-muted rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800/50">
                <Image src={product.images[1] || product.images[0]} alt="thumbnail" fill className="object-cover" />
               </div>
            </div>
          </div>

          {/* Right Column - Product Info */}
          <div className="flex flex-col">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 rounded border border-amber-100 dark:border-amber-900/10">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-1" />
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">{product.rating}</span>
                </div>
                <span className="text-xs text-gray-400">{product.reviews} reviews</span>
              </div>
              
              <h1 className="text-2xl font-bold leading-tight mb-3 text-gray-900 dark:text-gray-100">
                {product.name}
              </h1>

              {/* Price section */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-2xl font-bold text-brand-primary">
                  {formatMMK(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-gray-400 line-through">{formatMMK(product.originalPrice)}</span>
                )}
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                {product.description}
              </p>
            </div>

            <Separator className="mb-6 bg-gray-50 dark:bg-gray-800" />

            {/* Options */}
            {product.options && product.options.length > 0 && product.options.map((option) => (
              <div key={option.name} className="mb-5">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">{option.name}</h3>
                <div className="flex gap-2 flex-wrap">
                  {option.choices.map((choice) => (
                    <button
                      key={choice}
                      onClick={() => setSelectedColor(choice)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200",
                        selectedColor === choice
                          ? "border-brand-primary bg-brand-primary/5 text-brand-primary"
                          : "border-gray-100 dark:border-gray-800 text-gray-500 hover:border-gray-300"
                      )}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-auto space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-gray-50 dark:bg-muted/30 rounded-lg p-0.5 border border-gray-100 dark:border-gray-800">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-md" 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-xs font-bold">{quantity}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-md" 
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Total: <span className="text-gray-900 dark:text-gray-100 ml-1">{formatMMK(product.price * quantity)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  size="lg" 
                  className={cn(
                    "flex-1 rounded-xl font-bold h-11 text-sm gap-2 transition-all",
                    isAdded ? "bg-emerald-500" : "bg-brand-primary hover:bg-brand-dark"
                  )} 
                  onClick={handleAddToCart}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-4 w-4" /> Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> Add to Cart
                    </>
                  )}
                </Button>
                
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-11 w-11 border-gray-100 dark:border-gray-800"
                >
                  <Heart className="h-4 w-4" />
                </Button>
              </div>

              {/* Extra info/Trust */}
              <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest pt-2">
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-brand-primary" /> Free Shipping
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" /> Verified Product
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

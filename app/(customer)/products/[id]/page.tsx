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
  Loader2,
  Check,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { BackButton } from "@/components/shared/back-button";
import { formatMMK } from "@/lib/utils/format";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { useProduct } from "@/lib/api/hooks";

interface SelectedOption {
  optionName: string;
  valueId: string;
  valueLabel: string;
  priceDelta: number;
}

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { data: product, isLoading, isError, error } = useProduct(id);

  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, SelectedOption>>({});
  const [isAdded, setIsAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  // Default select first values when product loads
  useEffect(() => {
    if (product?.options && product.options.length > 0) {
      const initialSelections: Record<string, SelectedOption> = {};
      product.options.forEach((opt) => {
        if (opt.values && opt.values.length > 0) {
          const firstVal = opt.values[0];
          initialSelections[opt.id] = {
            optionName: opt.name,
            valueId: firstVal.id,
            valueLabel: firstVal.label,
            priceDelta: firstVal.priceDelta,
          };
        }
      });
      setSelections(initialSelections);
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
        <p className="text-red-500 font-semibold">
          {error instanceof Error ? error.message : "Could not load product details."}
        </p>
        <Button variant="outline" onClick={() => router.push("/products")}>
          Return to Catalog
        </Button>
      </div>
    );
  }

  // Calculate pricing dynamically
  const basePrice = product.price;
  const priceDeltaSum = Object.values(selections).reduce((acc, s) => acc + s.priceDelta, 0);
  const unitPrice = basePrice + priceDeltaSum;
  const totalPrice = unitPrice * quantity;

  const handleOptionSelect = (optionId: string, optionName: string, value: any) => {
    setSelections((prev) => ({
      ...prev,
      [optionId]: {
        optionName,
        valueId: value.id,
        valueLabel: value.label,
        priceDelta: value.priceDelta,
      },
    }));
  };

  const handleAddToCart = () => {
    const selectedOptionsList = Object.entries(selections).map(([optionId, sel]) => ({
      optionId,
      optionName: sel.optionName,
      valueId: sel.valueId,
      valueLabel: sel.valueLabel,
      priceDelta: sel.priceDelta,
    }));

    addItem({
      productId: product.id,
      productName: product.name,
      productImage: product.images[0]?.url || "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
      basePrice: product.price,
      quantity,
      selectedOptions: selectedOptionsList,
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const mainImageUrl = product.images[selectedImageIndex]?.url || "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80";

  return (
    <div className="min-h-screen bg-white dark:bg-background text-gray-900 dark:text-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        {/* Breadcrumb - Standardized */}
        <nav className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400 mt-6 mb-6">
          <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/products" className="hover:text-brand-primary transition-colors">
            {product.category?.name || "Catalog"}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-900 dark:text-gray-200 truncate">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-50 dark:bg-muted rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800/50">
              <Image
                src={mainImageUrl}
                alt={product.name}
                fill
                className="object-cover animate-fade-in"
                priority
              />
              {!product.isAvailable && (
                <div className="absolute top-4 left-4 z-20">
                  <Badge className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-none shadow-sm">
                    Out of Stock
                  </Badge>
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={cn(
                      "relative aspect-square bg-gray-50 dark:bg-muted rounded-xl overflow-hidden border-2 transition-all duration-200",
                      selectedImageIndex === idx
                        ? "border-brand-primary shadow-sm"
                        : "border-gray-100 dark:border-gray-800/50 hover:border-gray-300"
                    )}
                  >
                    <Image src={img.url} alt="thumbnail" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Product Info */}
          <div className="flex flex-col">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 rounded border border-amber-100 dark:border-amber-900/10">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-1" />
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">4.8</span>
                </div>
                <span className="text-xs text-gray-400">120 reviews</span>
              </div>

              <h1 className="text-2xl font-bold leading-tight mb-3 text-gray-900 dark:text-gray-100">
                {product.name}
              </h1>

              {/* Price section */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-2xl font-bold text-brand-primary">
                  {formatMMK(unitPrice)}
                </span>
                {priceDeltaSum > 0 && (
                  <span className="text-xs text-gray-400 font-medium">
                    (Base: {formatMMK(basePrice)})
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                {product.description}
              </p>
            </div>

            <Separator className="mb-6 bg-gray-50 dark:bg-gray-800" />

            {/* Dynamic Options */}
            {product.options && product.options.length > 0 && product.options.map((option) => (
              <div key={option.id} className="mb-5">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">
                  {option.name}
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {option.values && option.values.map((val) => {
                    const isSelected = selections[option.id]?.valueId === val.id;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        onClick={() => handleOptionSelect(option.id, option.name, val)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 flex items-center gap-1",
                          isSelected
                            ? "border-brand-primary bg-brand-primary/5 text-brand-primary"
                            : "border-gray-100 dark:border-gray-800 text-gray-500 hover:border-gray-300"
                        )}
                      >
                        {val.label}
                        {val.priceDelta > 0 && (
                          <span className="text-[9px] opacity-75">
                            (+{formatMMK(val.priceDelta)})
                          </span>
                        )}
                      </button>
                    );
                  })}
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
                  Total: <span className="text-gray-900 dark:text-gray-100 ml-1">{formatMMK(totalPrice)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  size="lg"
                  disabled={!product.isAvailable}
                  className={cn(
                    "flex-1 rounded-xl font-bold h-11 text-sm gap-2 transition-all",
                    isAdded ? "bg-emerald-500 hover:bg-emerald-600" : "bg-brand-primary hover:bg-brand-dark"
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

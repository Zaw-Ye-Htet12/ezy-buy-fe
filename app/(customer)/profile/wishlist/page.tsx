"use client";

import { BackButton } from "@/components/shared/back-button";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/EmptyState";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const items: any[] = []; // Currently mocked as empty

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />
        <h1 className="text-2xl font-bold tracking-tight mb-6 mt-4">My Wishlist</h1>

        {items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save items you like to your wishlist so you can easily find them later."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

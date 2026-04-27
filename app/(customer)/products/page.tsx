"use client";

import { useState } from "react";
import { ProductCard, type ProductType } from "@/components/shared/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Filter, SlidersHorizontal, Search, X } from "lucide-react";
import { BackButton } from "@/components/shared/back-button";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";

/* ─── Mock Data ──────────────────────────────── */
const ALL_PRODUCTS: ProductType[] = [
  { id: 1, name: "Organic Whole Milk 1L", price: 5000, rating: 4.8, reviews: 124, image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80", category: "Groceries" },
  { id: 2, name: "Wireless Headphones Pro Active Noise Cancelling", price: 249000, originalPrice: 299000, rating: 4.9, reviews: 892, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80", badge: "Sale", category: "Electronics" },
  { id: 3, name: "Premium Pima Cotton T-Shirt Everyday Fit", price: 28000, rating: 4.5, reviews: 67, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80", category: "Apparel" },
  { id: 4, name: "Antibacterial Hand Wash 500ml", price: 3500, rating: 4.3, reviews: 210, image: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=600&q=80", category: "Essentials" },
  { id: 5, name: "Minimalist Ceramic Mug Set (Set of 4)", price: 34000, rating: 4.7, reviews: 56, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80", badge: "New Arrival", category: "Home & Living" },
  { id: 6, name: "65W USB-C Fast Charger with GaN Technology", price: 39900, originalPrice: 49900, rating: 4.6, reviews: 340, image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80", badge: "-20%", category: "Electronics" },
  { id: 7, name: "Premium Non-Slip Yoga Mat 6mm", price: 24900, originalPrice: 39900, rating: 4.4, reviews: 88, image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=600&q=80", badge: "-38%", category: "Fitness" },
  { id: 8, name: "Vacuum Insulated Stainless Steel Water Bottle 1L", price: 18900, originalPrice: 29900, rating: 4.8, reviews: 451, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80", badge: "-36%", category: "Essentials" },
  { id: 9, name: "Vintage Canvas Travel Backpack Large", price: 45000, originalPrice: 69000, rating: 4.5, reviews: 132, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80", badge: "-35%", category: "Accessories" },
  { id: 10, name: "Classic Polarized Aviator Sunglasses UV400", price: 32000, originalPrice: 55000, rating: 4.3, reviews: 78, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80", badge: "-42%", category: "Apparel" },
];

const CATEGORIES = ["All", "Groceries", "Electronics", "Apparel", "Essentials", "Home & Living", "Fitness", "Accessories", "Beauty"];

function ProductsContent() {
  const params = useSearchParams();
  const router = useRouter();
  
  const initialSearch = params?.get("search") || "";
  const initialCategoryParam = params?.get("category") || "All";
  const formattedCategory = initialCategoryParam === "All" 
    ? "All" 
    : initialCategoryParam.charAt(0).toUpperCase() + initialCategoryParam.slice(1);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(formattedCategory);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (params?.get("category")) {
      const cat = params.get("category")!;
      setSelectedCategory(cat.charAt(0).toUpperCase() + cat.slice(1));
    }
    if (params?.get("search")) {
      setSearchQuery(params.get("search")!);
    }
  }, [params]);

  // Filter products
  const filteredProducts = ALL_PRODUCTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-transparent py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BackButton />
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">All Products</h1>
            <p className="text-xs text-gray-500 font-medium mt-1">Showing {filteredProducts.length} results</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-xl h-10 bg-white dark:bg-muted text-sm border-gray-100 dark:border-gray-800"
              />
            </div>
            <Button 
              variant="outline" 
              size="sm"
              className="lg:hidden h-10 rounded-xl px-4 border-gray-100 dark:border-gray-800"
              onClick={() => setIsMobileFiltersOpen(true)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar Filters (Desktop) */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="bg-white dark:bg-card border border-gray-100 dark:border-gray-800 rounded-xl p-5 sticky top-24">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-gray-100 mb-5 text-sm">
                <SlidersHorizontal className="h-4 w-4 text-brand-primary" />
                Filters
              </div>
              
              <div className="mb-6">
                <h3 className="text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider">Categories</h3>
                <div className="flex flex-col gap-1">
                  {CATEGORIES.map(category => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`text-left px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        selectedCategory === category 
                          ? "bg-brand-primary/10 text-brand-primary font-semibold" 
                          : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider">Sort By</h3>
                <div className="flex flex-col gap-1">
                  {['Recommended', 'Newest', 'Price: Low to High', 'Price: High to Low'].map(sort => (
                    <button
                      key={sort}
                      className="text-left px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 transition-all"
                    >
                      {sort}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Filters Overlay */}
          {isMobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)} />
              <div className="relative bg-white dark:bg-card w-72 h-full overflow-y-auto p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <SlidersHorizontal className="h-4 w-4 text-brand-primary" /> Filters
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-lg" onClick={() => setIsMobileFiltersOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="mb-6">
                  <h3 className="text-[10px] font-bold text-gray-400 mb-4 uppercase tracking-wider">Categories</h3>
                  <div className="flex flex-col gap-1.5">
                    {CATEGORIES.map(category => (
                      <button
                        key={category}
                        onClick={() => {
                          setSelectedCategory(category);
                          setIsMobileFiltersOpen(false);
                        }}
                        className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          selectedCategory === category 
                            ? "bg-brand-primary text-white" 
                            : "bg-gray-50 text-gray-700 dark:bg-gray-800"
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div className="lg:col-span-3">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-card rounded-2xl border border-gray-50 dark:border-gray-800">
                <div className="h-16 w-16 bg-gray-50 dark:bg-muted rounded-full flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">No products found</h3>
                <p className="text-xs text-gray-500 font-medium max-w-xs mb-6 px-4">We couldn't find anything matching your search. Try adjusting the filters.</p>
                <Button 
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }} 
                  className="rounded-xl px-6 font-semibold"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading catalog...</div>}>
      <ProductsContent />
    </Suspense>
  );
}

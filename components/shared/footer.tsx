import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-50 dark:bg-background border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-8">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="text-xl font-bold tracking-tight text-brand-primary flex items-center gap-2 mb-4">
              <div className="h-7 w-7 rounded-lg bg-brand-primary text-white flex items-center justify-center">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <span>EzyBuy</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm mb-6">
              Your one-stop destination for everything you need. Quality products, seamless experience, and fast delivery to your door.
            </p>
            <div className="flex gap-4">
              <div className="h-10 w-10 bg-gray-200 dark:bg-gray-800 rounded-full hover:bg-brand-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer text-gray-500" />
              <div className="h-10 w-10 bg-gray-200 dark:bg-gray-800 rounded-full hover:bg-brand-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer text-gray-500" />
              <div className="h-10 w-10 bg-gray-200 dark:bg-gray-800 rounded-full hover:bg-brand-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer text-gray-500" />
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-bold mb-4 text-gray-900 dark:text-gray-100 uppercase tracking-wider">Shop</h4>
            <ul className="space-y-3 text-sm font-medium text-gray-500">
              <li><Link href="/products" className="hover:text-brand-primary transition-colors">All Products</Link></li>
              <li><Link href="/#new-arrivals" className="hover:text-brand-primary transition-colors">New Arrivals</Link></li>
              <li><Link href="/#best-sellers" className="hover:text-brand-primary transition-colors">Best Sellers</Link></li>
              <li><Link href="/#deals" className="hover:text-brand-primary transition-colors">Deals</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold mb-4 text-gray-900 dark:text-gray-100 uppercase tracking-wider">Account</h4>
            <ul className="space-y-3 text-sm font-medium text-gray-500">
              <li><Link href="/profile" className="hover:text-brand-primary transition-colors">My Profile</Link></li>
              <li><Link href="/orders" className="hover:text-brand-primary transition-colors">Order History</Link></li>
              <li><Link href="/profile/wishlist" className="hover:text-brand-primary transition-colors">Wishlist</Link></li>
              <li><Link href="/profile/addresses" className="hover:text-brand-primary transition-colors">Addresses</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold mb-4 text-gray-900 dark:text-gray-100 uppercase tracking-wider">Company</h4>
            <ul className="space-y-3 text-sm font-medium text-gray-500">
              <li><Link href="/about" className="hover:text-brand-primary transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-primary transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-brand-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-brand-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-200 dark:border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 font-medium">© 2026 EzyBuy Store. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400">SECURE CHECKOUT</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <div className="absolute top-8 left-8 z-10 hidden md:block">
        <Link 
          href="/" 
          className="flex items-center text-sm font-medium text-muted-foreground hover:text-brand-primary transition-colors group"
        >
          <ChevronLeft className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" />
          Back to store
        </Link>
      </div>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}

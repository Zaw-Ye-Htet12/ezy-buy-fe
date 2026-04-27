"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BackButtonProps {
  className?: string;
  label?: string;
}

export function BackButton({ className, label = "Go Back" }: BackButtonProps) {
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "group flex items-center gap-2 text-muted-foreground hover:text-brand-primary h-auto p-0 hover:bg-transparent mb-4",
        className
      )}
      onClick={() => router.back()}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 dark:bg-muted group-hover:bg-brand-primary group-hover:text-white transition-all">
        <ArrowLeft className="h-4 w-4" />
      </div>
      <span className="text-sm font-semibold">{label}</span>
    </Button>
  );
}

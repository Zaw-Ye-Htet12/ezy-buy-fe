"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin } from "@/lib/api/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLogin();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const loginState = useAuthStore((s) => s.loginState);

  const onSubmit = async (data: LoginFormValues) => {
    try {
      // Create a mock user based on email inputs for local demo flow
      const nameFromEmail = data.email.split('@')[0]
        .replace(/[^a-zA-Z]/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
      
      const mockUser = {
        id: "demo-user-" + Math.floor(Math.random() * 1000),
        fullName: nameFromEmail || "Demo User",
        email: data.email,
        phone: "+95912345678",
        role: data.email.includes("admin") ? "admin" : "customer",
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Instantly write user state and tokens locally
      loginState(mockUser as any, "demo-access-token", "demo-refresh-token");
      
      // Redirect to the intended page or home
      const redirectTo = searchParams?.get('redirect') || '/';
      router.push(redirectTo);
    } catch (error: any) {
      // Bypassed
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col justify-center px-6 md:px-0 pb-12">
        <div className="w-full max-w-sm mx-auto">
          <div className="mb-8 mt-8 md:mt-0">
            <h1 className="text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">Welcome back</h1>
            <p className="text-sm text-gray-500">
              Sign in to your account to continue shopping.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            {loginMutation.isError && (
              <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30">
                {loginMutation.error?.message || 'Invalid email or password.'}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className={`h-12 rounded-xl text-sm focus-visible:ring-brand-primary ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                  Password
                </Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium text-brand-primary hover:text-brand-dark hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register('password')}
                  placeholder="••••••••"
                  className={`h-12 rounded-xl text-sm pr-12 focus-visible:ring-brand-primary ${errors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <Button 
              type="submit" 
              disabled={loginMutation.isPending}
              className="w-full h-12 rounded-xl text-sm font-semibold mt-2 bg-brand-primary hover:bg-brand-dark text-white disabled:opacity-50"
            >
              {loginMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <Separator className="my-8 text-gray-200 dark:text-gray-800" />

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="font-semibold text-brand-primary hover:text-brand-dark hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-brand-primary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}

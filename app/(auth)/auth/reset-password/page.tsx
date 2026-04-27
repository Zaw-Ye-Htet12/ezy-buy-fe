"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState, Suspense } from "react";
import { Eye, EyeOff, ArrowRight, Loader2, KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useResetPassword } from "@/lib/api/hooks/useAuth";

const resetPasswordSchema = z.object({
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';
  
  const [showPassword, setShowPassword] = useState(false);
  const resetPasswordMutation = useResetPassword();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordValues) => {
    if (!token) return;
    
    try {
      await resetPasswordMutation.mutateAsync({ 
        token, 
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword
      });
      router.push('/auth/login?reset=true');
    } catch (error) {
      // Error handled by global handler
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-bold text-red-600 mb-2">Invalid or Missing Token</h2>
        <p className="text-sm text-muted-foreground mb-6">
          The password reset link appears to be invalid or has expired.
        </p>
        <Link href="/auth/forgot-password">
          <Button variant="outline" className="h-10 rounded-xl">Request new link</Button>
        </Link>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      {resetPasswordMutation.isError && (
        <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30">
          {resetPasswordMutation.error?.message || 'Failed to reset password.'}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="newPassword" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          New Password
        </Label>
        <div className="relative">
          <Input
            id="newPassword"
            type={showPassword ? "text" : "password"}
            {...register('newPassword')}
            placeholder="At least 8 characters"
            className={`h-12 rounded-xl text-sm pr-12 ${errors.newPassword ? 'border-red-500' : ''}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.newPassword ? (
          <p className="text-xs text-red-500">{errors.newPassword.message}</p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            Must contain at least 8 characters with a number and uppercase letter.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Confirm Password
        </Label>
        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          {...register('confirmPassword')}
          placeholder="Repeat new password"
          className={`h-12 rounded-xl text-sm ${errors.confirmPassword ? 'border-red-500' : ''}`}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
        )}
      </div>

      <Button 
        type="submit" 
        disabled={resetPasswordMutation.isPending}
        className="w-full h-12 rounded-xl text-sm font-semibold mt-2 disabled:opacity-50"
      >
        {resetPasswordMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            Reset Password
            <ArrowRight className="h-4 w-4 ml-2" />
          </>
        )}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col justify-center px-6 md:px-0 pb-20">
        <div className="w-full max-w-sm mx-auto">
          {/* Icon */}
          <div className="mx-auto mb-6 h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <KeyRound className="h-6 w-6 text-primary" />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-1">Set new password</h1>
            <p className="text-sm text-muted-foreground max-w-[260px] mx-auto leading-relaxed">
              Your new password must be different from previously used passwords.
            </p>
          </div>

          <Suspense fallback={<div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-brand-primary" /></div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

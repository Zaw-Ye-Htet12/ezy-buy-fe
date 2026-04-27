"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useForgotPassword } from "@/lib/api/hooks/useAuth";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const forgotPasswordMutation = useForgotPassword();
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordValues) => {
    try {
      await forgotPasswordMutation.mutateAsync(data.email);
      setIsSuccess(true);
    } catch (error) {
      // Error handled by global handler, but we keep the isSuccess false
    }
  };
  return (
    <div className="flex flex-col min-h-screen">


      {/* ── Form ──────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center px-6 md:px-0 pb-20">
        <div className="w-full max-w-sm mx-auto">
        {/* Icon */}
        <div className="mx-auto mb-6 h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Mail className="h-6 w-6 text-primary" />
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-1">Forgot password?</h1>
          <p className="text-sm text-muted-foreground max-w-[260px] mx-auto leading-relaxed">
            No worries. Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {isSuccess ? (
          <div className="text-center bg-green-50 dark:bg-green-950/20 p-6 rounded-2xl border border-green-100 dark:border-green-900/30">
            <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-green-700 dark:text-green-400 mb-2">Check your inbox</h2>
            <p className="text-sm text-green-600 dark:text-green-500">
              We&apos;ve sent a password reset link to your email.
            </p>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            {forgotPasswordMutation.isError && (
              <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30">
                {forgotPasswordMutation.error?.message || 'Failed to send reset link.'}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className={`h-12 rounded-xl text-sm ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <Button 
              type="submit" 
              disabled={forgotPasswordMutation.isPending}
              className="w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              {forgotPasswordMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Send Reset Link
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-muted-foreground mt-8">
          Remember your password?{" "}
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Back to login
          </Link>
        </p>
        </div> {/* end max-w-sm */}
      </div>
    </div>
  );
}

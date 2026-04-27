"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVerifyEmail } from "@/lib/api/hooks/useAuth";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';
  
  const verifyMutation = useVerifyEmail();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    // Call verify mutation once
    verifyMutation.mutateAsync(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
    
    // We only want to run this once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="w-full max-w-sm mx-auto text-center">
      {status === 'verifying' && (
        <div className="py-12 flex flex-col items-center">
          <Loader2 className="h-12 w-12 text-brand-primary animate-spin mb-4" />
          <h1 className="text-xl font-bold mb-2">Verifying your email</h1>
          <p className="text-sm text-muted-foreground">
            Please wait a moment while we verify your email address...
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="py-12 flex flex-col items-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Email Verified!</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Your email address has been successfully verified. You can now access all features of your account.
          </p>
          <Link href="/auth/login">
            <Button className="h-12 px-8 rounded-xl font-semibold">
              Continue to Login
            </Button>
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="py-12 flex flex-col items-center">
          <XCircle className="h-16 w-16 text-red-500 mb-4" />
          <h1 className="text-xl font-bold mb-2">Verification Failed</h1>
          <p className="text-sm text-muted-foreground mb-8 max-w-[280px]">
            The verification link is invalid or has expired. Please request a new link or try again.
          </p>
          <Link href="/auth/login">
            <Button variant="outline" className="h-12 px-8 rounded-xl font-semibold">
              Return to Login
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col justify-center px-6 md:px-0 pb-20">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-brand-primary animate-spin mb-4" />
            <h1 className="text-xl font-bold">Loading...</h1>
          </div>
        }>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}

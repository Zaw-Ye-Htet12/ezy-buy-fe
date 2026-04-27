'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, XCircle, AlertTriangle } from 'lucide-react';

interface CancelOrderDialogProps {
  orderNumber: string;
  isPending: boolean;
  onConfirm: () => void;
}

/**
 * Confirmation dialog for cancelling an order.
 * PRD §7.5: "Cancel button visible only when status is pending or pending_payment_verification."
 */
export function CancelOrderDialog({
  orderNumber,
  isPending,
  onConfirm,
}: CancelOrderDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirm = () => {
    onConfirm();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="w-full h-11 rounded-xl text-sm font-semibold border-red-200 dark:border-red-900/30 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-700"
          />
        }
      >
        <XCircle className="h-4 w-4 mr-2" />
        Cancel Order
      </DialogTrigger>

      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader className="text-center sm:text-left">
          <div className="mx-auto sm:mx-0 h-12 w-12 rounded-2xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center mb-3">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <DialogTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Cancel Order?
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 leading-relaxed mt-2">
            Are you sure you want to cancel order{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              {orderNumber}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex gap-3 sm:flex-row mt-4">
          <Button
            variant="outline"
            className="flex-1 h-11 rounded-xl font-semibold"
            onClick={() => setIsOpen(false)}
            disabled={isPending}
          >
            Keep Order
          </Button>
          <Button
            variant="destructive"
            className="flex-1 h-11 rounded-xl font-semibold"
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Cancelling…
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Yes, Cancel
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

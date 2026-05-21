export const formatMMK = (amount: number): string =>
  new Intl.NumberFormat("en-US").format(amount) + " MMK";

export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const getOrderStatusConfig = (status: string) => {
  const config: Record<string, { label: string; color: string; bgColor: string }> = {
    pending: { label: 'Pending', color: 'text-amber-600', bgColor: 'bg-amber-50' },
    pending_payment_verification: { label: 'Verifying Payment', color: 'text-blue-600', bgColor: 'bg-blue-50' },
    confirmed: { label: 'Confirmed', color: 'text-green-600', bgColor: 'bg-green-50' },
    preparing: { label: 'Preparing', color: 'text-orange-600', bgColor: 'bg-orange-50' },
    ready: { label: 'Ready for Pickup', color: 'text-teal-600', bgColor: 'bg-teal-50' },
    out_for_delivery: { label: 'Out for Delivery', color: 'text-purple-600', bgColor: 'bg-purple-50' },
    delivered: { label: 'Delivered', color: 'text-green-700', bgColor: 'bg-green-50' },
    cancelled: { label: 'Cancelled', color: 'text-red-600', bgColor: 'bg-red-50' },
  };
  return config[status] || { label: status, color: 'text-gray-600', bgColor: 'bg-gray-50' };
};

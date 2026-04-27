'use client';

import { useRouter } from 'next/navigation';
import { ProductForm, type ProductFormValues } from '@/components/admin/ProductForm';
import { useCreateProduct } from '@/lib/api/hooks/useAdmin';
import { useCategories } from '@/lib/api/hooks';
import { Loader2 } from 'lucide-react';
import { BackButton } from '@/components/shared/back-button';

export default function NewProductPage() {
  const router = useRouter();
  const createProduct = useCreateProduct();
  const { data: categories = [], isLoading: isLoadingCats } = useCategories();

  const handleSubmit = async (data: ProductFormValues, imageFile: File | null) => {
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify(data));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await createProduct.mutateAsync(formData);
      router.push('/admin/products');
    } catch {
      // Allow global layout or specific error boundary to catch/toast the error
    }
  };

  if (isLoadingCats) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackButton />
      <div className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Add New Product</h1>
        <p className="text-sm text-gray-500 mt-0.5">Create a new product listing in your catalog.</p>
      </div>

      <ProductForm
        categories={categories}
        onSubmit={handleSubmit}
        isLoading={createProduct.isPending}
      />
    </div>
  );
}

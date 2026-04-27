'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, type UseFormReturn, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, Trash2, Image as ImageIcon, X } from 'lucide-react';
import type { Product, Category } from '@/lib/types/api';

// ─── Zod Schema ─────────────────────────────────────────────────────────────

const optionValueSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  priceDelta: z.number().default(0),
});

const optionSchema = z.object({
  name: z.string().min(1, 'Option name is required'),
  values: z.array(optionValueSchema).min(1, 'At least one value is required'),
});

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().default(''),
  price: z.number().min(0, 'Price must be non-negative'),
  categoryId: z.string().min(1, 'Category is required'),
  isAvailable: z.boolean().default(true),
  options: z.array(optionSchema).default([]),
});

/**
 * Zod 4 distinguishes input (pre-parse) from output (post-parse).
 * Fields with `.default()` are optional in input but required in output.
 *   - ProductFormInput  → what the HTML form fields hold (some fields optional)
 *   - ProductFormValues → what `onSubmit` receives after Zod validation (all required)
 */
export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormValues = z.output<typeof productSchema>;

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Builds the form default values from an optional Product entity. */
function buildFormDefaults(data?: Product): ProductFormInput {
  return {
    name: data?.name ?? '',
    description: data?.description ?? '',
    price: data?.price ?? 0,
    categoryId: data?.categoryId ?? '',
    isAvailable: data?.isAvailable ?? true,
    options: data?.options?.map(opt => ({
      name: opt.name,
      values: opt.values.map(val => ({
        label: val.label,
        priceDelta: val.priceDelta,
      })),
    })) ?? [],
  };
}

// ─── Component Types ────────────────────────────────────────────────────────

type ProductFormReturn = UseFormReturn<ProductFormInput, unknown, ProductFormValues>;

interface ProductFormProps {
  initialData?: Product;
  categories: Category[];
  onSubmit: (data: ProductFormValues, imageFile: File | null) => Promise<void>;
  isLoading: boolean;
  isEditMode?: boolean;
}

// ─── ProductForm ────────────────────────────────────────────────────────────

export function ProductForm({
  initialData,
  categories,
  onSubmit,
  isLoading,
  isEditMode = false,
}: ProductFormProps) {
  const router = useRouter();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialData?.images?.[0]?.url || null
  );
  const blobUrlRef = useRef<string | null>(null);

  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: buildFormDefaults(initialData),
  });

  // Reset form and preview when initialData changes (e.g. navigating between edit pages)
  useEffect(() => {
    if (initialData) {
      form.reset(buildFormDefaults(initialData));
      setPreviewUrl(initialData.images?.[0]?.url || null);
    }
  }, [initialData, form]);

  const { fields: optionFields, append: appendOption, remove: removeOption } = useFieldArray({
    control: form.control,
    name: 'options',
  });

  // ── Image Handlers (ref-based blob cleanup) ──────────────────────────────

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      const url = URL.createObjectURL(file);
      blobUrlRef.current = url;
      setImageFile(file);
      setPreviewUrl(url);
    }
  }, []);

  const handleRemoveImage = useCallback(() => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    blobUrlRef.current = null;
    setImageFile(null);
    setPreviewUrl(null);
  }, []);

  // Cleanup blob URL on unmount only
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  // ── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit: SubmitHandler<ProductFormValues> = async (data) => {
    await onSubmit(data, imageFile);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8 max-w-4xl pb-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column - Main Details */}
        <div className="md:col-span-2 space-y-6">
          <Card className="p-6 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl space-y-6">
            <div>
              <Label className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2 block">
                Basic Info
              </Label>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-semibold">Product Name</Label>
                  <Input
                    id="name"
                    {...form.register('name')}
                    placeholder="e.g. Signature Iced Latte"
                    className={`mt-1.5 rounded-xl border-gray-200 dark:border-gray-800 ${
                      form.formState.errors.name ? 'border-red-500' : ''
                    }`}
                  />
                  {form.formState.errors.name && (
                    <p className="text-xs text-red-500 mt-1.5 font-medium">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-semibold">Description</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    placeholder="Describe the product..."
                    className="mt-1.5 rounded-xl border-gray-200 dark:border-gray-800 min-h-[120px] resize-y"
                  />
                  {form.formState.errors.description && (
                    <p className="text-xs text-red-500 mt-1.5 font-medium">{form.formState.errors.description.message}</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="h-px bg-gray-100 dark:bg-gray-800" />
            
            <div>
               <Label className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-4 block">Pricing & Organization</Label>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="price" className="text-sm font-semibold">Base Price (MMK)</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      {...form.register('price', { valueAsNumber: true })}
                      className={`mt-1.5 rounded-xl border-gray-200 dark:border-gray-800 ${
                        form.formState.errors.price ? 'border-red-500' : ''
                      }`}
                    />
                    {form.formState.errors.price && (
                      <p className="text-xs text-red-500 mt-1.5 font-medium">{form.formState.errors.price.message}</p>
                    )}
                 </div>
                 <div>
                    <Label htmlFor="categoryId" className="text-sm font-semibold">Category</Label>
                     <select
                        id="categoryId"
                        {...form.register('categoryId')}
                        className={`mt-1.5 flex h-9 w-full rounded-xl border bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
                          form.formState.errors.categoryId ? 'border-red-500 border-2' : 'border-input'
                        }`}
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {form.formState.errors.categoryId && (
                        <p className="text-xs text-red-500 mt-1.5 font-medium">{form.formState.errors.categoryId.message}</p>
                      )}
                 </div>
               </div>
            </div>
          </Card>

          {/* Options / Variations */}
          <Card className="p-6 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="text-gray-500 font-bold uppercase tracking-widest text-xs block">
                  Product Options
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">e.g. Size, Add-ons, Sweetness Level</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => appendOption({ name: '', values: [{ label: '', priceDelta: 0 }] })}
                className="rounded-lg text-xs font-bold border-brand-primary text-brand-primary hover:bg-brand-primary/10"
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Option
              </Button>
            </div>

            <div className="space-y-6 mt-6">
              {optionFields.map((field, index) => (
                <div key={field.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-muted/10 relative">
                   <div className="absolute top-4 right-4">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-red-500"
                        onClick={() => removeOption(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                   </div>
                   
                   <div className="max-w-[70%] mb-4">
                      <Label className="text-xs font-semibold">Option Group Name</Label>
                      <Input
                        {...form.register(`options.${index}.name` as const)}
                        placeholder="e.g. Size"
                        className={`mt-1 h-9 rounded-lg ${
                          form.formState.errors.options?.[index]?.name ? 'border-red-500' : ''
                        }`}
                      />
                      {form.formState.errors.options?.[index]?.name && (
                        <p className="text-[10px] text-red-500 mt-1">{form.formState.errors.options[index].name?.message}</p>
                      )}
                   </div>

                   <div className="space-y-3 pl-4 border-l-2 border-brand-primary/20">
                      <Label className="text-xs font-semibold text-gray-500">Choices</Label>
                      <OptionValuesField form={form} nestIndex={index} />
                      {form.formState.errors.options?.[index]?.values?.root && (
                        <p className="text-[10px] text-red-500 mt-1">{form.formState.errors.options[index].values.root?.message}</p>
                      )}
                   </div>
                </div>
              ))}
              {optionFields.length === 0 && (
                <div className="text-center p-8 border border-dashed rounded-xl border-gray-200 dark:border-gray-800">
                  <p className="text-sm text-gray-500 font-medium">No options added yet.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column - Media & Status */}
        <div className="space-y-6">
          <Card className="p-6 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
            <Label className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-4 block">
               Product Image
            </Label>
            
            <div className="relative border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden group bg-gray-50 dark:bg-muted/30 aspect-square flex flex-col items-center justify-center transition-colors hover:border-brand-primary/50">
               {previewUrl ? (
                 <>
                   <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button type="button" variant="destructive" size="sm" onClick={handleRemoveImage} className="font-bold rounded-lg h-8">
                        <X className="h-4 w-4 mr-1" /> Remove
                      </Button>
                   </div>
                 </>
               ) : (
                 <div className="text-center p-6 pb-8">
                    <div className="h-12 w-12 rounded-full bg-white dark:bg-card border shadow-sm flex items-center justify-center mx-auto mb-3">
                       <ImageIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Click to upload</p>
                    <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">PNG, JPG up to 5MB</p>
                 </div>
               )}
               <input
                 type="file"
                 accept="image/*"
                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                 onChange={handleImageChange}
                 disabled={!!previewUrl}
               />
            </div>
          </Card>

          <Card className="p-6 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
             <Label className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-4 block">
               Status
            </Label>
            <div className="flex items-center justify-between">
               <div>
                  <p className="text-sm font-semibold">Available for sale</p>
                  <p className="text-xs text-gray-500">Toggle to hide this product.</p>
               </div>
               <Controller
                 name="isAvailable"
                 control={form.control}
                 render={({ field }) => (
                   <Switch
                     checked={field.value}
                     onCheckedChange={field.onChange}
                     className="data-[state=checked]:bg-brand-primary"
                   />
                 )}
               />
            </div>
          </Card>
        </div>
      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-background/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-3 z-50">
         <Button 
           type="button" 
           variant="outline" 
           onClick={() => router.back()}
           className="rounded-xl h-10 font-bold border-gray-200 dark:border-gray-800"
           disabled={isLoading}
         >
           Cancel
         </Button>
         <Button
           type="submit"
           className="rounded-xl h-10 font-bold bg-brand-primary hover:bg-brand-dark text-white min-w-[120px]"
           disabled={isLoading}
         >
           {isLoading ? (
             <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...</>
           ) : (
             isEditMode ? 'Update Product' : 'Create Product'
           )}
         </Button>
      </div>
    </form>
  );
}

// ─── Sub-component: Option Values ───────────────────────────────────────────

function OptionValuesField({ form, nestIndex }: { form: ProductFormReturn; nestIndex: number }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: `options.${nestIndex}.values` as const,
  });

  return (
    <div className="space-y-2">
      {fields.map((valField, k) => (
        <div key={valField.id} className="space-y-1">
          <div className="flex gap-2 items-start">
            <div className="flex-1">
               <Input
                 {...form.register(`options.${nestIndex}.values.${k}.label` as const)}
                 placeholder="Choice label (e.g. Large)"
                 className={`h-8 rounded-md text-sm ${
                   form.formState.errors.options?.[nestIndex]?.values?.[k]?.label ? 'border-red-500' : ''
                 }`}
               />
            </div>
            <div className="w-24">
               <Input
                 type="number"
                 {...form.register(`options.${nestIndex}.values.${k}.priceDelta` as const, { valueAsNumber: true })}
                 placeholder="+ Price"
                 className={`h-8 rounded-md text-sm ${
                    form.formState.errors.options?.[nestIndex]?.values?.[k]?.priceDelta ? 'border-red-500' : ''
                 }`}
               />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-red-500 shrink-0"
              onClick={() => remove(k)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {form.formState.errors.options?.[nestIndex]?.values?.[k]?.label && (
             <p className="text-[10px] text-red-500 ml-1">{form.formState.errors.options[nestIndex].values[k].label?.message}</p>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => append({ label: '', priceDelta: 0 })}
        className="text-xs text-brand-primary hover:text-brand-dark font-bold pl-0 hover:bg-transparent"
      >
        <Plus className="h-3 w-3 mr-1" /> Add choice
      </Button>
    </div>
  );
}

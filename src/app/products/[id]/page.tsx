import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProductForm } from '@/components/admin/ProductForm';
import { Product, Category } from '@/lib/supabase/types';

interface EditProductProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [prodRes, catRes] = await Promise.all([
    supabase
      .from('products')
      .select('*, images:product_images(*)')
      .eq('id', id)
      .maybeSingle(),
    supabase.from('categories').select('*').order('name'),
  ]);

  if (!prodRes.data) {
    notFound();
  }

  return (
    <ProductForm
      initialProduct={prodRes.data as Product}
      categories={(catRes.data as Category[]) || []}
    />
  );
}

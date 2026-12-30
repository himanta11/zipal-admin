'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ProductForm } from '@/components/admin/ProductForm';
import { Category } from '@/lib/supabase/types';

export default function NewProductPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const loadCategories = async () => {
      try {
        const timeoutFallback = new Promise<{ data: Category[] | null }>((resolve) =>
          setTimeout(() => resolve({ data: null }), 8000)
        );
        const queryPromise = supabase.from('categories').select('*').order('name');
        const res = await Promise.race([queryPromise, timeoutFallback]);
        if (!cancelled && res.data) {
          setCategories(res.data as Category[]);
        }
      } catch (err) {
        console.warn('Categories load skipped:', err);
      }
    };

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return <ProductForm categories={categories} />;
}

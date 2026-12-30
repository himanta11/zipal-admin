'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Save,
  ArrowLeft,
  Upload,
  Trash2,
  Star,
  CheckCircle,
  AlertCircle,
  Plus,
  Eye,
  ImagePlus,
  Loader2,
  Link2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Product, Category, Collection } from '@/lib/supabase/types';
import { uploadAdminImages } from '@/lib/upload-images';
import { formatMutationError, runAdminMutation } from '@/lib/admin-save';

interface ProductFormProps {
  initialProduct?: Product | null;
  categories: Category[];
  initialCollections?: Collection[];
  initialCollectionIds?: string[];
}

export function ProductForm({
  initialProduct = null,
  categories,
  initialCollections = [],
  initialCollectionIds = [],
}: ProductFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const isEditing = !!initialProduct;

  // Collections / Selection state
  const [collections, setCollections] = useState<Collection[]>(initialCollections);
  const [selectedCollectionIds, setSelectedCollectionIds] = useState<string[]>(initialCollectionIds);

  useEffect(() => {
    let cancelled = false;
    const loadCollections = async () => {
      try {
        const timeoutFallback = <T,>() =>
          new Promise<{ data: T | null }>((resolve) =>
            setTimeout(() => resolve({ data: null }), 8000)
          );

        const colsQuery = supabase
          .from('collections')
          .select('*')
          .order('display_order', { ascending: true });

        const colsRes = await Promise.race([colsQuery, timeoutFallback<Collection[]>()]);
        if (!cancelled && colsRes.data) {
          setCollections(colsRes.data as Collection[]);
        }

        if (initialProduct?.id && initialCollectionIds.length === 0) {
          const mapQuery = supabase
            .from('collection_products')
            .select('collection_id')
            .eq('product_id', initialProduct.id);
          const mapRes = await Promise.race([
            mapQuery,
            timeoutFallback<{ collection_id: string }[]>(),
          ]);
          if (!cancelled && mapRes.data) {
            setSelectedCollectionIds(mapRes.data.map((r: { collection_id: string }) => r.collection_id));
          }
        }
      } catch (err) {
        console.warn('Collections load skipped:', err);
      }
    };

    loadCollections();
    return () => {
      cancelled = true;
    };
  }, [initialProduct?.id]);

  const toggleCollection = (collectionId: string) => {
    setSelectedCollectionIds((prev) =>
      prev.includes(collectionId)
        ? prev.filter((id) => id !== collectionId)
        : [...prev, collectionId]
    );
  };

  // Basic Info
  const [name, setName] = useState(initialProduct?.name || '');
  const [slug, setSlug] = useState(initialProduct?.slug || '');
  const [sku, setSku] = useState(initialProduct?.sku || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.category_id || (categories[0]?.id || ''));

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);
  const [shortDesc, setShortDesc] = useState(initialProduct?.short_description || '');
  const [description, setDescription] = useState(initialProduct?.description || '');

  // Pricing
  const [price, setPrice] = useState<number | string>(initialProduct?.price ?? '');
  const [comparePrice, setComparePrice] = useState<number | string>(initialProduct?.compare_at_price ?? '');
  const [costPrice, setCostPrice] = useState<number | string>(initialProduct?.cost_price ?? '');
  const [taxRate, setTaxRate] = useState<number | string>(initialProduct?.tax_rate ?? 5.0);

  // Inventory
  const [stockQuantity, setStockQuantity] = useState<number | string>(initialProduct?.stock_quantity ?? 10);
  const [lowStockThreshold, setLowStockThreshold] = useState<number | string>(initialProduct?.low_stock_threshold ?? 3);
  const [trackInventory, setTrackInventory] = useState(initialProduct?.track_inventory ?? true);
  const [allowBackorders, setAllowBackorders] = useState(initialProduct?.allow_backorders ?? false);

  // Attributes
  const [material, setMaterial] = useState(initialProduct?.material || '');
  const [origin, setOrigin] = useState(initialProduct?.origin || '');
  const [dimensions, setDimensions] = useState(initialProduct?.dimensions || '');
  const [weightGrams, setWeightGrams] = useState<number | string>(initialProduct?.weight_grams ?? '');
  const [careInstructions, setCareInstructions] = useState(initialProduct?.care_instructions || '');

  // Food specific
  const [isFood, setIsFood] = useState(initialProduct?.is_food ?? false);
  const [ingredients, setIngredients] = useState(initialProduct?.ingredients || '');
  const [netQuantity, setNetQuantity] = useState(initialProduct?.net_quantity || '');
  const [shelfLife, setShelfLife] = useState(initialProduct?.shelf_life || '');
  const [storageInstructions, setStorageInstructions] = useState(initialProduct?.storage_instructions || '');
  const [allergens, setAllergens] = useState(initialProduct?.allergens || '');
  const [fssaiLicNo, setFssaiLicNo] = useState(initialProduct?.fssai_lic_no || '');

  // SEO & Features
  const [seoTitle, setSeoTitle] = useState(initialProduct?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(initialProduct?.seo_description || '');
  const [isBestseller, setIsBestseller] = useState(initialProduct?.is_bestseller ?? false);
  const [isNewArrival, setIsNewArrival] = useState(initialProduct?.is_new_arrival ?? false);
  const [isFeatured, setIsFeatured] = useState(initialProduct?.is_featured ?? false);

  // Media URLs & Uploads
  const [images, setImages] = useState<{ image_url: string; is_primary: boolean; alt_text?: string }[]>(
    initialProduct?.images?.map((img) => ({
      image_url: img.image_url,
      is_primary: img.is_primary,
      alt_text: img.alt_text || '',
    })) || []
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(initialProduct?.status || 'published');

  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ text: string; isError?: boolean } | null>(null);

  // Auto-generate slug from name if new
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generated);
    }
  };

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setUploadingImages(true);
    setUploadError(null);

    try {
      const urls = await uploadAdminImages(Array.from(fileList), 'products');
      if (urls.length > 0) {
        setImages((prev) => {
          const hasPrimary = prev.some((img) => img.is_primary);
          const added = urls.map((url, idx) => ({
            image_url: url,
            is_primary: !hasPrimary && idx === 0,
            alt_text: name.trim() || 'Product photo',
          }));
          return [...prev, ...added];
        });
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFilesUpload(e.dataTransfer.files);
  };

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    const isFirst = images.length === 0;
    setImages([...images, { image_url: newImageUrl.trim(), is_primary: isFirst, alt_text: name }]);
    setNewImageUrl('');
    setUploadError(null);
  };

  const setPrimaryImage = (index: number) => {
    setImages(
      images.map((img, idx) => ({
        ...img,
        is_primary: idx === index,
      }))
    );
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    if (updated.length > 0 && !updated.some((i) => i.is_primary)) {
      updated[0].is_primary = true;
    }
    setImages(updated);
  };

  const handleSubmit = async (submitStatus: 'draft' | 'published' | 'archived') => {
    if (!name.trim()) {
      setNotification({ text: 'Product name is required.', isError: true });
      return;
    }
    if (!sku.trim()) {
      setNotification({ text: 'Product SKU is required.', isError: true });
      return;
    }
    if (!price || Number(price) <= 0) {
      setNotification({ text: 'Valid selling price is required.', isError: true });
      return;
    }

    setSaving(true);
    setNotification(null);

    try {
      const payload: any = {
        name: name.trim(),
        slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: sku.trim().toUpperCase(),
        category_id: categoryId || null,
        short_description: shortDesc.trim(),
        description: description.trim(),
        price: Number(price),
        compare_at_price: comparePrice ? Number(comparePrice) : null,
        cost_price: costPrice ? Number(costPrice) : null,
        tax_rate: Number(taxRate || 5.0),
        stock_quantity: Number(stockQuantity || 0),
        low_stock_threshold: Number(lowStockThreshold || 3),
        track_inventory: trackInventory,
        allow_backorders: allowBackorders,
        status: submitStatus,
        is_bestseller: isBestseller,
        is_new_arrival: isNewArrival,
        is_featured: isFeatured,
        material: material.trim(),
        origin: origin.trim(),
        dimensions: dimensions.trim(),
        weight_grams: weightGrams ? Number(weightGrams) : null,
        care_instructions: careInstructions.trim(),
        is_food: isFood,
        ingredients: isFood ? ingredients.trim() : null,
        net_quantity: isFood ? netQuantity.trim() : null,
        shelf_life: isFood ? shelfLife.trim() : null,
        storage_instructions: isFood ? storageInstructions.trim() : null,
        allergens: isFood ? allergens.trim() : null,
        fssai_lic_no: isFood ? fssaiLicNo.trim() : null,
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        updated_at: new Date().toISOString(),
      };

      let productId = initialProduct?.id;

      if (isEditing && productId) {
        await runAdminMutation(
          supabase.from('products').update(payload).eq('id', productId)
        );
      } else {
        const createdRes = await runAdminMutation(
          supabase.from('products').insert(payload).select().single()
        );
        productId = createdRes.data?.id;
        if (!productId) {
          throw new Error('Product was not returned after creation.');
        }
      }

      // Sync Product Images
      if (productId) {
        await runAdminMutation(
          supabase.from('product_images').delete().eq('product_id', productId)
        );

        if (images.length > 0) {
          const imageRows = images.map((img, idx) => ({
            product_id: productId,
            image_url: img.image_url,
            alt_text: img.alt_text || name,
            display_order: idx + 1,
            is_primary: img.is_primary,
          }));

          await runAdminMutation(supabase.from('product_images').insert(imageRows));
        }

        // Sync Collections / Selection mappings
        await runAdminMutation(
          supabase.from('collection_products').delete().eq('product_id', productId)
        );
        if (selectedCollectionIds.length > 0) {
          const collectionRows = selectedCollectionIds.map((colId, idx) => ({
            collection_id: colId,
            product_id: productId,
            display_order: idx + 1,
          }));
          await runAdminMutation(
            supabase.from('collection_products').insert(collectionRows)
          );
        }
      }

      // Record activity log (best-effort)
      try {
        await supabase.from('activity_logs').insert({
          action: isEditing ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
          details: { name: payload.name, sku: payload.sku, status: submitStatus },
        });
      } catch {
        // Ignore audit log failure once product is saved
      }

      setNotification({ text: `Product "${payload.name}" successfully saved as ${submitStatus}!` });

      setTimeout(() => {
        router.push('/products');
      }, 800);
    } catch (err: unknown) {
      const message = formatMutationError(err);
      console.warn('Product save failed:', message);
      setNotification({ text: message, isError: true });
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="p-2 bg-white border border-[#E2E8F0] rounded-lg text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#0F172A]">
              {isEditing ? `Edit: ${initialProduct.name}` : 'Add New Product'}
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Enter verified material provenance, dimensions, pricing, and authentic photography.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('draft')}
            className="px-4 py-2 bg-white border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold rounded-lg hover:bg-[#F8F9FA] disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('published')}
            className="px-5 py-2 bg-[#174C3C] hover:bg-[#10382D] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#C47750]" />
            <span>{saving ? 'Saving...' : 'Publish Product'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-4 text-xs rounded-lg flex items-center justify-between ${
            notification.isError
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <span>{notification.text}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold text-sm"
          >
            &times;
          </button>
        </div>
      )}

      {/* Multi-Section Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Column (Basic Info, Media, Specs) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Basic Information */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              1. Basic Information
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure Muga Silk Mekhela Sador - Sualkuchi Royal Weave"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
                  />
                </div>

                <div>
                  <label className="block text-[#475569] font-semibold mb-1">
                    Stock Keeping Unit (SKU) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ZIP-MUG-001"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] uppercase focus:outline-none focus:border-[#174C3C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Short Editorial Summary
                </label>
                <input
                  type="text"
                  placeholder="One sentence describing craft provenance, fiber purity, or flavor notes."
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Full Product Narrative & Heritage
                </label>
                <textarea
                  rows={5}
                  placeholder="Detailed description of generational weaving technique, origin story, or harvest ritual..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#174C3C]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Media Management */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h2 className="font-serif text-base font-semibold text-[#0F172A]">
                2. Photography & Imagery
              </h2>
              <span className="text-[11px] text-[#64748B]">
                {images.length} {images.length === 1 ? 'photo' : 'photos'}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                multiple
                onChange={(e) => handleFilesUpload(e.target.files)}
                className="hidden"
              />

              {/* Drag & Drop Upload Zone */}
              <div
                onClick={() => !uploadingImages && fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer select-none ${
                  isDragging
                    ? 'border-[#174C3C] bg-[#174C3C]/5 scale-[0.99]'
                    : 'border-[#CBD5E1] bg-[#F8F9FA] hover:border-[#174C3C]/60 hover:bg-[#174C3C]/[0.02]'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="w-11 h-11 rounded-full bg-[#174C3C]/10 text-[#174C3C] flex items-center justify-center">
                    {uploadingImages ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Upload className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {uploadingImages
                        ? 'Uploading product photos...'
                        : 'Click to upload or drag & drop product photos'}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      PNG, JPG, WEBP, AVIF up to 10 MB • Select multiple images at once
                    </p>
                  </div>
                  {!uploadingImages && (
                    <span className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#174C3C] text-white text-[11px] font-semibold">
                      <ImagePlus className="w-3.5 h-3.5" /> Choose Photos
                    </span>
                  )}
                </div>
              </div>

              {uploadError && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Photo Gallery Grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                  {images.map((img, idx) => (
                    <div
                      key={`${img.image_url}-${idx}`}
                      className={`group relative aspect-[4/5] rounded-lg overflow-hidden border-2 bg-[#F8F9FA] ${
                        img.is_primary ? 'border-[#174C3C] ring-2 ring-[#174C3C]/20' : 'border-[#CBD5E1]'
                      }`}
                    >
                      <Image
                        src={img.image_url}
                        alt={img.alt_text || 'Product image'}
                        fill
                        sizes="150px"
                        className="object-cover object-center"
                      />

                      {img.is_primary && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#174C3C] text-white text-[9px] font-bold uppercase rounded">
                          <Star className="w-2.5 h-2.5 fill-current" /> Primary
                        </span>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-1.5 bg-black/65 backdrop-blur-xs flex items-center justify-between text-white">
                        {!img.is_primary ? (
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(idx)}
                            className="text-[10px] font-medium hover:underline"
                          >
                            Set Primary
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-200 font-medium">Cover</span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          title="Remove photo"
                          className="text-red-300 hover:text-red-100 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => !uploadingImages && fileInputRef.current?.click()}
                    className="aspect-[4/5] rounded-lg border-2 border-dashed border-[#CBD5E1] hover:border-[#174C3C] bg-[#F8F9FA] hover:bg-[#174C3C]/[0.03] flex flex-col items-center justify-center gap-1.5 text-[#475569] hover:text-[#174C3C] transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="text-[11px] font-semibold">Add More</span>
                  </button>
                </div>
              )}

              {/* Optional URL Fallback */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowUrlInput((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] hover:text-[#174C3C]"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  {showUrlInput ? 'Hide image URL input' : 'Or add image via URL'}
                </button>

                {showUrlInput && (
                  <div className="flex gap-2 mt-2">
                    <input
                      type="url"
                      placeholder="https://... (Unsplash or Supabase Storage URL)"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addImage();
                        }
                      }}
                      className="flex-1 p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={addImage}
                      className="px-4 py-2.5 bg-[#174C3C] text-white rounded-lg font-semibold uppercase tracking-wider hover:bg-[#10382D]"
                    >
                      Add URL
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Craft Attributes & Authenticity */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              3. Regional Provenance & Specifications
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Place of Origin
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sualkuchi, Assam or Samaguri, Majuli"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Material & Pure Fiber
                </label>
                <input
                  type="text"
                  placeholder="e.g. 100% Pure Certified Assam Muga Silk"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Dimensions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mekhela: 2.45m x 1.0m; Sador: 2.8m x 1.0m"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Weight (Grams)
                </label>
                <input
                  type="number"
                  placeholder="850"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[#475569] font-semibold mb-1">
                  Care & Maintenance Instructions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dry clean only. Wrap in unbleached pure cotton muslin cloth."
                  value={careInstructions}
                  onChange={(e) => setCareInstructions(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Food & Pantry Specifics (Conditional) */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h2 className="font-serif text-base font-semibold text-[#0F172A]">
                4. Food & Pantry Specifications
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#10382D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFood}
                  onChange={(e) => setIsFood(e.target.checked)}
                  className="rounded text-[#174C3C]"
                />
                <span>This is an edible/pantry item</span>
              </label>
            </div>

            {isFood && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-[#475569] font-semibold mb-1">Ingredients</label>
                  <input
                    type="text"
                    placeholder="Fresh Bhut Jolokia, Mustard Oil, Fenugreek, Rock Salt"
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Net Quantity</label>
                  <input
                    type="text"
                    placeholder="250g Jar"
                    value={netQuantity}
                    onChange={(e) => setNetQuantity(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Shelf Life</label>
                  <input
                    type="text"
                    placeholder="12 Months"
                    value={shelfLife}
                    onChange={(e) => setShelfLife(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">Storage Instructions</label>
                  <input
                    type="text"
                    placeholder="Store in cool dry place away from sunlight."
                    value={storageInstructions}
                    onChange={(e) => setStorageInstructions(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#475569] font-semibold mb-1">FSSAI License No.</label>
                  <input
                    type="text"
                    placeholder="10323011000452"
                    value={fssaiLicNo}
                    onChange={(e) => setFssaiLicNo(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar Column (Pricing, Stock, Category, SEO) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Pricing Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Pricing & Taxes
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Selling Price (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="38500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-base text-[#10382D]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Compare-at Price (₹ INR)
                </label>
                <input
                  type="number"
                  placeholder="45000"
                  value={comparePrice}
                  onChange={(e) => setComparePrice(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#475569]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Cost Price (Internal / Restricted)
                </label>
                <input
                  type="number"
                  placeholder="26000"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#475569]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  GST Rate (%)
                </label>
                <input
                  type="number"
                  placeholder="5.0"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#475569]"
                />
              </div>
            </div>
          </div>

          {/* Inventory Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Inventory Control
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Available Quantity in Workshop *
                </label>
                <input
                  type="number"
                  required
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg font-bold text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#475569] font-semibold mb-1">
                  Low Stock Threshold Alert
                </label>
                <input
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#475569]"
                />
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trackInventory}
                    onChange={(e) => setTrackInventory(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Track stock automatically</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowBackorders}
                    onChange={(e) => setAllowBackorders(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Allow backorders when sold out</span>
                </label>
              </div>
            </div>
          </div>

          {/* Organization & Category */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              Category, Collections &amp; Merchandising
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[#475569] font-semibold">
                    Assigned Category
                  </label>
                  <Link href="/categories" className="text-[11px] text-[#174C3C] hover:underline">
                    Manage
                  </Link>
                </div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F9FA] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                >
                  <option value="">Uncategorized (Optional)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    No categories yet.{' '}
                    <Link href="/categories" className="text-[#174C3C] font-medium underline">
                      Create categories
                    </Link>
                  </p>
                )}
              </div>

              {/* Collections / Selection Picker */}
              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="block text-[#475569] font-semibold">
                    Collections / Selection
                  </span>
                  <Link href="/collections" className="text-[11px] text-[#174C3C] hover:underline">
                    Manage
                  </Link>
                </div>
                {collections.length === 0 ? (
                  <p className="text-[11px] text-[#64748B]">
                    No collections created yet.{' '}
                    <Link href="/collections" className="text-[#174C3C] font-medium underline">
                      Create a collection
                    </Link>
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {collections.map((col) => (
                      <label key={col.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                        <input
                          type="checkbox"
                          checked={selectedCollectionIds.includes(col.id)}
                          onChange={() => toggleCollection(col.id)}
                          className="rounded text-[#174C3C]"
                        />
                        <span className="text-[#0F172A] truncate">
                          {col.title || col.slug}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                <span className="block text-[#475569] font-semibold mb-1">
                  Homepage &amp; Storefront Placement
                </span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestseller}
                    onChange={(e) => setIsBestseller(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Feature as Bestseller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Mark as New Arrival</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-[#174C3C]"
                  />
                  <span>Showcase in Curator Highlights</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

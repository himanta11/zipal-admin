'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { uploadAdminImages } from '@/lib/upload-images';

interface SingleImageUploadProps {
  label: string;
  folder: 'categories' | 'collections' | 'homepage';
  value: string;
  onChange: (url: string) => void;
  emptyPrompt?: string;
}

/**
 * Drag-and-drop and file-picker single image uploader for admin category and collection banners.
 */
export function SingleImageUpload({
  label,
  folder,
  value,
  onChange,
  emptyPrompt = 'Click to upload or drag & drop banner image',
}: SingleImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      const urls = await uploadAdminImages([fileList[0]], folder);
      if (urls[0]) {
        onChange(urls[0]);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-2">
      <label className="block text-[#475569] font-semibold">{label}</label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      {value ? (
        <div className="relative h-36 rounded-xl overflow-hidden border border-[#CBD5E1] bg-[#F8F9FA]">
          <Image
            src={value}
            alt={label}
            fill
            sizes="480px"
            className="object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-xs flex items-center justify-between text-white">
            <button
              type="button"
              onClick={() => !uploading && fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/15 hover:bg-white/25 rounded text-[11px] font-medium"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploading ? 'Uploading...' : 'Change Image'}
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onChange('');
              }}
              className="inline-flex items-center gap-1 px-2 py-1 text-red-300 hover:text-red-100 text-[11px]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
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
          className={`rounded-xl border-2 border-dashed p-5 text-center transition-all cursor-pointer select-none ${
            isDragging
              ? 'border-[#174C3C] bg-[#174C3C]/5'
              : 'border-[#CBD5E1] bg-[#F8F9FA] hover:border-[#174C3C]/60'
          }`}
        >
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-full bg-[#174C3C]/10 text-[#174C3C] flex items-center justify-center">
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImagePlus className="w-4 h-4" />
              )}
            </div>
            <p className="font-semibold text-[#0F172A]">
              {uploading ? 'Uploading image...' : emptyPrompt}
            </p>
            <p className="text-[11px] text-[#64748B]">PNG, JPG, WEBP, AVIF up to 10 MB</p>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
}

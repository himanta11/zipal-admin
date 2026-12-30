import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { createClient } from '@/lib/supabase/server';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

function sanitizeBaseName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '');
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'product-image';
}

async function trySupabaseUpload(
  storagePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  try {
    const supabase = await createClient();
    const uploadPromise = supabase.storage
      .from('product-images')
      .upload(storagePath, buffer, { contentType, upsert: false });

    const timeoutFallback = new Promise<{ data: null; error: Error }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: new Error('Storage timeout') }), 3000)
    );

    const { error } = await Promise.race([uploadPromise, timeoutFallback]);
    if (error) return null;

    const { data } = supabase.storage.from('product-images').getPublicUrl(storagePath);
    return data?.publicUrl || null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const entries = formData.getAll('files');
    const rawFolder = formData.get('folder');
    const folder =
      rawFolder === 'categories' || rawFolder === 'collections' || rawFolder === 'homepage'
        ? rawFolder
        : 'products';

    if (!entries || entries.length === 0) {
      return NextResponse.json({ error: 'No image files provided.' }, { status: 400 });
    }

    const uploadedUrls: string[] = [];
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);

    for (const entry of entries) {
      if (!(entry instanceof File) || entry.size === 0) {
        continue;
      }

      const ext = ALLOWED_MIME_TYPES[entry.type];
      if (!ext) {
        return NextResponse.json(
          { error: `Unsupported image type "${entry.type || 'unknown'}". Use JPG, PNG, WEBP, AVIF, or GIF.` },
          { status: 400 }
        );
      }

      if (entry.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `"${entry.name}" exceeds the 10 MB size limit.` },
          { status: 400 }
        );
      }

      const arrayBuffer = await entry.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeBaseName(entry.name)}.${ext}`;

      const remoteUrl = await trySupabaseUpload(`${folder}/${uniqueName}`, buffer, entry.type);
      if (remoteUrl) {
        uploadedUrls.push(remoteUrl);
        continue;
      }

      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, uniqueName), buffer);
      uploadedUrls.push(`/uploads/${folder}/${uniqueName}`);
    }

    if (uploadedUrls.length === 0) {
      return NextResponse.json({ error: 'Please select at least one valid image file.' }, { status: 400 });
    }

    return NextResponse.json({ urls: uploadedUrls });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to upload image.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { createClient as createSessionClient } from '@/lib/supabase/server';

const BUCKET_NAME = 'product-images';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const UPLOAD_TIMEOUT_MS = 15000;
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

async function getStorageClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tzvwtmxsaqcqthhnephu.supabase.co';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (serviceKey) {
    return {
      client: createSupabaseAdmin(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
      isServiceRole: true,
    };
  }

  return {
    client: await createSessionClient(),
    isServiceRole: false,
  };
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

    const { client: supabase, isServiceRole } = await getStorageClient();

    if (isServiceRole) {
      const { error: bucketErr } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
      });
      if (bucketErr && !bucketErr.message.toLowerCase().includes('already')) {
        return NextResponse.json(
          { error: `Storage bucket error: ${bucketErr.message}` },
          { status: 502 }
        );
      }
    }

    const uploadedUrls: string[] = [];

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
      const storagePath = `${folder}/${uniqueName}`;

      const uploadPromise = supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, buffer, { contentType: entry.type, upsert: false });

      const timeoutFallback = new Promise<{ data: null; error: Error }>((resolve) =>
        setTimeout(
          () => resolve({ data: null, error: new Error('Image upload to Supabase Storage timed out.') }),
          UPLOAD_TIMEOUT_MS
        )
      );

      const { error } = await Promise.race([uploadPromise, timeoutFallback]);
      if (error) {
        const hint = !isServiceRole
          ? ' Add SUPABASE_SERVICE_ROLE_KEY in environment variables so admin uploads can access Supabase Storage.'
          : '';
        return NextResponse.json(
          { error: `Upload failed: ${error.message}.${hint}` },
          { status: 502 }
        );
      }

      const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
      if (!data?.publicUrl) {
        return NextResponse.json(
          { error: 'Image uploaded but public URL could not be generated.' },
          { status: 502 }
        );
      }

      uploadedUrls.push(data.publicUrl);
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

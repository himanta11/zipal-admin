/**
 * Upload one or more image files to `/api/admin/upload`.
 * Returns the array of uploaded image URLs or throws an Error with a user-facing message.
 */
export async function uploadAdminImages(
  files: File[],
  folder: 'products' | 'categories' | 'collections' | 'homepage' = 'products'
): Promise<string[]> {
  const validFiles = files.filter((file) => file.type.startsWith('image/'));
  if (validFiles.length === 0) {
    throw new Error('Please select valid image files (JPG, PNG, WEBP, AVIF, or GIF).');
  }

  const formData = new FormData();
  validFiles.forEach((file) => formData.append('files', file));
  formData.append('folder', folder);

  const response = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Image upload failed.');
  }

  return Array.isArray(data?.urls) ? data.urls : [];
}

/**
 * Runs a Supabase write operation with a timeout and formats network, RLS,
 * or constraint errors into actionable admin messages.
 */
export async function runAdminMutation<
  T extends { error: { message?: string; details?: string; code?: string } | null }
>(operation: PromiseLike<T>, timeoutMs = 10000): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () =>
        reject(
          new Error(
            'Could not reach Supabase (request timed out). Check your internet connection and try again.'
          )
        ),
      timeoutMs
    )
  );

  try {
    const result = await Promise.race([Promise.resolve(operation), timeoutPromise]);
    if (result?.error) {
      throw new Error(formatMutationError(result.error));
    }
    return result;
  } catch (err) {
    throw new Error(formatMutationError(err));
  }
}

export function formatMutationError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : typeof err === 'string'
          ? err
          : '';

  const lower = raw.toLowerCase();
  if (lower.includes('timed out')) {
    return raw;
  }
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('fetch failed')
  ) {
    return 'Could not connect to Supabase. Check your internet connection and try again.';
  }
  if (
    lower.includes('row-level security') ||
    lower.includes('permission denied') ||
    lower.includes('not authorized')
  ) {
    return 'Permission denied by database security policy. Please sign in at /login and try again.';
  }
  if (lower.includes('products_sku_key') || (lower.includes('duplicate key') && lower.includes('sku'))) {
    return 'A product with this SKU already exists. Please use a unique SKU.';
  }
  if (lower.includes('duplicate key') || lower.includes('unique constraint')) {
    return 'This slug or identifier already exists. Please change it and try again.';
  }
  return raw || 'Save failed. Please verify all fields and try again.';
}

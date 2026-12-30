/**
 * Runs a Supabase write operation with a timeout and formats network, RLS,
 * or constraint errors into actionable admin messages.
 */
export async function runAdminMutation<T extends { error: { message?: string; code?: string } | null }>(
  operation: PromiseLike<T>,
  timeoutMs = 8000
): Promise<void> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error('Could not reach Supabase (request timed out). Check your internet connection and try again.')),
      timeoutMs
    )
  );

  try {
    const result = await Promise.race([Promise.resolve(operation), timeoutPromise]);
    if (result?.error) {
      throw new Error(formatMutationError(result.error));
    }
  } catch (err) {
    throw new Error(formatMutationError(err));
  }
}

function formatMutationError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : String(err ?? '');

  const lower = raw.toLowerCase();
  if (lower.includes('timed out')) {
    return raw;
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('fetch failed')) {
    return 'Could not connect to Supabase. Check your internet connection and try again.';
  }
  if (lower.includes('row-level security') || lower.includes('permission denied') || lower.includes('not authorized')) {
    return 'Permission denied by database security policy. Please sign in at /login and try again.';
  }
  if (lower.includes('duplicate key') || lower.includes('unique constraint')) {
    return 'This slug already exists. Please use a different slug and try again.';
  }
  return raw || 'Save failed. Please try again.';
}

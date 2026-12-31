export interface OrderWhatsAppMessageInput {
  customerName?: string;
  orderNumber: string;
  status: string;
  courier?: string;
  trackingNumber?: string;
  totalAmount?: number | string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending Confirmation',
  processing: 'Processing & Packing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/**
 * Normalizes a customer phone number into Meta Cloud API format (digits only, E.164 without '+').
 * Automatically prepends India country code '91' for 10-digit mobile numbers.
 */
export function normalizeWhatsAppPhone(rawPhone: string): string {
  const digits = (rawPhone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function formatOrderStatusLabel(status: string): string {
  return STATUS_LABELS[(status || '').toLowerCase()] || status || 'Updated';
}

/**
 * Builds a customer-friendly WhatsApp status update message for a Zipal.in order.
 */
export function buildOrderStatusWhatsAppMessage({
  customerName,
  orderNumber,
  status,
  courier,
  trackingNumber,
  totalAmount,
}: OrderWhatsAppMessageInput): string {
  const greetingName = (customerName || 'Customer').trim();
  const statusLabel = formatOrderStatusLabel(status);
  const amountLine =
    totalAmount !== undefined && totalAmount !== null && Number(totalAmount) > 0
      ? `\nOrder Total: ₹${Number(totalAmount).toLocaleString('en-IN')}`
      : '';

  const trackingLines =
    trackingNumber && trackingNumber.trim()
      ? `\nCourier: ${(courier || 'Express Courier').trim()}\nTracking #: ${trackingNumber.trim()}`
      : '';

  const lower = (status || '').toLowerCase();
  const closing =
    lower === 'shipped'
      ? 'Your package is on its way!'
      : lower === 'delivered'
        ? 'We hope you love your Zipal.in order!'
        : lower === 'cancelled'
          ? 'If you have questions about this cancellation or refund, reply to this message or email zipalshopping@gmail.com.'
          : 'We will keep you updated as your order progresses.';

  return [
    `Namaste ${greetingName},`,
    `Your Zipal.in order *${orderNumber}* status is now: *${statusLabel}*.${amountLine}${trackingLines}`,
    closing,
    '— Zipal.in',
  ].join('\n\n');
}

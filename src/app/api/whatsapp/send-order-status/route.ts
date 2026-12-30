import { NextResponse } from 'next/server';
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { createClient as createSessionClient } from '@/lib/supabase/server';
import {
  buildOrderStatusWhatsAppMessage,
  formatOrderStatusLabel,
  normalizeWhatsAppPhone,
} from '@/lib/whatsapp';

interface WhatsAppDbConfig {
  enabled?: boolean;
  phone_number_id?: string;
  template_name?: string;
  template_language?: string;
}

async function getSupabaseClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tzvwtmxsaqcqthhnephu.supabase.co';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceKey) {
    return createSupabaseAdmin(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return createSessionClient();
}

async function loadWhatsAppConfig(): Promise<{
  accessToken: string;
  phoneNumberId: string;
  apiVersion: string;
  templateName: string;
  templateLanguage: string;
}> {
  let dbConfig: WhatsAppDbConfig = {};
  try {
    const supabase = await getSupabaseClient();
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'whatsapp_config')
      .maybeSingle();
    if (data?.value && typeof data.value === 'object') {
      dbConfig = data.value as WhatsAppDbConfig;
    }
  } catch {
    // Env vars still work even if site_settings is unreachable
  }

  return {
    accessToken: (process.env.WHATSAPP_ACCESS_TOKEN || '').trim(),
    phoneNumberId: (process.env.WHATSAPP_PHONE_NUMBER_ID || dbConfig.phone_number_id || '').trim(),
    apiVersion: (process.env.WHATSAPP_API_VERSION || 'v22.0').trim(),
    templateName: (
      process.env.WHATSAPP_ORDER_TEMPLATE_NAME ||
      dbConfig.template_name ||
      ''
    ).trim(),
    templateLanguage: (
      process.env.WHATSAPP_TEMPLATE_LANGUAGE ||
      dbConfig.template_language ||
      'en'
    ).trim(),
  };
}

export async function GET() {
  const cfg = await loadWhatsAppConfig();
  return NextResponse.json({
    configured: Boolean(cfg.accessToken && cfg.phoneNumberId),
    hasToken: Boolean(cfg.accessToken),
    hasPhoneNumberId: Boolean(cfg.phoneNumberId),
    templateName: cfg.templateName,
    templateLanguage: cfg.templateLanguage,
    apiVersion: cfg.apiVersion,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderId,
      customerPhone,
      customerName,
      orderNumber,
      status,
      courier,
      trackingNumber,
      totalAmount,
      mode = 'text',
      customMessage,
      templateName: bodyTemplateName,
      templateLanguage: bodyTemplateLanguage,
    } = body || {};

    const toPhone = normalizeWhatsAppPhone(String(customerPhone || ''));
    if (!toPhone || toPhone.length < 10 || toPhone.length > 15) {
      return NextResponse.json(
        { error: 'Please provide a valid customer WhatsApp phone number (e.g. +919864012345).' },
        { status: 400 }
      );
    }

    if (!orderNumber) {
      return NextResponse.json({ error: 'Order number is required.' }, { status: 400 });
    }

    const cfg = await loadWhatsAppConfig();
    if (!cfg.accessToken || !cfg.phoneNumberId) {
      return NextResponse.json(
        {
          error:
            'WhatsApp Meta Cloud API is not configured yet. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to your environment variables (and Phone Number ID in Settings).',
        },
        { status: 400 }
      );
    }

    const resolvedTemplateName = (bodyTemplateName || cfg.templateName || '').trim();
    const resolvedTemplateLang = (bodyTemplateLanguage || cfg.templateLanguage || 'en').trim();
    const useTemplate = mode === 'template';

    if (useTemplate && !resolvedTemplateName) {
      return NextResponse.json(
        {
          error:
            'Enter an approved Meta template name (for example: order_status_update or hello_world) in Settings or use Text mode.',
        },
        { status: 400 }
      );
    }

    const messageText =
      typeof customMessage === 'string' && customMessage.trim()
        ? customMessage.trim()
        : buildOrderStatusWhatsAppMessage({
            customerName,
            orderNumber,
            status,
            courier,
            trackingNumber,
            totalAmount,
          });

    const trackingSummary = trackingNumber
      ? `${courier || 'Courier'}: ${trackingNumber}`
      : 'Updated in your Zipal.in account';

    const metaPayload = useTemplate
      ? {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: toPhone,
          type: 'template',
          template: {
            name: resolvedTemplateName,
            language: { code: resolvedTemplateLang },
            ...(resolvedTemplateName === 'hello_world'
              ? {}
              : {
                  components: [
                    {
                      type: 'body',
                      parameters: [
                        { type: 'text', text: String(customerName || 'Customer') },
                        { type: 'text', text: String(orderNumber) },
                        { type: 'text', text: formatOrderStatusLabel(String(status || 'processing')) },
                        { type: 'text', text: trackingSummary },
                      ],
                    },
                  ],
                }),
          },
        }
      : {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: toPhone,
          type: 'text',
          text: {
            preview_url: false,
            body: messageText,
          },
        };

    const metaUrl = `https://graph.facebook.com/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`;
    const metaRes = await fetch(metaUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metaPayload),
      signal: AbortSignal.timeout(10000),
    });

    const metaJson = await metaRes.json().catch(() => ({}));
    if (!metaRes.ok) {
      const metaErr = metaJson?.error?.message || `Meta API returned HTTP ${metaRes.status}`;
      const metaCode = metaJson?.error?.code;
      return NextResponse.json(
        {
          error: metaCode ? `Meta WhatsApp API (${metaCode}): ${metaErr}` : `Meta WhatsApp API: ${metaErr}`,
        },
        { status: 502 }
      );
    }

    const messageId = metaJson?.messages?.[0]?.id || null;

    // Best-effort activity log
    try {
      const supabase = await getSupabaseClient();
      await supabase.from('activity_logs').insert({
        action: 'WHATSAPP_ORDER_STATUS_SENT',
        details: {
          order_id: orderId || null,
          order_number: orderNumber,
          status,
          recipient_phone: toPhone,
          mode: useTemplate ? 'template' : 'text',
          whatsapp_message_id: messageId,
        },
      });
    } catch {
      // Do not fail notification response if activity log fails
    }

    return NextResponse.json({
      ok: true,
      messageId,
      recipientPhone: toPhone,
      modeUsed: useTemplate ? 'template' : 'text',
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to send WhatsApp order status update.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

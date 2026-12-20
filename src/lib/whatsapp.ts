/**
 * Builds a WhatsApp link for the post-submission Paid Tier Thank-You screen.
 * Routes to configured primary WhatsApp number (default 9789459354) with lead name & budget.
 */
export function buildLeadThankYouWhatsAppUrl(
  adminWhatsappNumber: string,
  leadName: string,
  budgetTier: string
): string {
  const digits = adminWhatsappNumber.replace(/\D/g, '').slice(-10) || '9789459354';
  const message = `Hi Vimal, I'm ${leadName}. I just completed the EV Cyber Academy qualification form (Budget: ${budgetTier}) and qualified for the 20-minute 1-on-1 Strategy Call.`;
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a one-click Admin CRM WhatsApp follow-up link for a specific lead.
 */
export function buildAdminFollowUpWhatsAppUrl(
  leadPhone: string,
  leadName: string,
  budgetTier: string
): string {
  const digits = leadPhone.replace(/\D/g, '').slice(-10);
  const message = `Hi ${leadName}, this is Vimal from EV Cyber Academy regarding your cybersecurity strategy inquiry (${budgetTier}). When is a good time for a quick call today?`;
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  return `tel:+91${digits}`;
}

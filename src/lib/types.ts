export const STATUS_ROLES = [
  'College Student',
  'Fresher',
  'Working Professional',
  'Business Owner',
  'Just Exploring',
] as const;

export type StatusRole = (typeof STATUS_ROLES)[number];

export const LEAD_GOALS = [
  'Career/Job in Cyber Security',
  'Practical Hacking & Bug Bounty',
  'Company Security Check',
  'Limited Basics Learning',
] as const;

export type LeadGoal = (typeof LEAD_GOALS)[number];

/**
 * CRITICAL PRD RULE:
 * Display price tiers ONLY on the public qualification form.
 * Do NOT show course names or duration labels (e.g., "7-day", "30-day", "1-on-1").
 */
export const BUDGET_TIERS = [
  '₹0 (Limited Learning Only)',
  '₹499 – ₹999',
  '₹5,000 – ₹10,000',
  '₹10,000 – ₹50,000',
  '₹50,000 – ₹1,00,000+',
] as const;

export type BudgetTier = (typeof BUDGET_TIERS)[number];

export const TIMELINES = [
  'Immediate / Next 7 days',
  'Within 30 days',
  'Just Exploring',
] as const;

export type TimelineOption = (typeof TIMELINES)[number];

export const LEAD_TAGS = ['SUPER HOT', 'HOT', 'WARM', 'COLD'] as const;
export type LeadTag = (typeof LEAD_TAGS)[number];

export const PIPELINE_STATUSES = [
  'New',
  'Called',
  'Meet Booked',
  'Offer Sent (24h)',
  'Closed',
  'Lost',
] as const;

export type PipelineStatus = (typeof PIPELINE_STATUSES)[number];

export interface Lead {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  city: string;
  status_role: string;
  goal: string;
  budget_tier: string;
  timeline: string;
  has_laptop: boolean;
  lead_tag: LeadTag;
  pipeline_status: PipelineStatus;
  paid_amount: number;
  next_followup_date: string | null;
  call_notes: string | null;
}

export interface GlobalSettings {
  id: number;
  admin_pin: string;
  brand_logo_url: string;
  founder_image_url: string;
  youtube_video_url: string;
  youtube_position: 'above_form' | 'below_form';
  whatsapp_number: string;
  hacker_hub_link: string;
  monthly_target: number;
  thankyou_paid_msg: string;
  thankyou_free_msg: string;
}

export type PublicSettings = Omit<GlobalSettings, 'admin_pin'>;

export interface ReviewItem {
  id: string;
  created_at: string;
  type: 'screenshot' | 'youtube_short';
  title: string;
  media_url: string;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  id: 1,
  brand_logo_url: '',
  founder_image_url: '',
  youtube_video_url: '',
  youtube_position: 'above_form',
  whatsapp_number: '9789459354',
  hacker_hub_link: 'https://chat.whatsapp.com/',
  monthly_target: 200000,
  thankyou_paid_msg:
    'Great! You qualify for a 20-minute 1-on-1 Strategy Call. Please come prepared with a Note & Pen.',
  thankyou_free_msg:
    'You have registered for Limited Learning Only. Offensive Security Engineer Vimal will call you.',
};

export const DEFAULT_ADMIN_SETTINGS: GlobalSettings = {
  ...DEFAULT_PUBLIC_SETTINGS,
  admin_pin: '4101',
};

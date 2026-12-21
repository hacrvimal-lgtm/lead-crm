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

export const CORE_FIELD_KEYS = [
  'name',
  'phone',
  'city',
  'status_role',
  'goal',
  'budget_tier',
  'timeline',
  'has_laptop',
] as const;

export type QuestionInputType =
  | 'text'
  | 'phone'
  | 'options'
  | 'budget_graph'
  | 'timeline_meter'
  | 'boolean';

export interface QuestionOption {
  id: string;
  label: string;
  value: string;
  shortLabel?: string;
  meterPct?: number;
}

export interface FormQuestion {
  id: string;
  created_at: string;
  step_number: number;
  sort_order: number;
  field_key: string;
  question_text: string;
  helper_text: string;
  input_type: QuestionInputType;
  options: QuestionOption[];
  is_required: boolean;
  status: 'draft' | 'published';
}

export const DEFAULT_FORM_QUESTIONS: FormQuestion[] = [
  {
    id: 'default-q-name',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 1,
    sort_order: 1,
    field_key: 'name',
    question_text: 'Full Name',
    helper_text: 'e.g., Karthik Raja',
    input_type: 'text',
    options: [],
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-phone',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 1,
    sort_order: 2,
    field_key: 'phone',
    question_text: 'WhatsApp / Phone',
    helper_text: '10-digit mobile number',
    input_type: 'phone',
    options: [],
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-city',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 1,
    sort_order: 3,
    field_key: 'city',
    question_text: 'City',
    helper_text: 'e.g., Chennai',
    input_type: 'text',
    options: [],
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-status',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 1,
    sort_order: 4,
    field_key: 'status_role',
    question_text: 'Current Status',
    helper_text: '',
    input_type: 'options',
    options: STATUS_ROLES.map((r, i) => ({
      id: `sr-${i + 1}`,
      label: r,
      value: r,
    })),
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-goal',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 2,
    sort_order: 1,
    field_key: 'goal',
    question_text: 'What is your main goal?',
    helper_text: 'Choose the primary outcome you want to achieve.',
    input_type: 'options',
    options: LEAD_GOALS.map((g, i) => ({
      id: `g-${i + 1}`,
      label: g,
      value: g,
    })),
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-budget',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 3,
    sort_order: 1,
    field_key: 'budget_tier',
    question_text: 'What is your budget readiness?',
    helper_text: 'Click any bar on the graph or tap a price tier below.',
    input_type: 'budget_graph',
    options: [
      { id: 'b-1', label: BUDGET_TIERS[0], value: BUDGET_TIERS[0], shortLabel: '₹0', meterPct: 14 },
      { id: 'b-2', label: BUDGET_TIERS[1], value: BUDGET_TIERS[1], shortLabel: '₹499+', meterPct: 32 },
      { id: 'b-3', label: BUDGET_TIERS[2], value: BUDGET_TIERS[2], shortLabel: '₹5K+', meterPct: 54 },
      { id: 'b-4', label: BUDGET_TIERS[3], value: BUDGET_TIERS[3], shortLabel: '₹10K+', meterPct: 78 },
      { id: 'b-5', label: BUDGET_TIERS[4], value: BUDGET_TIERS[4], shortLabel: '₹50K+', meterPct: 100 },
    ],
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-timeline',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 4,
    sort_order: 1,
    field_key: 'timeline',
    question_text: 'What is your preferred timeline?',
    helper_text: 'Select how soon you want to get started.',
    input_type: 'timeline_meter',
    options: [
      { id: 't-1', label: TIMELINES[0], value: TIMELINES[0], meterPct: 100 },
      { id: 't-2', label: TIMELINES[1], value: TIMELINES[1], meterPct: 60 },
      { id: 't-3', label: TIMELINES[2], value: TIMELINES[2], meterPct: 25 },
    ],
    is_required: true,
    status: 'published',
  },
  {
    id: 'default-q-laptop',
    created_at: '2026-01-01T00:00:00.000Z',
    step_number: 5,
    sort_order: 1,
    field_key: 'has_laptop',
    question_text: 'Do you have a laptop available?',
    helper_text: 'Final step — select Yes or No and submit.',
    input_type: 'boolean',
    options: [
      { id: 'l-1', label: 'Yes', value: 'true' },
      { id: 'l-2', label: 'No', value: 'false' },
    ],
    is_required: true,
    status: 'published',
  },
];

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
  custom_answers?: Record<string, string>;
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

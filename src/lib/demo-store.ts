import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_FORM_QUESTIONS,
  type FormQuestion,
  type GlobalSettings,
  type Lead,
  type ReviewItem,
} from './types';

interface DemoState {
  settings: GlobalSettings;
  leads: Lead[];
  reviews: ReviewItem[];
  questions: FormQuestion[];
}

const globalForDemo = globalThis as unknown as { __evCyberDemo?: DemoState };

function getInitialDemoState(): DemoState {
  const now = Date.now();
  const lastMonthDate = new Date();
  lastMonthDate.setUTCDate(10);
  lastMonthDate.setUTCMonth(lastMonthDate.getUTCMonth() - 1);

  const sixtyDaysAgo = new Date(now - 1000 * 60 * 60 * 24 * 60);

  return {
    settings: { ...DEFAULT_ADMIN_SETTINGS },
    leads: [
      {
        id: 'demo-lead-1',
        created_at: new Date(now - 1000 * 60 * 35).toISOString(),
        name: 'Arjun Nair',
        phone: '9876543210',
        city: 'Bengaluru',
        status_role: 'Working Professional',
        goal: 'Career/Job in Cyber Security',
        budget_tier: '₹50,000 – ₹1,00,000+',
        timeline: 'Immediate / Next 7 days',
        has_laptop: true,
        lead_tag: 'SUPER HOT',
        pipeline_status: 'Meet Booked',
        paid_amount: 0,
        next_followup_date: new Date(now + 86400000).toISOString().slice(0, 10),
        call_notes: 'SOC analyst transition, ready for 1-on-1 strategy call.',
        custom_answers: {},
      },
      {
        id: 'demo-lead-2',
        created_at: new Date(now - 1000 * 60 * 180).toISOString(),
        name: 'Priya Sharma',
        phone: '9123456789',
        city: 'Chennai',
        status_role: 'College Student',
        goal: 'Practical Hacking & Bug Bounty',
        budget_tier: '₹5,000 – ₹10,000',
        timeline: 'Within 30 days',
        has_laptop: true,
        lead_tag: 'HOT',
        pipeline_status: 'New',
        paid_amount: 0,
        next_followup_date: null,
        call_notes: '',
        custom_answers: {},
      },
      {
        id: 'demo-lead-3',
        created_at: lastMonthDate.toISOString(),
        name: 'Suresh Kumar',
        phone: '9898989898',
        city: 'Madurai',
        status_role: 'Fresher',
        goal: 'Career/Job in Cyber Security',
        budget_tier: '₹10,000 – ₹50,000',
        timeline: 'Immediate / Next 7 days',
        has_laptop: true,
        lead_tag: 'SUPER HOT',
        pipeline_status: 'Closed',
        paid_amount: 25000,
        next_followup_date: null,
        call_notes: 'Enrolled last month.',
        custom_answers: {},
      },
      {
        id: 'demo-lead-4',
        created_at: sixtyDaysAgo.toISOString(),
        name: 'Deepak R',
        phone: '9000012345',
        city: 'Coimbatore',
        status_role: 'Just Exploring',
        goal: 'Limited Basics Learning',
        budget_tier: '₹0 (Limited Learning Only)',
        timeline: 'Just Exploring',
        has_laptop: false,
        lead_tag: 'COLD',
        pipeline_status: 'New',
        paid_amount: 0,
        next_followup_date: null,
        call_notes: '',
        custom_answers: {},
      },
    ],
    reviews: [],
    questions: DEFAULT_FORM_QUESTIONS.map((q) => ({
      ...q,
      options: q.options.map((o) => ({ ...o })),
    })),
  };
}

export function getDemoStore(): DemoState {
  if (!globalForDemo.__evCyberDemo) {
    globalForDemo.__evCyberDemo = getInitialDemoState();
  }
  return globalForDemo.__evCyberDemo;
}

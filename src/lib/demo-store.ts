import {
  DEFAULT_ADMIN_SETTINGS,
  type GlobalSettings,
  type Lead,
  type ReviewItem,
} from './types';

interface DemoState {
  settings: GlobalSettings;
  leads: Lead[];
  reviews: ReviewItem[];
}

const globalForDemo = globalThis as unknown as { __evCyberDemo?: DemoState };

function getInitialDemoState(): DemoState {
  const now = Date.now();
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
      },
    ],
    reviews: [],
  };
}

export function getDemoStore(): DemoState {
  if (!globalForDemo.__evCyberDemo) {
    globalForDemo.__evCyberDemo = getInitialDemoState();
  }
  return globalForDemo.__evCyberDemo;
}

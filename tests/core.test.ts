import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateMonthlyRevenue,
  classifyLead,
  filterLeadsByDateRange,
  isPaidBudgetTier,
  normalizeIndianPhone,
} from '../src/lib/lead-classifier';
import { BUDGET_TIERS } from '../src/lib/types';
import { buildAdminFollowUpWhatsAppUrl, buildLeadThankYouWhatsAppUrl } from '../src/lib/whatsapp';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '../src/lib/youtube';

test('Budget tiers display price tiers ONLY without course names or duration labels', () => {
  const forbiddenLabels = ['7-day', '30-day', '1-on-1', 'course', 'bootcamp'];
  for (const tier of BUDGET_TIERS) {
    for (const word of forbiddenLabels) {
      assert.equal(
        tier.toLowerCase().includes(word),
        false,
        `Tier "${tier}" must not include "${word}"`
      );
    }
  }
});

test('Phone normalization validates 10-digit Indian numbers strictly', () => {
  assert.equal(normalizeIndianPhone('9789459354'), '9789459354');
  assert.equal(normalizeIndianPhone('+91 97894-59354'), '9789459354');
  assert.equal(normalizeIndianPhone('09789459354'), '9789459354');
  assert.equal(normalizeIndianPhone('12345'), null);
  assert.equal(normalizeIndianPhone('9789459354123'), null);
});

test('Lead auto-classification follows PRD rules accurately', () => {
  // SUPER HOT cases
  assert.equal(
    classifyLead({
      budget_tier: '₹50,000 – ₹1,00,000+',
      timeline: 'Within 30 days',
      has_laptop: true,
    }),
    'SUPER HOT'
  );
  assert.equal(
    classifyLead({
      budget_tier: '₹10,000 – ₹50,000',
      timeline: 'Immediate / Next 7 days',
      has_laptop: true,
    }),
    'SUPER HOT'
  );

  // HOT cases
  assert.equal(
    classifyLead({
      budget_tier: '₹5,000 – ₹10,000',
      timeline: 'Within 30 days',
      has_laptop: true,
    }),
    'HOT'
  );
  assert.equal(
    classifyLead({
      budget_tier: '₹499 – ₹999',
      timeline: 'Immediate / Next 7 days',
      has_laptop: true,
    }),
    'HOT'
  );

  // WARM case
  assert.equal(
    classifyLead({
      budget_tier: '₹499 – ₹999',
      timeline: 'Within 30 days',
      has_laptop: true,
    }),
    'WARM'
  );

  // COLD cases
  assert.equal(
    classifyLead({
      budget_tier: '₹0 (Limited Learning Only)',
      timeline: 'Immediate / Next 7 days',
      has_laptop: true,
    }),
    'COLD'
  );
  assert.equal(
    classifyLead({
      budget_tier: '₹499 – ₹999',
      timeline: 'Just Exploring',
      has_laptop: true,
    }),
    'COLD'
  );
  assert.equal(
    classifyLead({
      budget_tier: '₹10,000 – ₹50,000',
      timeline: 'Immediate / Next 7 days',
      has_laptop: false,
    }),
    'COLD'
  );
});

test('Paid vs free tier thank-you routing helper works', () => {
  assert.equal(isPaidBudgetTier('₹0 (Limited Learning Only)'), false);
  assert.equal(isPaidBudgetTier('₹499 – ₹999'), true);
  assert.equal(isPaidBudgetTier('₹50,000 – ₹1,00,000+'), true);
});

test('Monthly revenue sums only Closed leads in reference month', () => {
  const ref = new Date('2026-12-19T10:00:00Z');
  const total = calculateMonthlyRevenue(
    [
      {
        pipeline_status: 'Closed',
        paid_amount: 50000,
        created_at: '2026-12-05T08:00:00Z',
      },
      {
        pipeline_status: 'Closed',
        paid_amount: 25000,
        created_at: '2026-12-15T12:00:00Z',
      },
      {
        pipeline_status: 'Offer Sent (24h)',
        paid_amount: 15000,
        created_at: '2026-12-16T12:00:00Z',
      },
      {
        pipeline_status: 'Closed',
        paid_amount: 30000,
        created_at: '2026-11-28T12:00:00Z',
      },
    ],
    ref
  );
  assert.equal(total, 75000);
});

test('YouTube URL parser handles watch, youtu.be, shorts, and invalid URLs', () => {
  assert.equal(
    extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    extractYouTubeVideoId('https://youtube.com/shorts/abc123XYZ00'),
    'abc123XYZ00'
  );
  assert.equal(
    getYouTubeEmbedUrl('https://youtube.com/shorts/abc123XYZ00'),
    'https://www.youtube.com/embed/abc123XYZ00?rel=0&modestbranding=1'
  );
  assert.equal(extractYouTubeVideoId('https://example.com/video'), null);
});

test('WhatsApp link builders include +91 country code and encoded text', () => {
  const tyUrl = buildLeadThankYouWhatsAppUrl('9789459354', 'Karthik', '₹10,000 – ₹50,000');
  assert.ok(tyUrl.startsWith('https://wa.me/919789459354?text='));
  assert.ok(tyUrl.includes(encodeURIComponent('Karthik')));

  const crmUrl = buildAdminFollowUpWhatsAppUrl('9876543210', 'Karthik', '₹5,000 – ₹10,000');
  assert.ok(crmUrl.startsWith('https://wa.me/919876543210?text='));
});

test('Date-range filter handles this_month, last_month, last_90_days, and all', () => {
  const ref = new Date('2026-12-21T12:00:00Z');
  const sample = [
    { id: '1', created_at: '2026-12-10T10:00:00Z' }, // this month & 90d
    { id: '2', created_at: '2026-11-15T10:00:00Z' }, // last month & 90d
    { id: '3', created_at: '2026-10-05T10:00:00Z' }, // 90d only (~77d ago)
    { id: '4', created_at: '2026-08-01T10:00:00Z' }, // older than 90d
  ];

  assert.equal(filterLeadsByDateRange(sample, 'this_month', ref).length, 1);
  assert.equal(filterLeadsByDateRange(sample, 'this_month', ref)[0].id, '1');
  assert.equal(filterLeadsByDateRange(sample, 'last_month', ref).length, 1);
  assert.equal(filterLeadsByDateRange(sample, 'last_month', ref)[0].id, '2');
  assert.equal(filterLeadsByDateRange(sample, 'last_90_days', ref).length, 3);
  assert.equal(filterLeadsByDateRange(sample, 'all', ref).length, 4);
});

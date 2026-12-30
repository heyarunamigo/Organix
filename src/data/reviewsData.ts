export type ReviewAudience =
  | 'SEO Agencies'
  | 'E-commerce'
  | 'SaaS & Content'
  | 'Site Migrations';

export interface CustomerReview {
  id: string;
  author: string;
  role: string;
  company: string;
  audience: ReviewAudience;
  rating: number;
  headline: string;
  body: string;
  outcome: string;
  date: string; // YYYY-MM-DD
}

export const REVIEW_AUDIENCES: Array<'All' | ReviewAudience> = [
  'All',
  'SEO Agencies',
  'E-commerce',
  'SaaS & Content',
  'Site Migrations',
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Hannah Lindholm',
    role: 'Head of Technical SEO',
    company: 'Northbeam Digital',
    audience: 'SEO Agencies',
    rating: 5,
    headline: 'Cut our monthly client indexation audits from half a day to fifteen minutes',
    body: 'Before switching to Indexing Intelligence, our strategists opened Search Console tab by tab to verify priority client pages before QBRs. Now we import each client sitemap, filter straight to excluded URLs, and hand engineering a clean CSV.',
    outcome: 'Audit turnaround dropped from 4 hours to under 15 minutes per client domain.',
    date: '2026-12-12',
  },
  {
    id: 'rev-2',
    author: 'Devon Patel',
    role: 'Ecommerce Growth Lead',
    company: 'Fieldwork Supply',
    audience: 'E-commerce',
    rating: 5,
    headline: 'Caught an accidental noindex template before peak holiday traffic',
    body: 'A theme deployment quietly added noindex headers to a batch of filtered category pages. Running a bulk check against our collection sitemap surfaced every blocked URL immediately so our developers could roll it back the same afternoon.',
    outcome: 'Recovered 38 category landing pages before organic revenue dipped.',
    date: '2026-11-28',
  },
  {
    id: 'rev-3',
    author: 'Claire Deschamps',
    role: 'Director of Content Operations',
    company: 'LedgerFlow',
    audience: 'SaaS & Content',
    rating: 5,
    headline: 'Essential post-publish QA for programmatic integration pages',
    body: 'We ship batches of documentation and comparison pages every two weeks. Checking those URLs ten days after launch shows us which templates sit in crawled-not-indexed so we can tighten internal links and consolidate overlaps early.',
    outcome: 'Indexed share of new launch pages rose from 62% to 91% in one quarter.',
    date: '2026-11-19',
  },
  {
    id: 'rev-4',
    author: 'Tomasz Kowalski',
    role: 'Principal Web Engineer',
    company: 'Brightline Systems',
    audience: 'Site Migrations',
    rating: 4,
    headline: 'Clean post-migration verification against our top-traffic URL list',
    body: 'After moving our marketing site to a new CMS and folder structure, we ran our 1,400 highest-converting legacy and target URLs through the checker. Seeing redirect statuses and last crawl dates in one export made post-launch triage straightforward.',
    outcome: 'Resolved 19 lingering redirect chains within 48 hours of launch.',
    date: '2026-11-04',
  },
  {
    id: 'rev-5',
    author: 'Nadia Okafor',
    role: 'Senior SEO Consultant',
    company: 'Meridian Search Co.',
    audience: 'SEO Agencies',
    rating: 5,
    headline: 'The read-only Viewer setup made client security approval effortless',
    body: 'Enterprise clients hesitate to grant full Search Console access to third-party tools. Because Indexing Intelligence only needs the restricted Viewer role via service account, IT signed off in a single ticket and we had live inspection data the same day.',
    outcome: 'Onboarded 11 client properties with zero full-access permissions.',
    date: '2026-10-22',
  },
  {
    id: 'rev-6',
    author: 'Kenji Takahashi',
    role: 'Technical Product Manager',
    company: 'HarborDocs',
    audience: 'SaaS & Content',
    rating: 5,
    headline: 'Live site: double-check removes ambiguity for stakeholders',
    body: 'When product managers ask why a newly published release note is not showing up in Google yet, having both the Search Console API verdict and a one-click site: verification in the same table ends the guesswork immediately.',
    outcome: 'Cut internal SEO escalation threads during major releases.',
    date: '2026-10-08',
  },
];

export function formatReviewDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

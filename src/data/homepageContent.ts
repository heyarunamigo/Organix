import agencyAuditImg from '../assets/images/use_case_agency_audit_1798613038981.jpg';
import ecommerceCatalogImg from '../assets/images/use_case_ecommerce_catalog_1798613038956.jpg';
import migrationOpsImg from '../assets/images/use_case_migration_ops_1798613040184.jpg';

export const SERVICE_ACCOUNT_EMAIL = 'krispcall@krispcall-354209.iam.gserviceaccount.com';

export interface UseCaseItem {
  id: string;
  label: string;
  audience: string;
  headline: string;
  problem: string;
  solution: string;
  deliverables: string[];
  metricValue: string;
  metricLabel: string;
  image: string;
  imageAlt: string;
  sampleUrls: string[];
}

export const USE_CASES: UseCaseItem[] = [
  {
    id: 'agencies',
    label: 'SEO Agencies',
    audience: 'For client audits and retainers',
    headline: 'Audit client sitemaps before monthly reporting meetings',
    problem:
      'Checking dozens of landing pages one by one inside Search Console turns routine indexation audits into hours of repetitive tab switching.',
    solution:
      'Import each client sitemap, run a batch inspection across up to 2,000 URLs, filter straight to excluded pages, and hand over a clean CSV with clear remediation steps.',
    deliverables: [
      'Client-ready CSV with URL, index status, last crawl date, and recommended action',
      'Side-by-side verification when clients ask why a published page is missing from Google',
      'Consistent audit snapshots across blog, product, and location page folders',
    ],
    metricValue: '2,000',
    metricLabel: 'URLs inspected per batch instead of single manual lookups',
    image: agencyAuditImg,
    imageAlt: 'SEO agency strategists reviewing search index coverage charts in a bright studio',
    sampleUrls: [
      'https://example.com/',
      'https://example.com/services/technical-seo',
      'https://example.com/services/local-seo',
      'https://example.com/case-studies',
      'https://example.com/blog/crawl-budget-guide',
    ],
  },
  {
    id: 'ecommerce',
    label: 'E-commerce Teams',
    audience: 'For large product and category catalogs',
    headline: 'Catch dropped category and SKU pages before revenue slips',
    problem:
      'Faceted filters, canonical mismatches, and accidental noindex templates routinely push high-margin product pages out of Google Search without anyone noticing.',
    solution:
      'Paste priority collection URLs or pull directly from product sitemaps to isolate pages blocked by noindex tags, robots.txt rules, or crawl queues.',
    deliverables: [
      'Immediate detection of accidental noindex meta tags and X-Robots-Tag headers',
      'Status grouping for redirects, robots blocks, and crawled-not-indexed SKUs',
      'Fast export for merchandising and engineering sprint tickets',
    ],
    metricValue: '100%',
    metricLabel: 'Read-only access to live Search Console inspection verdicts',
    image: ecommerceCatalogImg,
    imageAlt: 'Bright desk setup with laptop displaying clean structured catalog rows',
    sampleUrls: [
      'https://example.com/collections/featured',
      'https://example.com/collections/new-arrivals',
      'https://example.com/products/flagship-item',
      'https://example.com/products/starter-kit',
      'https://example.com/sitemap.xml',
    ],
  },
  {
    id: 'saas',
    label: 'SaaS & Content',
    audience: 'For editorial, docs, and programmatic pages',
    headline: 'Confirm new releases and programmatic pages actually get indexed',
    problem:
      'Publishing fifty help docs, comparison pages, or integration guides does not drive organic traffic if half sit stuck in "Crawled - currently not indexed."',
    solution:
      'Run a batch check 7 to 14 days after each publish sprint to verify which templates Google keeps in the index and double-check questionable URLs with live site: search.',
    deliverables: [
      'Post-publish verification lists for editorial calendars and product marketing launches',
      'On-demand live Google site: verification per row for disputed URLs',
      'Early visibility into thin or duplicate programmatic pages skipped by Googlebot',
    ],
    metricValue: '10×',
    metricLabel: 'Batch concurrency during URL verification runs',
    image: agencyAuditImg,
    imageAlt: 'Content and growth team analyzing search visibility metrics around a studio table',
    sampleUrls: [
      'https://example.com/features',
      'https://example.com/pricing',
      'https://example.com/integrations',
      'https://example.com/docs/getting-started',
      'https://example.com/changelog',
    ],
  },
  {
    id: 'migrations',
    label: 'Site Migrations',
    audience: 'For replatforms, redesigns, and domain moves',
    headline: 'Validate index preservation after URL changes and launches',
    problem:
      'After a domain move, headless CMS migration, or URL restructuring, stray 301 chains, staging noindex directives, or orphaned templates quietly erase search rankings.',
    solution:
      'Paste your pre-migration top-traffic URL list right after launch to verify crawl dates, redirect states, and live Search Console indexing verdicts in one view.',
    deliverables: [
      'Rapid post-launch QA against top-converting URL lists and XML sitemaps',
      'Quick isolation of redirect statuses and unexpected robots.txt blocks',
      'Dated CSV logs to track index recovery week over week',
    ],
    metricValue: '1-click',
    metricLabel: 'CSV download formatted for launch QA checklists and tickets',
    image: migrationOpsImg,
    imageAlt: 'Technical engineering monitor on a clean desk reviewing post-migration checks',
    sampleUrls: [
      'https://example.com/about',
      'https://example.com/contact',
      'https://example.com/solutions/enterprise',
      'https://example.com/resources/whitepapers',
      'https://example.com/legal/privacy-policy',
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Import URLs or pull an XML sitemap',
    description:
      'Paste up to 2,000 URLs line by line, or enter a sitemap URL to fetch every location tag automatically. Sitemap index files are parsed and listed cleanly for targeted runs.',
    detail: 'Supports standard sitemap.xml & sitemap_index.xml',
  },
  {
    number: '02.',
    title: 'Inspect live Search Console status in batches',
    description:
      'Each URL is queried against your connected Google Search Console property via the URL Inspection API. When needed, verify individual rows directly with a live Google site: check.',
    detail: 'Batched requests of 10 URLs with live progress',
  },
  {
    number: '03.',
    title: 'Filter exclusions and export actionable CSVs',
    description:
      'Group results by verdict—Indexed, Crawled not indexed, Noindex, Redirect, or Robots blocked—review the last crawl date, and download a structured CSV for your team or client.',
    detail: 'Includes URL, status, action, crawl date, coverage & mobile check',
  },
];

export const STATUS_REFERENCE = [
  {
    status: 'Indexed',
    meaning: 'Google recognizes the URL as valid and eligible to appear in search results.',
    action: 'Monitor impressions and internal links; confirm canonical matches.',
    tone: 'indexed' as const,
  },
  {
    status: 'Crawled - Currently not indexed',
    meaning: 'Googlebot visited the page but decided not to store it in the active index yet.',
    action: 'Audit content depth, internal link prominence, and duplicate overlap.',
    tone: 'warning' as const,
  },
  {
    status: 'Excluded by ‘noindex’ tag',
    meaning: 'A meta robots tag or X-Robots-Tag HTTP header instructs Google not to index the page.',
    action: 'Remove the directive on public pages intended for organic search.',
    tone: 'error' as const,
  },
  {
    status: 'Blocked by robots.txt',
    meaning: 'A disallow rule in robots.txt prevents Googlebot from crawling the URL.',
    action: 'Verify disallow rules if this page should be discoverable and indexed.',
    tone: 'error' as const,
  },
  {
    status: 'Page with redirect',
    meaning: 'The requested URL redirects to another destination rather than serving 200 OK.',
    action: 'Replace sitemap and internal links with the final canonical URL.',
    tone: 'warning' as const,
  },
];

export const COMPARISON_ROWS = [
  {
    criterion: 'Inspecting 500 URLs',
    manual: 'Copy-pasting URLs one at a time in GSC (~4+ hours)',
    bulk: 'Paste once or import sitemap; batched progress in minutes',
  },
  {
    criterion: 'XML sitemap ingestion',
    manual: 'Requires external scripts or manual spreadsheet extraction',
    bulk: 'Built-in XML sitemap and sitemap index parser',
  },
  {
    criterion: 'Secondary live verification',
    manual: 'Open new tabs to run site: searches manually',
    bulk: 'One-click live site: check right beside any result row',
  },
  {
    criterion: 'Status filtering',
    manual: 'Delayed aggregate buckets across property reports',
    bulk: 'Instant filtering across your exact custom URL list',
  },
  {
    criterion: 'Team & client handoff',
    manual: 'Manual screenshots and spreadsheet compilation',
    bulk: 'Clean downloadable CSV with crawl dates and next actions',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How accurate is the indexing status returned by this tool?',
    answer:
      'When your Google Search Console property is connected via the read-only service account, results come directly from Google’s official URL Inspection API—the exact same verdict, indexing state, and last crawl date shown inside Search Console. Without a connected property, the tool inspects live HTTP status and noindex signals and flags any row you want to confirm with a live site: check.',
  },
  {
    question: 'Why do I need to add the service account email as a Viewer in GSC?',
    answer:
      'Google Search Console only exposes URL Inspection API data to verified users on a property. Adding the service account email with Viewer (read-only) permission lets the backend fetch official indexing verdicts for URLs in that property without giving any write or configuration access.',
  },
  {
    question: 'Is my Search Console data private and read-only?',
    answer:
      'Yes. The integration requests only the searchconsole.readonly OAuth scope. It cannot edit sitemaps, change settings, disavow links, submit removal requests, or modify users. You can revoke the Viewer permission inside Search Console Settings at any time.',
  },
  {
    question: 'What does the live site: double-check button do?',
    answer:
      'On any result row, clicking the search verification button checks Google Search for the exact site:URL query to confirm whether the page snippet currently surfaces in public results, helping resolve cases where Search Console crawl data lags behind recent updates.',
  },
  {
    question: 'Can I load a sitemap index file like sitemap_index.xml?',
    answer:
      'Yes. Entering a sitemap index URL parses and returns each child sitemap inside it so you can copy and inspect specific sections—such as blog posts, product pages, or localized directories—individually.',
  },
  {
    question: 'What should I do when pages say "Crawled - currently not indexed"?',
    answer:
      'This status means Googlebot successfully downloaded the page but did not add it to the index. Common fixes include strengthening unique value and internal linking, consolidating near-duplicate pages with canonical tags, checking page rendering speed, and verifying the URL sits in your primary XML sitemap.',
  },
  {
    question: 'Are there daily limits on the Google URL Inspection API?',
    answer:
      'Yes. Google enforces a standard daily quota of 2,000 URL inspections per Search Console property (and 600 requests per minute). That is why this checker caps each batch at 2,000 URLs and recommends prioritizing high-value, newly launched, or migration-critical URLs first.',
  },
  {
    question: 'What columns are included when I export the results CSV?',
    answer:
      'Every export downloads a clean spreadsheet-ready CSV containing six columns: URL, Status, Action Recommended, Last Crawl, Coverage, and Mobile Usable—ready to drop into client reports, Looker Studio, or engineering tickets.',
  },
];

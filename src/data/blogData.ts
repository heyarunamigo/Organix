import crawledImg from '../assets/images/blog_crawled_not_indexed_1798615153133.jpg';
import sitemapImg from '../assets/images/blog_sitemap_audit_workflow_1798615151745.jpg';
import geoImg from '../assets/images/blog_geo_llms_guide_1798615151546.jpg';

export type BlogCategory = 'All' | 'Technical SEO' | 'Audits' | 'GEO & AI Search';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<BlogCategory, 'All'>;
  author: string;
  authorRole: string;
  publishedAt: string; // YYYY-MM-DD
  readTime: string;
  coverImage: string;
  coverAlt: string;
  sections: BlogSection[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'Technical SEO',
  'Audits',
  'GEO & AI Search',
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'fix-crawled-currently-not-indexed',
    title: 'How to Fix “Crawled – Currently Not Indexed” at Scale',
    excerpt:
      'A repeatable technical workflow for isolating why Googlebot skips valid URLs after crawling them—and which fixes actually move pages into the index.',
    category: 'Technical SEO',
    author: 'Maya Srinivasan',
    authorRole: 'Technical SEO Editor',
    publishedAt: '2026-12-20',
    readTime: '6 min read',
    coverImage: crawledImg,
    coverAlt: 'Minimalist studio desk with open notebook and cobalt bookmark ribbon beside tall windows',
    sections: [
      {
        heading: 'Why Googlebot crawls a page without indexing it',
        paragraphs: [
          'Unlike a robots.txt block or a noindex directive, “Crawled – currently not indexed” is not a hard error. It means Googlebot successfully downloaded your URL, evaluated its signals, and chose not to store it in the active index right now.',
          'When this status hits a handful of pages, inspecting them individually is easy. When it spreads across hundreds of product templates, blog archives, or programmatic landing pages, you need a batch list and a structured triage process.',
        ],
      },
      {
        heading: 'Step 1: Export the exact affected URL group',
        paragraphs: [
          'Start by loading your target sitemap or priority URL list into the Bulk Index Checker and filtering strictly to “Crawled - Currently not indexed.” Export the CSV so every URL sits alongside its last crawl date.',
        ],
        bullets: [
          'Group URLs by folder pattern (/blog/, /collections/, /docs/, /integrations/).',
          'Separate newly published URLs (under 14 days old) from pages sitting unindexed for months.',
          'Double-check any critical revenue URL with a live site: query to verify whether Search Console data is simply lagging.',
        ],
      },
      {
        heading: 'Step 2: Fix the three most common root causes',
        paragraphs: [
          'Across agency audits and e-commerce catalogs, the majority of persistent exclusions come down to perceived redundancy, weak internal discovery, or thin rendered value.',
        ],
        bullets: [
          'Near-duplicate templates: Consolidate overlapping comparison, city, or filter pages with canonical tags or sharper unique copy.',
          'Orphaned or buried links: Add contextual links from high-authority hub pages so Googlebot reaches priority pages within 2–3 clicks of the homepage.',
          'Client-side rendering bottlenecks: Verify primary headings, copy, and internal links exist in the rendered HTML returned to crawlers.',
        ],
        callout:
          'Avoid mass-resubmitting unchanged URLs. Improve content differentiation or internal linking first, then re-check the exact same CSV list 14 days later to measure recovery.',
      },
    ],
  },
  {
    slug: 'xml-sitemap-audit-checklist',
    title: 'XML Sitemap Audit Checklist for Agencies and E-commerce Teams',
    excerpt:
      'Keep your XML sitemaps limited to clean, canonical 200-OK pages so crawl budget flows straight to the URLs you actually want ranking.',
    category: 'Audits',
    author: 'Daniel Brooks',
    authorRole: 'Search Operations Lead',
    publishedAt: '2026-12-08',
    readTime: '5 min read',
    coverImage: sitemapImg,
    coverAlt: 'SEO strategist reviewing structured architecture workflow cards in a bright workspace',
    sections: [
      {
        heading: 'Treat sitemaps as a clean recommendation list',
        paragraphs: [
          'Your XML sitemap should list only indexable, canonical URLs that return HTTP 200 OK. When legacy redirects, parameterized URLs, or staging pages sneak into a sitemap, search engines receive conflicting instructions and slow down crawling your most important content.',
        ],
      },
      {
        heading: 'Five checks to run before every monthly report',
        paragraphs: [
          'Pull your sitemap or sitemap_index.xml into a bulk inspection run once a month—or immediately after any CMS, theme, or replatform deployment.',
        ],
        bullets: [
          'Remove every URL returning a 301/302 redirect and point straight to the final canonical destination.',
          'Strip pages carrying meta robots noindex or X-Robots-Tag headers from sitemap generation rules.',
          'Confirm excluded staging or thank-you pages are not listed in child sitemaps.',
          'Check last crawl dates across top commercial collections to spot stale sections early.',
          'Keep individual sitemap files under 50,000 URLs and split cleanly by content type (pages, blog, products).',
        ],
      },
      {
        heading: 'Turn findings into developer-ready tickets',
        paragraphs: [
          'Raw Search Console screenshots rarely get fixed quickly. Exporting a filtered CSV that maps every broken or excluded URL to its status and recommended action lets engineering and merchandising teams resolve root-cause template bugs in a single sprint.',
        ],
      },
    ],
  },
  {
    slug: 'geo-seo-llms-txt-guide',
    title: 'SEO + GEO Checklist: Preparing Your Site for Google and AI Search',
    excerpt:
      'Practical technical standards—from robots.txt crawler rules and JSON-LD schema to llms.txt—that help both traditional search engines and AI answer engines cite your site accurately.',
    category: 'GEO & AI Search',
    author: 'Elena Morales',
    authorRole: 'Organic Strategy Advisor',
    publishedAt: '2026-11-26',
    readTime: '5 min read',
    coverImage: geoImg,
    coverAlt: 'Two strategists planning structured content architecture beside a sunlit glass wall',
    sections: [
      {
        heading: 'How GEO complements classic technical SEO',
        paragraphs: [
          'Generative Engine Optimization (GEO) does not replace core SEO—it builds on top of it. AI answer engines and traditional search crawlers both rely on clean HTML structure, crawlable sitemaps, unambiguous canonical URLs, and verified factual summaries.',
        ],
      },
      {
        heading: 'Technical foundations to ship right away',
        paragraphs: [
          'Start with four concrete files and markup layers at your site root before publishing new content clusters:',
        ],
        bullets: [
          'robots.txt: Explicitly allow search engines and AI discovery bots (such as GPTBot, ClaudeBot, and PerplexityBot) while keeping private /api/ routes disallowed.',
          'llms.txt: Maintain a concise Markdown summary at /llms.txt listing your core URLs, target audiences, capabilities, and factual descriptions.',
          'JSON-LD Structured Data: Add WebApplication, HowTo, Article, and FAQPage schema so entities, steps, and direct answers parse reliably without ambiguity.',
          'Static Root Deployment: On static hosts like Vercel, place robots.txt, llms.txt, and sitemap.xml inside public/ so every build copies them straight to the root of your custom domain.',
        ],
      },
      {
        heading: 'Write clear, citable answers on every landing page',
        paragraphs: [
          'Beyond technical files, prioritize direct plain-language explanations, structured comparison tables, and attributable outcome statements. Pages that state clearly who the product is for, how it works, and its exact constraints earn higher inclusion rates in both search snippets and AI citations.',
        ],
        callout:
          'Verify your live root URLs—/robots.txt, /sitemap.xml, and /llms.txt—in an incognito browser tab after every production deploy so silent 404s never block discovery.',
      },
    ],
  },
];

export function formatBlogDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

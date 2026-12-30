import { useState, useMemo, useRef, FormEvent } from 'react';
import { Star, ArrowRight, CheckCircle, Search } from 'lucide-react';
import {
  CustomerReview,
  INITIAL_REVIEWS,
  REVIEW_AUDIENCES,
  ReviewAudience,
  formatReviewDate,
} from '../data/reviewsData';

const STORAGE_KEY = 'indexing-intelligence-custom-reviews';

interface CustomerReviewsPageProps {
  onJumpToChecker: () => void;
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${iconClass} ${
            value <= rating
              ? 'fill-amber-500 text-amber-500'
              : 'fill-transparent text-line-strong'
          }`}
        />
      ))}
    </div>
  );
}

export function CustomerReviewsPage({ onJumpToChecker }: CustomerReviewsPageProps) {
  const [customReviews, setCustomReviews] = useState<CustomerReview[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CustomerReview[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedAudience, setSelectedAudience] = useState<'All' | ReviewAudience>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'highest'>('newest');
  const [query, setQuery] = useState('');

  // Form state
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [audience, setAudience] = useState<ReviewAudience>('SEO Agencies');
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState('');
  const [body, setBody] = useState('');
  const [outcome, setOutcome] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const allReviews = useMemo(
    () => [...customReviews, ...INITIAL_REVIEWS],
    [customReviews]
  );

  const averageRating = useMemo(() => {
    if (!allReviews.length) return '0.0';
    const sum = allReviews.reduce((acc, item) => acc + item.rating, 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const fiveStarShare = useMemo(() => {
    if (!allReviews.length) return 0;
    const count = allReviews.filter((item) => item.rating === 5).length;
    return Math.round((count / allReviews.length) * 100);
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allReviews
      .filter((review) => {
        const matchesAudience =
          selectedAudience === 'All' || review.audience === selectedAudience;
        const matchesQuery =
          !q ||
          review.headline.toLowerCase().includes(q) ||
          review.body.toLowerCase().includes(q) ||
          review.company.toLowerCase().includes(q) ||
          review.author.toLowerCase().includes(q);
        return matchesAudience && matchesQuery;
      })
      .sort((a, b) => {
        if (sortOrder === 'highest' && b.rating !== a.rating) {
          return b.rating - a.rating;
        }
        return b.date.localeCompare(a.date);
      });
  }, [allReviews, selectedAudience, sortOrder, query]);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(false);

    if (!author.trim() || !company.trim() || !headline.trim() || !body.trim()) {
      setFormError('Please fill out your name, company, headline, and review text.');
      return;
    }

    const newReview: CustomerReview = {
      id: `custom-${Date.now()}`,
      author: author.trim(),
      role: role.trim() || 'SEO Specialist',
      company: company.trim(),
      audience,
      rating,
      headline: headline.trim(),
      body: body.trim(),
      outcome: outcome.trim() || 'Streamlined bulk Google index checks.',
      date: new Date().toISOString().split('T')[0],
    };

    const updated = [newReview, ...customReviews];
    setCustomReviews(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }

    setAuthor('');
    setRole('');
    setCompany('');
    setAudience('SEO Agencies');
    setRating(5);
    setHeadline('');
    setBody('');
    setOutcome('');
    setFormError(null);
    setSubmitted(true);
    setSelectedAudience('All');
    setQuery('');
  };

  return (
    <div className="bg-canvas">
      {/* Hero Header */}
      <section className="pt-14 pb-14 md:pt-20 md:pb-16 px-6 border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-accent mb-4">Customer Reviews</p>
              <h1 className="text-[clamp(2.1rem,4vw,3.25rem)] font-bold tracking-tight text-ink text-balance leading-[1.1] mb-4">
                How SEO teams use Indexing Intelligence in production
              </h1>
              <p className="text-base md:text-lg text-ink-secondary leading-relaxed">
                Feedback from agencies, e-commerce operators, content leaders, and engineers running bulk indexation audits every week.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-ink bg-canvas border border-line-strong hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Write a Review
              </button>
              <button
                type="button"
                onClick={onJumpToChecker}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try the Checker
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Flat bordered summary strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-line rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-line bg-canvas overflow-hidden">
            <div className="p-6">
              <p className="text-xs text-ink-muted mb-1.5">Average Rating</p>
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-bold text-ink tabular-nums tracking-tight">
                  {averageRating}
                </span>
                <StarRow rating={Math.round(Number(averageRating))} />
              </div>
            </div>
            <div className="p-6">
              <p className="text-xs text-ink-muted mb-1.5">Published Reviews</p>
              <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
                {allReviews.length}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-ink-muted mb-1.5">5-Star Share</p>
              <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
                {fiveStarShare}%
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-ink-muted mb-1.5">Teams Represented</p>
              <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">4</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Reviews Grid */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-10 border-b border-line">
            {/* Audience filter tabs */}
            <div
              role="tablist"
              aria-label="Filter reviews by team"
              className="flex flex-wrap gap-2"
            >
              {REVIEW_AUDIENCES.map((item) => {
                const isActive = selectedAudience === item;
                return (
                  <button
                    key={item}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setSelectedAudience(item)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-ink text-white border-ink'
                        : 'bg-surface text-ink-secondary border-line hover:text-ink hover:border-line-strong'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative sm:w-56">
                <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search reviews..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent transition-colors"
                />
              </div>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'newest' | 'highest')}
                aria-label="Sort reviews"
                className="px-3 py-2 text-xs font-medium bg-surface border border-line rounded-lg text-ink focus:border-accent cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="highest">Sort: Highest Rated</option>
              </select>
            </div>
          </div>

          {filteredReviews.length === 0 ? (
            <div className="border border-line rounded-xl bg-surface p-12 text-center">
              <p className="text-sm font-medium text-ink mb-1">No reviews match your filter</p>
              <p className="text-xs text-ink-muted mb-4">
                Try clearing the search query or selecting another team category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedAudience('All');
                  setQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-ink bg-canvas border border-line-strong hover:bg-surface-muted rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-surface border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex items-center gap-2">
                        <StarRow rating={review.rating} />
                        <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                          {review.rating}.0 / 5
                        </span>
                      </div>
                      <span className="text-xs text-ink-muted">
                        {formatReviewDate(review.date)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold tracking-tight text-ink leading-snug">
                      “{review.headline}”
                    </h2>

                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {review.body}
                    </p>
                  </div>

                  <div className="space-y-4 pt-5 border-t border-line">
                    <p className="text-xs font-medium text-ink">
                      Outcome: <span className="font-normal text-ink-secondary">{review.outcome}</span>
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-ink">{review.author}</p>
                        <p className="text-ink-muted">
                          {review.role}, {review.company}
                        </p>
                      </div>
                      <span className="text-ink-muted">{review.audience}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Submit Review Section */}
      <section
        ref={formRef}
        className="py-16 md:py-24 px-6 border-t border-line bg-surface scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <p className="text-sm font-medium text-accent mb-2">Share Feedback</p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">
              Submit your review
            </h2>
            <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
              Tell other SEO teams how you run bulk index checks with Indexing Intelligence and what changed in your workflow.
            </p>
          </div>

          {submitted && (
            <div
              role="status"
              className="mb-6 p-4 bg-status-indexed-bg border border-green-200 rounded-lg text-sm text-status-indexed flex items-center gap-2.5"
            >
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>Thank you—your review has been added to the page.</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-6 p-4 bg-status-error-bg border border-red-200 rounded-lg text-sm text-status-error"
            >
              {formError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-canvas border border-line rounded-xl p-6 md:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="review-author" className="block text-sm font-medium text-ink">
                  Full name
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="review-role" className="block text-sm font-medium text-ink">
                  Role
                </label>
                <input
                  id="review-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="SEO Manager"
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="review-company" className="block text-sm font-medium text-ink">
                  Company or site
                </label>
                <input
                  id="review-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Digital"
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="review-audience" className="block text-sm font-medium text-ink">
                  Team type
                </label>
                <select
                  id="review-audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as ReviewAudience)}
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink focus:border-accent cursor-pointer"
                >
                  <option value="SEO Agencies">SEO Agencies</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="SaaS & Content">SaaS &amp; Content</option>
                  <option value="Site Migrations">Site Migrations</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-ink">Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5 stars`}
                    className="p-1.5 rounded-lg border border-line bg-surface hover:border-line-strong cursor-pointer transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        value <= rating
                          ? 'fill-amber-500 text-amber-500'
                          : 'fill-transparent text-line-strong'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono text-xs text-ink-muted tabular-nums">
                  {rating}.0 / 5
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="review-headline" className="block text-sm font-medium text-ink">
                Summary headline
              </label>
              <input
                id="review-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Fastest way to audit our sitemap after deploys"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="review-body" className="block text-sm font-medium text-ink">
                Your experience
              </label>
              <textarea
                id="review-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe what you checked, how the workflow helped, and any results..."
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent resize-y"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="review-outcome" className="block text-sm font-medium text-ink">
                Measurable outcome <span className="text-ink-muted font-normal">(optional)</span>
              </label>
              <input
                id="review-outcome"
                type="text"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder="e.g., Audited 900 URLs in 10 minutes instead of half a day"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors cursor-pointer"
              >
                Publish Review
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

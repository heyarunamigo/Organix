import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  BlogCategory,
  formatBlogDate,
} from '../data/blogData';

interface BlogPageProps {
  activeSlug: string | null;
  onSelectPost: (slug: string) => void;
  onBackToList: () => void;
  onJumpToChecker: () => void;
}

export function BlogPage({
  activeSlug,
  onSelectPost,
  onBackToList,
  onJumpToChecker,
}: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activePost = activeSlug
    ? BLOG_POSTS.find((post) => post.slug === activeSlug) || null
    : null;

  // Individual Article Reader View (/blog/<slug>/)
  if (activeSlug) {
    if (!activePost) {
      return (
        <section className="py-24 px-6 bg-canvas">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="text-sm font-medium text-accent">Blog</p>
            <h1 className="text-3xl font-bold tracking-tight text-ink">
              Article not found
            </h1>
            <p className="text-sm text-ink-secondary">
              The article you requested could not be found. Browse all published guides below.
            </p>
            <button
              type="button"
              onClick={onBackToList}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </button>
          </div>
        </section>
      );
    }

    const relatedPosts = BLOG_POSTS.filter((post) => post.slug !== activePost.slug);

    return (
      <article className="bg-surface">
        {/* Article Header */}
        <header className="pt-12 pb-12 md:pt-16 md:pb-14 px-6 border-b border-line bg-canvas">
          <div className="max-w-4xl mx-auto space-y-6">
            <button
              type="button"
              onClick={onBackToList}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              All Articles
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
              <span className="text-accent">{activePost.category}</span>
              <span aria-hidden="true">·</span>
              <span>{formatBlogDate(activePost.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>

            <h1 className="text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-tight text-ink text-balance leading-[1.12]">
              {activePost.title}
            </h1>

            <p className="text-base md:text-lg text-ink-secondary leading-relaxed max-w-2xl">
              {activePost.excerpt}
            </p>

            <div className="pt-2 text-xs text-ink-muted">
              By <span className="font-semibold text-ink">{activePost.author}</span>
              <span aria-hidden="true"> · </span>
              <span>{activePost.authorRole}</span>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        <div className="max-w-4xl mx-auto px-6 -mt-1 pt-10">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-line bg-surface-muted">
            {!failedImages[activePost.slug] ? (
              <img
                src={activePost.coverImage}
                alt={activePost.coverAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activePost.slug]: true }))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-muted to-accent-subtle text-sm font-semibold text-ink">
                {activePost.category}
              </div>
            )}
          </div>
        </div>

        {/* Article Body */}
        <div className="max-w-3xl mx-auto px-6 py-12 md:py-16 space-y-10">
          {activePost.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-ink leading-snug">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[16px] text-ink-secondary leading-[1.72]"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2.5 pl-5 list-disc text-[15px] text-ink-secondary leading-relaxed">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              {section.callout && (
                <div className="mt-6 p-5 rounded-xl bg-accent-subtle border border-line text-sm text-ink leading-relaxed">
                  <span className="font-semibold text-accent mr-1.5">Practical note:</span>
                  {section.callout}
                </div>
              )}
            </section>
          ))}

          {/* Article CTA */}
          <div className="mt-12 p-6 md:p-8 rounded-xl bg-canvas border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1 max-w-md">
              <h3 className="text-lg font-bold tracking-tight text-ink">
                Audit your URLs with Indexing Intelligence
              </h3>
              <p className="text-sm text-ink-secondary">
                Inspect up to 2,000 URLs via the Search Console API and export a clean remediation CSV.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToChecker}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Bulk Checker
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Related Articles */}
        <section className="py-16 px-6 border-t border-line bg-canvas">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-bold tracking-tight text-ink mb-8">
              More articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedPosts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-surface border border-line rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-line-strong transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="text-accent font-medium">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-ink leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectPost(post.slug)}
                        className="text-left hover:text-accent transition-colors cursor-pointer"
                      >
                        {post.title}
                      </button>
                    </h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPost(post.slug)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors cursor-pointer self-start"
                  >
                    Read article
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      </article>
    );
  }

  // Blog Listing View (/blog/)
  const filteredPosts =
    selectedCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === selectedCategory);

  const [featuredPost, ...remainingPosts] = filteredPosts;

  return (
    <div className="bg-canvas">
      {/* Header */}
      <section className="pt-14 pb-12 md:pt-20 md:pb-14 px-6 border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-medium text-accent">Blog</p>
            <h1 className="text-[clamp(2.1rem,4vw,3.25rem)] font-bold tracking-tight text-ink text-balance leading-[1.1]">
              Technical SEO &amp; GEO guides
            </h1>
            <p className="text-base md:text-lg text-ink-secondary leading-relaxed">
              Practical playbooks on bulk indexation audits, sitemap hygiene, and preparing sites for both Google Search and AI answer engines.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter blog posts by category"
            className="flex flex-wrap gap-2 mt-10"
          >
            {BLOG_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-ink text-white border-ink'
                      : 'bg-canvas text-ink-secondary border-line hover:text-ink hover:border-line-strong'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Posts Listing */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          {featuredPost && (
            <article className="bg-surface border border-line rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 min-h-[240px] lg:min-h-[360px] bg-surface-muted overflow-hidden">
                {!failedImages[featuredPost.slug] ? (
                  <img
                    src={featuredPost.coverImage}
                    alt={featuredPost.coverAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [featuredPost.slug]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-muted to-accent-subtle text-sm font-semibold text-ink">
                    {featuredPost.category}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className="text-accent font-medium">{featuredPost.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatBlogDate(featuredPost.publishedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.readTime}</span>
                  </div>

                  <h2 className="text-2xl font-bold tracking-tight text-ink leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectPost(featuredPost.slug)}
                      className="text-left hover:text-accent transition-colors cursor-pointer"
                    >
                      {featuredPost.title}
                    </button>
                  </h2>

                  <p className="text-[15px] text-ink-secondary leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="pt-5 border-t border-line flex items-center justify-between gap-4">
                  <span className="text-xs text-ink-muted">
                    {featuredPost.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectPost(featuredPost.slug)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read article
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {remainingPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {remainingPosts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-surface border border-line rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] bg-surface-muted overflow-hidden border-b border-line">
                    {!failedImages[post.slug] ? (
                      <img
                        src={post.coverImage}
                        alt={post.coverAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [post.slug]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-muted to-accent-subtle text-sm font-semibold text-ink">
                        {post.category}
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="text-accent font-medium">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatBlogDate(post.publishedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>

                      <h2 className="text-xl font-bold tracking-tight text-ink leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectPost(post.slug)}
                          className="text-left hover:text-accent transition-colors cursor-pointer"
                        >
                          {post.title}
                        </button>
                      </h2>

                      <p className="text-sm text-ink-secondary leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-line flex items-center justify-between gap-4">
                      <span className="text-xs text-ink-muted">{post.author}</span>
                      <button
                        type="button"
                        onClick={() => onSelectPost(post.slug)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Read article
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

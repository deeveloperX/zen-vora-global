import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router";
import {
  HiArrowRight,
  HiCheckCircle,
  HiClock,
  HiCog,
  HiDocumentText,
  HiPencil,
  HiPlus,
  HiShieldCheck,
} from "react-icons/hi";
import { getDashboardSummary } from "../api/dashboard";

const quickLinks = [
  { label: "Blog posts", description: "Publish or edit articles", path: "/dashboard/blogs", icon: HiDocumentText },
  { label: "Services", description: "Update offerings on your site", path: "/dashboard/services", icon: HiCog },
  { label: "FAQs", description: "Keep visitor answers current", path: "/dashboard/faqs", icon: HiCheckCircle },
  { label: "Highlights", description: "Edit homepage benefits", path: "/dashboard/highlights", icon: HiShieldCheck },
  { label: "Legal documents", description: "Review policies and terms", path: "/dashboard/legal", icon: HiPencil },
];

function formatUpdatedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function DashboardLoadingSkeleton() {
  return (
    <div
      className="admin-dashboard-loading"
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard overview"
    >
      <span className="visually-hidden">Loading dashboard overview...</span>
      <div className="admin-dashboard-metrics" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="admin-dashboard-skeleton-card" key={index}>
            <span className="skeleton-icon" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line-secondary" />
          </div>
        ))}
      </div>
      <div className="admin-dashboard-lower-skeleton" aria-hidden="true">
        <div className="admin-dashboard-skeleton-panel" />
        <div className="admin-dashboard-skeleton-panel" />
      </div>
    </div>
  );
}

function PublishingProgress({ label, published, total }) {
  const percentage = total > 0 ? Math.round((published / total) * 100) : 0;

  return (
    <div className="admin-publishing-row">
      <div className="admin-publishing-row-heading">
        <span>{label}</span>
        <span className="admin-publishing-count">
          {published} <span>of {total} published</span>
        </span>
      </div>
      <div
        className="admin-publishing-track"
        role="progressbar"
        aria-label={`${label} published`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { adminName = "" } = useOutletContext() || {};
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadSummary = async () => {
      try {
        const data = await getDashboardSummary();
        if (active) setSummary(data);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load the dashboard overview.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, [retryCount]);

  const counts = summary?.counts;
  const firstName = adminName.trim().split(/\s+/)[0] || "Admin";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Date();
  const formattedDate = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(today);

  const metrics = counts
    ? [
        {
          label: "Published articles",
          value: counts.blogs.published,
          detail: `${counts.blogs.total} total blog posts`,
          icon: HiDocumentText,
          tone: "blue",
        },
        {
          label: "Draft articles",
          value: counts.blogs.drafts,
          detail: counts.blogs.drafts ? "Ready for review" : "No drafts waiting",
          icon: HiPencil,
          tone: "amber",
        },
        {
          label: "Published FAQs",
          value: counts.faqs.published,
          detail: `${counts.faqs.total} total questions`,
          icon: HiCheckCircle,
          tone: "green",
        },
        {
          label: "Services",
          value: counts.services.total,
          detail: "Listed on your website",
          icon: HiCog,
          tone: "violet",
        },
        {
          label: "Home highlights",
          value: counts.highlights.total,
          detail: "Homepage benefit cards",
          icon: HiShieldCheck,
          tone: "teal",
        },
        {
          label: "Legal documents",
          value: counts.legalDocuments.total,
          detail: "Policies and terms",
          icon: HiDocumentText,
          tone: "slate",
        },
      ]
    : [];

  const retryLoading = () => {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard-hero">
        <div className="admin-dashboard-hero-copy">
          <span className="admin-dashboard-eyebrow">ZenVora · Admin workspace</span>
          <h1>{greeting}, {firstName}</h1>
          <p>Here’s the latest on your website content and publishing.</p>
        </div>
        <div className="admin-dashboard-hero-meta">
          <span className="admin-dashboard-secure">
            <HiShieldCheck aria-hidden="true" />
            Secure workspace
          </span>
          <time dateTime={today.toISOString()}>{formattedDate}</time>
        </div>
        <div className="admin-dashboard-hero-orb" aria-hidden="true" />
      </section>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          <div>
            <strong>Dashboard data is unavailable.</strong>
            <span>{error}</span>
          </div>
          <button type="button" onClick={retryLoading}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <DashboardLoadingSkeleton />
      ) : counts ? (
        <>
          <section className="admin-dashboard-metrics" aria-label="Content summary">
            {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
              <article
                className={`admin-dashboard-metric admin-dashboard-metric--${tone}`}
                key={label}
              >
                <div className="admin-dashboard-metric-top">
                  <span>{label}</span>
                  <span className="admin-dashboard-metric-icon">
                    <Icon aria-hidden="true" />
                  </span>
                </div>
                <strong>{value}</strong>
                <small>{detail}</small>
              </article>
            ))}
          </section>

          <div className="admin-dashboard-content-grid">
            <div className="admin-dashboard-main-column">
              <section className="admin-dashboard-panel admin-dashboard-publishing">
                <div className="admin-dashboard-panel-heading">
                  <div>
                    <span className="admin-dashboard-section-label">Content health</span>
                    <h2>Publishing overview</h2>
                  </div>
                  <span className="admin-dashboard-panel-icon">
                    <HiCheckCircle aria-hidden="true" />
                  </span>
                </div>
                <p className="admin-dashboard-panel-description">
                  See how much of your editorial content is currently live.
                </p>
                <PublishingProgress
                  label="Blog posts"
                  published={counts.blogs.published}
                  total={counts.blogs.total}
                />
                <PublishingProgress
                  label="FAQs"
                  published={counts.faqs.published}
                  total={counts.faqs.total}
                />
              </section>

              <section className="admin-dashboard-panel admin-dashboard-activity">
                <div className="admin-dashboard-panel-heading">
                  <div>
                    <span className="admin-dashboard-section-label">Latest changes</span>
                    <h2>Recently updated</h2>
                  </div>
                  <span className="admin-dashboard-panel-icon">
                    <HiClock aria-hidden="true" />
                  </span>
                </div>
                {summary.recentActivity.length > 0 ? (
                  <ul className="admin-dashboard-activity-list">
                    {summary.recentActivity.map((item) => (
                      <li key={`${item.type}-${item._id}`}>
                        <Link to={item.path} className="admin-dashboard-activity-link">
                          <span className="admin-dashboard-activity-mark" aria-hidden="true">
                            <HiPencil />
                          </span>
                          <span className="admin-dashboard-activity-copy">
                            <strong>{item.title}</strong>
                            <small>{item.type}</small>
                          </span>
                          <time dateTime={item.updatedAt}>
                            {formatUpdatedAt(item.updatedAt)}
                          </time>
                          <HiArrowRight className="admin-dashboard-activity-arrow" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="admin-dashboard-empty">
                    <HiDocumentText aria-hidden="true" />
                    <p>No content has been added yet.</p>
                    <span>Once you make changes, they’ll show up here.</span>
                  </div>
                )}
              </section>
            </div>

            <aside className="admin-dashboard-panel admin-dashboard-quick-links">
              <div className="admin-dashboard-panel-heading">
                <div>
                  <span className="admin-dashboard-section-label">Shortcuts</span>
                  <h2>Manage content</h2>
                </div>
                <span className="admin-dashboard-panel-icon">
                  <HiPlus aria-hidden="true" />
                </span>
              </div>
              <p className="admin-dashboard-panel-description">
                Jump straight into a content area.
              </p>
              <nav aria-label="Content management shortcuts">
                {quickLinks.map(({ label, description, path, icon: Icon }) => (
                  <Link to={path} className="admin-dashboard-quick-link" key={path}>
                    <span className="admin-dashboard-quick-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                    <HiArrowRight aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}

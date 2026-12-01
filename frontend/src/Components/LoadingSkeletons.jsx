function LoadingStatus({ label, children, className = "" }) {
  return (
    <div
      className={className}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={`Loading ${label}`}
    >
      <span className="visually-hidden">Loading {label}...</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function SkeletonLines({ count = 2, className = "" }) {
  return (
    <div className={`skeleton-lines ${className}`}>
      {Array.from({ length: count }, (_, index) => (
        <span
          className={`skeleton-line${index > 0 ? " skeleton-line-secondary" : ""}`}
          key={index}
          style={{ width: `${index === count - 1 ? 62 : 88 - index * 9}%` }}
        />
      ))}
    </div>
  );
}

export function ServicesSkeleton() {
  return (
    <LoadingStatus label="services" className="services-skeleton-status">
      <div className="row g-3 justify-content-center align-items-stretch">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            className="col-12 col-sm-6 col-md-4 col-lg"
            key={index}
            style={{ minWidth: "220px" }}
          >
            <div className="card h-100 border-0 rounded-4 shadow-sm overflow-hidden">
              <div className="skeleton-block skeleton-service-image" />
              <div className="card-body p-3 pt-4 text-center">
                <span className="skeleton-icon skeleton-service-icon" />
                <span className="skeleton-line skeleton-service-title" />
                <SkeletonLines count={3} className="align-items-center" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </LoadingStatus>
  );
}

export function FaqsSkeleton() {
  return (
    <LoadingStatus label="FAQs" className="accordion-skeleton col-12">
      <div className="accordion accordion-flush shadow-sm rounded-4 overflow-hidden bg-white">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="skeleton-faq-row" key={index}>
            <SkeletonLines count={1} />
          </div>
        ))}
      </div>
    </LoadingStatus>
  );
}

export function BlogCardsSkeleton() {
  return (
    <LoadingStatus label="articles" className="blog-cards-skeleton">
      <div className="row g-4 justify-content-center">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="col-12 col-md-6 col-lg-6" key={index}>
            <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden bg-white">
              <div className="ratio ratio-16x9">
                <div className="skeleton-block skeleton-cover" />
              </div>
              <div className="card-body p-4 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="skeleton-pill" />
                    <span className="skeleton-line skeleton-read-time" />
                  </div>
                  <SkeletonLines count={2} className="mb-3" />
                  <SkeletonLines count={3} />
                </div>
                <div className="d-flex align-items-center justify-content-between pt-3 mt-4 border-top">
                  <div className="d-flex align-items-center gap-2">
                    <span className="skeleton-icon skeleton-author-avatar" />
                    <span className="skeleton-line skeleton-author-name" />
                  </div>
                  <span className="skeleton-pill skeleton-read-button" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </LoadingStatus>
  );
}

export function BlogDetailsSkeleton() {
  return (
    <LoadingStatus label="article" className="blog-details-skeleton">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <span className="skeleton-line skeleton-back-link mb-4" />
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="skeleton-pill" />
              <span className="skeleton-line skeleton-meta" />
              <span className="skeleton-line skeleton-meta" />
            </div>
            <SkeletonLines count={2} className="blog-title-skeleton mb-4" />
            <div className="d-flex align-items-center gap-3 pb-4 mb-4 border-bottom">
              <span className="skeleton-icon skeleton-author-avatar" />
              <SkeletonLines count={2} className="blog-author-skeleton" />
            </div>
            <div className="ratio ratio-16x9 rounded-4 overflow-hidden mb-5">
              <div className="skeleton-block skeleton-cover" />
            </div>
            <SkeletonLines count={7} className="blog-content-skeleton mb-5" />
            <div className="skeleton-cta rounded-4 p-4 p-md-5">
              <SkeletonLines count={3} className="align-items-center" />
              <span className="skeleton-pill skeleton-cta-button" />
            </div>
          </div>
        </div>
      </div>
    </LoadingStatus>
  );
}

export function LegalDocumentSkeleton({ backgroundClass = "bg-white" }) {
  return (
    <LoadingStatus
      label="legal document"
      className={`legal-document-skeleton ${backgroundClass}`}
    >
      <div className="container py-4">
        <div className="skeleton-legal-banner rounded-4 p-4 p-md-5 mb-4">
          <span className="skeleton-pill mb-3" />
          <SkeletonLines count={2} className="legal-banner-copy" />
          <span className="skeleton-line skeleton-updated-date mt-3" />
        </div>
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
          <SkeletonLines count={3} className="mb-4" />
          <hr className="my-4" />
          {Array.from({ length: 4 }, (_, index) => (
            <div className="mb-4" key={index}>
              <span className="skeleton-line skeleton-section-title mb-3" />
              <SkeletonLines count={3} />
              <SkeletonLines count={2} className="mt-3 legal-list-skeleton" />
            </div>
          ))}
        </div>
      </div>
    </LoadingStatus>
  );
}

function SkeletonLines({ count = 2, className = "" }) {
  return (
    <div className={`skeleton-lines ${className}`}>
      {Array.from({ length: count }, (_, index) => (
        <span
          className={`skeleton-line${index > 0 ? " skeleton-line-secondary" : ""}`}
          key={index}
          style={{ width: `${index === count - 1 ? 58 : 88 - index * 10}%` }}
        />
      ))}
    </div>
  );
}

function AdminLoadingStatus({ label, children }) {
  return (
    <div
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

export function HighlightsManagementSkeleton() {
  return (
    <AdminLoadingStatus label="highlights">
      <div className="container-fluid p-0">
        <div className="admin-page-header d-flex justify-content-between align-items-center gap-3 mb-4">
          <div className="admin-page-header-copy">
            <span className="skeleton-line skeleton-admin-eyebrow mb-2" />
            <span className="skeleton-line skeleton-admin-heading mb-2" />
            <span className="skeleton-line skeleton-admin-subheading" />
          </div>
          <span className="skeleton-pill skeleton-admin-button" />
        </div>
        <div className="d-grid gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="card border-0 shadow-sm rounded-3" key={index}>
              <div className="card-body d-flex align-items-center gap-3">
                <span className="skeleton-icon skeleton-highlight-icon" />
                <SkeletonLines count={2} className="flex-grow-1" />
                <div className="skeleton-actions">
                  <span className="skeleton-icon" />
                  <span className="skeleton-icon" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLoadingStatus>
  );
}

export function LegalManagementSkeleton() {
  return (
    <AdminLoadingStatus label="legal documents">
      <div className="container-fluid p-0">
        <div className="admin-page-header admin-page-header-simple mb-4">
          <div className="admin-page-header-copy">
            <span className="skeleton-line skeleton-admin-eyebrow mb-2" />
            <span className="skeleton-line skeleton-admin-heading mb-2" />
            <span className="skeleton-line skeleton-admin-subheading" />
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center border-bottom mb-4 pb-2">
          <div className="d-flex gap-3">
            <span className="skeleton-pill skeleton-legal-tab" />
            <span className="skeleton-pill skeleton-legal-tab" />
          </div>
          <span className="skeleton-pill skeleton-section-count" />
        </div>
        <div className="card border-0 shadow-sm rounded-3 mb-4">
          <div className="card-body p-4">
            <span className="skeleton-line skeleton-section-title mb-4" />
            <div className="row g-3">
              <div className="col-md-6">
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-field" />
              </div>
              <div className="col-md-6">
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-field" />
              </div>
              <div className="col-12">
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-textarea" />
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="skeleton-line skeleton-section-title" />
          <span className="skeleton-pill skeleton-add-section" />
        </div>
        <div className="d-grid gap-3">
          {Array.from({ length: 2 }, (_, index) => (
            <div className="card border-0 shadow-sm rounded-3" key={index}>
              <div className="card-body p-4">
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-field mb-3" />
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-textarea mb-3" />
                <span className="skeleton-line skeleton-field-label mb-2" />
                <span className="skeleton-block skeleton-textarea" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLoadingStatus>
  );
}

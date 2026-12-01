const skeletonColumns = {
  services: [
    { label: "Service Title", kind: "title" },
    { label: "Icon", kind: "icon" },
    { label: "Description", kind: "text" },
    { label: "Order", kind: "text" },
    { label: "Actions", kind: "actions" },
  ],
  faqs: [
    { label: "Question", kind: "title" },
    { label: "Answer", kind: "text" },
    { label: "Order", kind: "text" },
    { label: "Status", kind: "badge" },
    { label: "Actions", kind: "actions" },
  ],
  blogs: [
    { label: "Title", kind: "title" },
    { label: "Category", kind: "badge" },
    { label: "Author", kind: "text" },
    { label: "Read Time", kind: "text" },
    { label: "Actions", kind: "actions" },
  ],
};

function SkeletonCell({ kind, rowIndex, columnIndex }) {
  if (kind === "actions") {
    return (
      <div className="skeleton-actions">
        <span className="skeleton-icon" />
        <span className="skeleton-icon" />
      </div>
    );
  }

  if (kind === "icon") {
    return <span className="skeleton-icon" />;
  }

  if (kind === "badge") {
    return <span className="skeleton-pill" />;
  }

  const width = 52 + ((rowIndex * 17 + columnIndex * 13) % 41);

  return (
    <div className="skeleton-lines">
      <span className="skeleton-line" style={{ width: `${width}%` }} />
      {kind === "title" && (
        <span
          className="skeleton-line skeleton-line-secondary"
          style={{ width: `${Math.max(width - 24, 28)}%` }}
        />
      )}
    </div>
  );
}

export default function AdminTableSkeleton({ type }) {
  const columns = skeletonColumns[type];
  const label = type === "faqs" ? "FAQs" : type;

  return (
    <div
      className="table-responsive admin-table-responsive"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={`Loading ${label}`}
      tabIndex={0}
    >
      <span className="visually-hidden">Loading {label}...</span>
      <table className="table table-hover align-middle mb-0" aria-hidden="true">
        <thead className="table-light text-secondary small text-uppercase">
          <tr>
            {columns.map((column) => (
              <th
                className={`py-3${column === columns[0] ? " ps-4" : ""}`}
                key={column.label}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }, (_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((column, columnIndex) => (
                <td
                  className={columnIndex === 0 ? "ps-4" : ""}
                  key={column.label}
                >
                  <SkeletonCell
                    kind={column.kind}
                    rowIndex={rowIndex}
                    columnIndex={columnIndex}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

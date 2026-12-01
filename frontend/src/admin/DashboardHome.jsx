import { Link } from "react-router";
import {
  HiArrowRight,
  HiDocumentText,
  HiCog,
  HiShieldCheck,
} from "react-icons/hi";

const modules = [
  {
    title: "Blog Posts",
    category: "Content",
    description: "Create, update, and publish articles and announcements.",
    action: "Manage blogs",
    path: "/dashboard/blogs",
    icon: HiDocumentText,
    variant: "content",
  },
  {
    title: "Services",
    category: "Offerings",
    description: "Keep your service offerings and descriptions up to date.",
    action: "Manage services",
    path: "/dashboard/services",
    icon: HiCog,
    variant: "services",
  },
  {
    title: "Legal Documents",
    category: "Compliance",
    description: "Review and update your privacy policy and terms.",
    action: "Manage legal",
    path: "/dashboard/legal",
    icon: HiShieldCheck,
    variant: "compliance",
  },
];

export default function DashboardHome() {
  return (
    <div className="container-fluid px-0">
      <div className="admin-page-header d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div className="admin-page-header-copy">
          <h2 className="fw-bold text-dark mb-1">Dashboard Overview</h2>
          <p className="text-muted small mb-0">
            Welcome back, Admin. Here is a quick snapshot of your CMS modules.
          </p>
        </div>
        <span className="admin-page-badge badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-semibold">
          <HiShieldCheck className="me-1" aria-hidden="true" /> Secure Session
          Active
        </span>
      </div>

      <div className="row g-4 mb-4">
        {modules.map(({ title, category, description, action, path, icon: Icon, variant }) => (
          <div className="col-12 col-md-6 col-xl-4" key={path}>
            <article className={`admin-module-card admin-module-card--${variant} card h-100`}>
              <div className="card-body d-flex flex-column p-4">
                <div className="admin-module-heading d-flex align-items-center gap-3 mb-3">
                  <div className="admin-module-icon">
                    <Icon aria-hidden="true" />
                  </div>
                  <div className="admin-module-copy">
                    <h3 className="admin-module-title mb-1">{title}</h3>
                    <span className="admin-module-category">{category}</span>
                  </div>
                </div>
                <p className="admin-module-description text-muted mb-4">
                  {description}
                </p>
                <Link
                  to={path}
                  className="admin-module-action mt-auto"
                  aria-label={action}
                >
                  <span>{action}</span>
                  <span className="admin-module-action-icon">
                    <HiArrowRight aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  );
}

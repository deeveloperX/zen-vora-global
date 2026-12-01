import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import {
  HiHome,
  HiDocumentText,
  HiCog,
  HiStar,
  HiQuestionMarkCircle,
  HiShieldCheck,
  HiChevronLeft,
  HiChevronRight,
  HiOutlineLogout,
} from "react-icons/hi";

export default function AdminSidebar({ isCollapsed, toggleSidebar, adminName }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationRef = useRef(null);
  const [hasMoreNavigation, setHasMoreNavigation] = useState(false);

  useEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) return;

    const activeLink = navigation.querySelector(".admin-sidebar-link.active");
    if (window.matchMedia("(max-width: 767.98px)").matches) {
      activeLink?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) return;

    const updateScrollHint = () => {
      setHasMoreNavigation(
        navigation.scrollLeft + navigation.clientWidth < navigation.scrollWidth - 1,
      );
    };

    updateScrollHint();
    navigation.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint);

    return () => {
      navigation.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
    };
  }, []);

  const handleLogout = () => {
    navigate('/admin', {
      replace: true,
      state: { logout: true },
    });
  };
  return (
    <div
      className={`admin-sidebar-panel d-flex flex-column flex-shrink-0 p-3 bg-light border-end ${isCollapsed ? "is-collapsed" : "is-expanded"}`}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: isCollapsed ? "80px" : "280px",
        height: "100vh",
        zIndex: 1030,
        overflow: "hidden",
      }}
    >
      <div className={`d-flex align-items-center mb-4 px-2 pt-2 ${isCollapsed ? 'justify-content-center flex-column gap-3' : 'justify-content-between'}`}>
        <div className="d-flex align-items-center overflow-hidden">
          <div className="a bg-opacity-10 text-primary p-2 rounded-3 me-2 fw-bold fs-5 flex-shrink-0">
            ZV
          </div>
          <div className="admin-sidebar-brand-copy">
            <span className="fs-5 fw-bold text-dark d-block text-truncate">Admin</span>
            <small className="text-muted text-truncate d-block admin-sidebar-label">
              {adminName}
            </small>
          </div>
        </div>
        
        {/* Toggle Button */}
        <button 
          onClick={toggleSidebar} 
          className="admin-sidebar-toggle btn btn-light border btn-sm rounded-circle p-1 d-flex align-items-center justify-content-center shadow-sm"
          style={{ width: '32px', height: '32px', flexShrink: 0 }}
          title={isCollapsed ? "Show navigation" : "Hide navigation"}
          aria-label={isCollapsed ? "Show navigation" : "Hide navigation"}
          aria-controls="admin-sidebar-navigation"
        >
          {isCollapsed ? <HiChevronRight className="fs-5" /> : <HiChevronLeft className="fs-5" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div
        className={`admin-sidebar-nav-viewport mb-auto ${hasMoreNavigation ? "has-more-navigation" : ""}`}
      >
        <ul
          ref={navigationRef}
          id="admin-sidebar-navigation"
          className="nav nav-pills flex-column gap-2"
        >
          <li className="nav-item">
            <NavLink
              to="/dashboard"
              end
              className="nav-link admin-sidebar-link"
              title="Dashboard"
            >
              <HiHome className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">Overview</span>
            </NavLink>
          </li>

          <li className="nav-item">
            <NavLink
              to="/dashboard/blogs"
              className="nav-link admin-sidebar-link"
              title="Blog Management"
            >
              <HiDocumentText className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">Blogs</span>
            </NavLink>
          </li>

          <li className="nav-item">
            <NavLink
              to="/dashboard/services"
              className="nav-link admin-sidebar-link"
              title="Service Management"
            >
              <HiCog className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">Services</span>
            </NavLink>
          </li>

          <li className="nav-item">
            <NavLink
              to="/dashboard/highlights"
              className="nav-link admin-sidebar-link"
              title="Website Highlights"
            >
              <HiStar className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">Highlights</span>
            </NavLink>
          </li>

          <li className="nav-item">
            <NavLink
              to="/dashboard/faqs"
              className="nav-link admin-sidebar-link"
              title="FAQ Management"
            >
              <HiQuestionMarkCircle className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">FAQs</span>
            </NavLink>
          </li>

          <li className="nav-item">
            <NavLink
              to="/dashboard/legal"
              className="nav-link admin-sidebar-link"
              title="Legal Documents"
            >
              <HiShieldCheck className="fs-5 flex-shrink-0 admin-sidebar-icon" />
              <span className="admin-sidebar-label">Legal Documents</span>
            </NavLink>
          </li>
        </ul>
        <span className="admin-sidebar-scroll-cue" aria-hidden="true">
          <HiChevronRight />
        </span>
      </div>

      {/* Footer User Info / Status inside sidebar */}
      <div className="admin-sidebar-footer pt-3 border-top mt-auto">
        <div
          className={`d-flex align-items-center p-2 bg-light rounded-3 ${isCollapsed ? "justify-content-center" : ""}`}
        >
          <button
            type="button"
            onClick={handleLogout}
            className={`btn btn-outline-danger btn-sm fw-semibold ${isCollapsed ? "p-2" : "px-3 w-100"}`}
            aria-label="Logout"
            title="Logout"
          >
            <HiOutlineLogout className="fs-5" aria-hidden="true" />
            {!isCollapsed && <span className="admin-sidebar-logout-label ms-2">Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

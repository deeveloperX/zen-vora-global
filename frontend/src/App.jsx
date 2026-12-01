import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  useLocation,
  Navigate,
} from "react-router";
import "./App.css";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Footer from "./Components/Footer";
import TopBar from "./Components/TopBar";
import Navbar from "./Components/Navbar";
import ScrollToTop from "./Components/ScrollToTop";
import Contact from "./Pages/Contact";
import Blogs from "./Pages/Blogs";
import BlogDetails from "./Pages/BlogDetails";
import FaqPage from "./Pages/FaqPage";
import ServicesPage from "./Pages/ServicesPage";
import PrivacyPolicy from "./Pages/PrivacyPolicy";
import TermsConditions from "./Pages/TermsConditions";
import { FloatingWhatsApp } from "react-floating-whatsapp";
import logo from "./assets/android-chrome-192x192.png";
import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/Components/AdminLayout";
import DashboardHome from "./admin/DashboardHome";
import BlogManagement from "./admin/BlogManagement";
import ServiceManagement from "./admin/ServiceManagement";
import FaqManagement from "./admin/FaqManagement";
import LegalManagement from "./admin/LegalManagement";
import HighlightsManagement from "./admin/HighlightsManagement";

// Create a Layout component to check the current route location
function Layout() {
  const { pathname } = useLocation();

  // Define routes where global headers, footers, and floating elements should be hidden
  const hideGlobalElements =
    pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  return (
    <>
      <ScrollToTop />
      {!hideGlobalElements && <TopBar />}
      {!hideGlobalElements && <Navbar />}

      <Outlet />

      {!hideGlobalElements && <Footer />}

      {!hideGlobalElements && (
        <FloatingWhatsApp
          phoneNumber="923203664619"
          accountName="ZenVora Global"
          statusMessage="We're here to help!"
          chatMessage="Hello! How can we help you?"
          notificationClassName="floating-whatsapp-notification"
          notificationStyle={{ backgroundColor: "#d50d0d" }}
          avatar={logo}
          className="custom-chatbox"
          allowClickAway={true}
          darkMode={true}
        />
      )}
    </>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      { path: "support", element: <Contact /> },
      { path: "blogs", element: <Blogs /> },
      { path: "blogs/:slug", element: <BlogDetails /> },
      { path: "faqs", element: <FaqPage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "privacy-policy", element: <PrivacyPolicy /> },
      { path: "terms-conditions", element: <TermsConditions /> },
      { path: "admin", element: <AdminLogin /> },
      { path: "admin/login", element: <Navigate to="/admin" replace /> },
      {
        path: "dashboard",
        element: <AdminLayout />,
        children: [
          { index: true, element: <DashboardHome /> },
          { path: "blogs", element: <BlogManagement /> },
          { path: "services", element: <ServiceManagement /> },
          { path: "highlights", element: <HighlightsManagement /> },
          { path: "faqs", element: <FaqManagement /> },
          { path: "legal", element: <LegalManagement /> },
        ],
      },
    ],
  },
]);

function App() {
  return (
    <div className="overflow-x-hidden">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;

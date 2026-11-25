import { useState, useEffect } from "react";
import { BsCheckCircleFill } from "react-icons/bs";
import { getLegalDocBySlug } from "../api/legal";

const PrivacyPolicy = () => {
  const [privacyData, setPrivacyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPrivacy = async () => {
      try {
        setLoading(true);
        const data = await getLegalDocBySlug("privacy-policy");
        setPrivacyData(data);
      } catch (err) {
        console.error("Failed to fetch privacy policy", err);
        setError("Failed to load Privacy Policy from server.");
      } finally {
        setLoading(false);
      }
    };
    fetchPrivacy();
  }, []);

  if (loading) {
    return (
      <div className="bg-white py-5 text-center">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-2 small">Loading privacy policy...</p>
      </div>
    );
  }

  if (error || !privacyData) {
    return (
      <div className="bg-white py-5 text-center">
        <div className="container">
          <div className="alert alert-danger">{error || "Document not found."}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-3">
      <div className="container py-4">
        {/* Header Banner Card */}
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 mb-4 bg-myPrimary text-white">
          <span className="badge bg-mySecondary text-dark align-self-start mb-3 px-3 py-2 fw-semibold">
            Legal Documentation
          </span>
          <h1 className="display-5 fw-bold mb-2">{privacyData.title}</h1>
          <p className="text-white-50 mb-0">
            Last Updated: {privacyData.lastUpdated}
          </p>
        </div>

        {/* Content Body */}
        <div className="row g-4">
          <div className="col-lg-12">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
              <p className="lead text-muted mb-4">{privacyData.introduction}</p>
              <hr className="my-4 text-muted opacity-25" />

              {privacyData.sections.map((section, index) => (
                <div key={section._id || index} className="mb-4">
                  <h3 className="h4 fw-bold text-dark mb-3">{section.title}</h3>
                  <p className="text-muted">{section.content}</p>

                  {section.list && section.list.length > 0 && (
                    <ul className="list-group list-group-flush my-3">
                      {section.list.map((item, i) => (
                        <li
                          key={i}
                          className="list-group-item bg-transparent border-0 text-muted py-1 ps-0"
                        >
                          <BsCheckCircleFill
                            className="text-warning me-2"
                            aria-hidden="true"
                          />{" "}
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
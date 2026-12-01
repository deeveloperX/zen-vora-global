import { useState, useEffect, useRef, useCallback } from "react";
import { useBeforeUnload, useBlocker } from "react-router";
import { HiPlus, HiTrash } from "react-icons/hi";
import { getLegalDocBySlug, updateLegalDoc } from "../api/legal";
import useToast from "./Components/useToast";
import ConfirmDeleteModal from "./Components/ConfirmDeleteModal";
import { LegalManagementSkeleton } from "./Components/AdminPageSkeletons";

const emptySectionForm = {
  title: "",
  content: "",
  listItems: "",
};

const getEditableDocument = (document) =>
  JSON.stringify({
    title: document.title,
    introduction: document.introduction,
    sections: (document.sections || []).map((section) => ({
      title: section.title,
      content: section.content,
      list: section.list || [],
    })),
  });

export default function LegalManagement() {
  const showToast = useToast();
  const [documents, setDocuments] = useState({
    privacy: null,
    terms: null,
  });
  const [savedDocuments, setSavedDocuments] = useState({
    privacy: null,
    terms: null,
  });
  const [activeDocument, setActiveDocument] = useState("privacy");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingDocument, setPendingDocument] = useState(null);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState(null);
  const [newSection, setNewSection] = useState(emptySectionForm);
  const [sectionFormError, setSectionFormError] = useState("");
  const lastSectionRef = useRef(null);
  const scrollToAddedSection = useRef(false);

  // Fetch legal documents from backend on mount
  useEffect(() => {
    const fetchLegalDocs = async () => {
      try {
        setLoading(true);
        const [privacyRes, termsRes] = await Promise.all([
          getLegalDocBySlug("privacy-policy"),
          getLegalDocBySlug("terms-conditions"),
        ]);
        setDocuments({
          privacy: privacyRes,
          terms: termsRes,
        });
        setSavedDocuments({
          privacy: privacyRes,
          terms: termsRes,
        });
      } catch (err) {
        console.error("Failed to fetch legal documents", err);
        setError("Failed to load legal documents from database.");
      } finally {
        setLoading(false);
      }
    };

    fetchLegalDocs();
  }, []);

  const document = documents[activeDocument];
  const savedDocument = savedDocuments[activeDocument];
  const hasUnsavedChanges =
    Boolean(document && savedDocument) &&
    getEditableDocument(document) !== getEditableDocument(savedDocument);
  const blocker = useBlocker(hasUnsavedChanges);

  useBeforeUnload(
    useCallback(
      (event) => {
        if (hasUnsavedChanges) {
          event.preventDefault();
          event.returnValue = "";
        }
      },
      [hasUnsavedChanges],
    ),
  );

  useEffect(() => {
    if (scrollToAddedSection.current) {
      scrollToAddedSection.current = false;
      lastSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [documents]);

  const updateDocument = (field, value) => {
    setDocuments({
      ...documents,
      [activeDocument]: { ...document, [field]: value },
    });
  };

  const updateSection = (index, field, value) => {
    const sections = document.sections.map((section, sectionIndex) =>
      sectionIndex === index
        ? {
            ...section,
            [field]:
              field === "list"
                ? value.split("\n").filter((item) => item.trim())
                : value,
          }
        : section,
    );
    updateDocument("sections", sections);
  };

  const openAddSection = () => {
    setNewSection(emptySectionForm);
    setSectionFormError("");
    setShowSectionModal(true);
  };

  const saveSections = async (sections) => {
    if (saving) {
      return false;
    }

    const documentKey = activeDocument;
    setSaving(true);
    try {
      const updated = await updateLegalDoc(document._id, { sections });
      setDocuments((currentDocuments) => ({
        ...currentDocuments,
        [documentKey]: {
          ...currentDocuments[documentKey],
          sections: updated.sections,
          lastUpdated: updated.lastUpdated,
        },
      }));
      setSavedDocuments((currentDocuments) => ({
        ...currentDocuments,
        [documentKey]: updated,
      }));
      return true;
    } catch (err) {
      console.error("Failed to save legal document sections", err);
      showToast("Failed to save section changes.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addSection = async (event) => {
    event.preventDefault();
    if (!newSection.title.trim() || !newSection.content.trim()) {
      setSectionFormError("Enter a section title and content.");
      return;
    }

    const section = {
      title: newSection.title.trim(),
      content: newSection.content.trim(),
      list: newSection.listItems
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    const saved = await saveSections([...document.sections, section]);
    if (!saved) {
      return;
    }

    scrollToAddedSection.current = true;
    setShowSectionModal(false);
    showToast("Section added and saved.");
  };

  const confirmRemoveSection = async () => {
    if (!sectionToDelete) {
      return;
    }

    const saved = await saveSections(
      document.sections.filter(
        (_, sectionIndex) => sectionIndex !== sectionToDelete.index,
      ),
    );
    if (saved) {
      setSectionToDelete(null);
      showToast("Section deleted and saved.");
    }
  };

  const saveCurrentDocument = async () => {
    if (saving) {
      return false;
    }

    setError("");
    setSaving(true);
    const documentKey = activeDocument;

    try {
      // Automatically update the 'lastUpdated' string to current date/time before saving
      const currentDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const payload = {
        ...document,
        lastUpdated: currentDate,
      };

      const updated = await updateLegalDoc(document._id, payload);

      setDocuments((currentDocuments) => ({
        ...currentDocuments,
        [documentKey]: updated,
      }));
      setSavedDocuments((currentDocuments) => ({
        ...currentDocuments,
        [documentKey]: updated,
      }));

      showToast("Legal document updated.");
      return true;
    } catch (err) {
      console.error("Failed to save changes", err);
      showToast("Failed to save changes to the database.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveChanges = (event) => {
    event.preventDefault();
    saveCurrentDocument();
  };

  const requestDocumentChange = (nextDocument) => {
    if (nextDocument === activeDocument) {
      return;
    }
    if (hasUnsavedChanges) {
      setPendingDocument(nextDocument);
      return;
    }
    setActiveDocument(nextDocument);
  };

  const stayOnPage = () => {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
    setPendingDocument(null);
  };

  const discardAndContinue = () => {
    if (blocker.state === "blocked") {
      blocker.proceed();
      return;
    }

    if (pendingDocument) {
      const nextDocument = pendingDocument;
      setDocuments((currentDocuments) => ({
        ...currentDocuments,
        [activeDocument]: savedDocuments[activeDocument],
      }));
      setActiveDocument(nextDocument);
      setPendingDocument(null);
    }
  };

  const saveAndContinue = async () => {
    const saved = await saveCurrentDocument();
    if (!saved) {
      return;
    }

    if (blocker.state === "blocked") {
      blocker.proceed();
    } else if (pendingDocument) {
      setActiveDocument(pendingDocument);
      setPendingDocument(null);
    }
  };

  if (loading) {
    return <LegalManagementSkeleton />;
  }

  if (!document) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-danger">
          Could not load document data. Make sure your database is seeded with legal documents.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-0">
      <div className="admin-page-header admin-page-header-simple mb-4">
        <div className="admin-page-header-copy">
          <p className="text-uppercase text-secondary small fw-bold mb-1">
            Website content
          </p>
          <h1 className="h3 fw-bold text-dark mb-1">Legal documents</h1>
          <p className="text-muted small mb-0">
            Section additions and deletions save automatically. Use Save
            document for other edits.
          </p>
        </div>
      </div>

      <div className="admin-section-header d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom mb-4">
        <div
          className="nav nav-tabs border-0"
          role="tablist"
          aria-label="Legal documents"
        >
          <button
            type="button"
            className={`nav-link ${activeDocument === "privacy" ? "active fw-semibold" : ""}`}
            disabled={saving || blocker.state === "blocked" || pendingDocument !== null}
            onClick={() => requestDocumentChange("privacy")}
          >
            Privacy policy
          </button>
          <button
            type="button"
            className={`nav-link ${activeDocument === "terms" ? "active fw-semibold" : ""}`}
            disabled={saving || blocker.state === "blocked" || pendingDocument !== null}
            onClick={() => requestDocumentChange("terms")}
          >
            Terms &amp; conditions
          </button>
        </div>
        <span className="badge bg-light text-secondary border mb-2">
          {document.sections?.length || 0} sections
        </span>
      </div>

      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={saveChanges}>
        <div className="card border-0 shadow-sm rounded-3 mb-4">
          <div className="card-body p-4">
            <h2 className="h6 fw-bold mb-3">Document details</h2>
            <div className="row g-3">
              <div className="col-md-6">
                <label
                  htmlFor="legal-title"
                  className="form-label small fw-semibold"
                >
                  Title
                </label>
                <input
                  id="legal-title"
                  className="form-control"
                  value={document.title}
                  disabled={saving}
                  onChange={(event) =>
                    updateDocument("title", event.target.value)
                  }
                  required
                />
              </div>
              <div className="col-md-6">
                <label
                  htmlFor="legal-updated"
                  className="form-label small fw-semibold"
                >
                  Last updated (Auto-synced on save)
                </label>
                <input
                  id="legal-updated"
                  className="form-control bg-light"
                  value={document.lastUpdated}
                  disabled
                />
              </div>
              <div className="col-12">
                <label
                  htmlFor="legal-intro"
                  className="form-label small fw-semibold"
                >
                  Introduction
                </label>
                <textarea
                  id="legal-intro"
                  className="form-control"
                  rows="3"
                  value={document.introduction}
                  disabled={saving}
                  onChange={(event) =>
                    updateDocument("introduction", event.target.value)
                  }
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h5 fw-bold mb-0">Document sections</h2>
          <button
            type="button"
            className="btn btn-sm btn-outline-dark"
            onClick={openAddSection}
            disabled={saving}
          >
            <HiPlus className="me-1" aria-hidden="true" />
            Add section
          </button>
        </div>
        <div className="d-grid gap-3 mb-4">
          {document.sections.map((section, index) => (
            <section
              className="card border-0 shadow-sm rounded-3"
              key={section._id || index}
              ref={index === document.sections.length - 1 ? lastSectionRef : null}
            >
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                  <div className="flex-grow-1">
                    <label
                      htmlFor={`legal-section-title-${index}`}
                      className="form-label small fw-semibold"
                    >
                      Section title
                    </label>
                    <input
                      id={`legal-section-title-${index}`}
                      className="form-control"
                      value={section.title}
                      disabled={saving}
                      onChange={(event) =>
                        updateSection(index, "title", event.target.value)
                      }
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger mt-4"
                    onClick={() =>
                      setSectionToDelete({ index, title: section.title })
                    }
                    disabled={saving}
                    aria-label={`Remove ${section.title}`}
                  >
                    <HiTrash aria-hidden="true" />
                  </button>
                </div>
                <label
                  htmlFor={`legal-section-content-${index}`}
                  className="form-label small fw-semibold"
                >
                  Section content
                </label>
                <textarea
                  id={`legal-section-content-${index}`}
                  className="form-control mb-3"
                  rows="3"
                  value={section.content}
                  disabled={saving}
                  onChange={(event) =>
                    updateSection(index, "content", event.target.value)
                  }
                  required
                />
                <label
                  htmlFor={`legal-section-list-${index}`}
                  className="form-label small fw-semibold"
                >
                  List items{" "}
                  <span className="text-muted fw-normal">(one per line)</span>
                </label>
                <textarea
                  id={`legal-section-list-${index}`}
                  className="form-control"
                  rows="3"
                  value={(section.list || []).join("\n")}
                  disabled={saving}
                  onChange={(event) =>
                    updateSection(index, "list", event.target.value)
                  }
                />
              </div>
            </section>
          ))}
        </div>
        <div className="d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-dark fw-semibold px-4"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save document"}
          </button>
        </div>
      </form>

      {sectionToDelete && (
        <ConfirmDeleteModal
          itemName={sectionToDelete.title}
          itemType="legal section"
          isDeleting={saving}
          onCancel={() => setSectionToDelete(null)}
          onConfirm={confirmRemoveSection}
        />
      )}

      {showSectionModal && (
        <div
          className="modal show d-block"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-section-modal-title"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow rounded-3">
              <form onSubmit={addSection}>
                <div className="modal-header border-bottom px-4 py-3">
                  <h2
                    id="legal-section-modal-title"
                    className="modal-title h5 fw-bold"
                  >
                    Add document section
                  </h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowSectionModal(false)}
                    aria-label="Close"
                    disabled={saving}
                  ></button>
                </div>
                <div className="modal-body p-4">
                  {sectionFormError && (
                    <div className="alert alert-danger py-2" role="alert">
                      {sectionFormError}
                    </div>
                  )}
                  <label
                    htmlFor="new-legal-section-title"
                    className="form-label fw-semibold"
                  >
                    Section title
                  </label>
                  <input
                    id="new-legal-section-title"
                    className="form-control mb-3"
                    value={newSection.title}
                    disabled={saving}
                    onChange={(event) =>
                      setNewSection({
                        ...newSection,
                        title: event.target.value,
                      })
                    }
                    required
                  />
                  <label
                    htmlFor="new-legal-section-content"
                    className="form-label fw-semibold"
                  >
                    Section content
                  </label>
                  <textarea
                    id="new-legal-section-content"
                    className="form-control mb-3"
                    rows="4"
                    value={newSection.content}
                    disabled={saving}
                    onChange={(event) =>
                      setNewSection({
                        ...newSection,
                        content: event.target.value,
                      })
                    }
                    required
                  />
                  <label
                    htmlFor="new-legal-section-list"
                    className="form-label fw-semibold"
                  >
                    List items{" "}
                    <span className="text-muted fw-normal">(one per line, optional)</span>
                  </label>
                  <textarea
                    id="new-legal-section-list"
                    className="form-control"
                    rows="3"
                    value={newSection.listItems}
                    disabled={saving}
                    onChange={(event) =>
                      setNewSection({
                        ...newSection,
                        listItems: event.target.value,
                      })
                    }
                  />
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowSectionModal(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-dark fw-semibold"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Add section"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {(blocker.state === "blocked" || pendingDocument !== null) && (
        <div
          className="modal show d-block"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-changes-title"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1100 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow rounded-3">
              <div className="modal-header border-bottom px-4 py-3">
                <h2
                  id="unsaved-changes-title"
                  className="modal-title h5 fw-bold"
                >
                  Unsaved changes
                </h2>
              </div>
              <div className="modal-body p-4">
                <p className="mb-0">
                  This document has unsaved edits. Save them before leaving,
                  discard them, or stay on this page.
                </p>
              </div>
              <div className="modal-footer border-top px-4 py-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={stayOnPage}
                  disabled={saving}
                >
                  Stay on page
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={discardAndContinue}
                  disabled={saving}
                >
                  Discard changes
                </button>
                <button
                  type="button"
                  className="btn btn-dark fw-semibold"
                  onClick={saveAndContinue}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
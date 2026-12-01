import { useCallback, useEffect, useRef, useState } from "react";
import {
  createService,
  deleteService,
  getServices,
  updateService,
} from "../api/services";
import ServiceIcon from "../Components/ServiceIcon";
import IconUploadField from "./Components/IconUploadField";
import ConfirmDeleteModal from "./Components/ConfirmDeleteModal";
import AdminTableSkeleton from "./Components/AdminTableSkeleton";
import useToast from "./Components/useToast";
import { serviceIconOptions } from "../data/ServiceIcons";
import { HiPencil, HiPlus, HiTrash } from "react-icons/hi";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageSize = 5 * 1024 * 1024;

const initialFormState = {
  title: "",
  description: "",
  icon: "search",
  image: "",
  order: 0,
};

export default function ServiceManagement() {
  const showToast = useToast();
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentServiceId, setCurrentServiceId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState("");
  const imagePreviewUrl = useRef("");

  useEffect(() => {
    return () => {
      if (imagePreviewUrl.current) {
        URL.revokeObjectURL(imagePreviewUrl.current);
      }
    };
  }, []);

  const setSelectedImage = (file) => {
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
    }

    const previewUrl = file ? URL.createObjectURL(file) : "";
    imagePreviewUrl.current = previewUrl;
    setImagePreview(previewUrl);
    setImageFile(file);
  };

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setServices(await getServices());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load services.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const fetchServices = async () => {
      try {
        const items = await getServices();
        if (active) setServices(items);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load services.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchServices();
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setCurrentServiceId(null);
    setFormData({ ...initialFormState, order: services.length });
    setSelectedImage(null);
    setImageError("");
    setError("");
    setShowModal(true);
  };

  const openEdit = (service) => {
    setCurrentServiceId(service._id);
    setFormData({
      title: service.title || "",
      description: service.description || "",
      icon: service.icon || "search",
      image: service.image || "",
      order: service.order ?? 0,
    });
    setSelectedImage(null);
    setImageError("");
    setError("");
    setShowModal(true);
  };

  const isCustomIcon = formData.icon.startsWith("data:image/");

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && !allowedImageTypes.has(file.type)) {
      setSelectedImage(null);
      setImageError("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file && file.size > maxImageSize) {
      setSelectedImage(null);
      setImageError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImageError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!imageFile && !formData.image) {
      setImageError("Choose an image to upload.");
      return;
    }
    setSubmitting(true);
    setError("");
    setImageError("");

    try {
      const requestData = new FormData();
      requestData.append("title", formData.title);
      requestData.append("description", formData.description);
      requestData.append("icon", formData.icon);
      requestData.append("order", String(formData.order));
      if (imageFile) {
        requestData.append("image", imageFile);
      } else {
        requestData.append("image", formData.image);
      }

      if (currentServiceId === null) {
        await createService(requestData);
        showToast("Service created.");
      } else {
        await updateService(currentServiceId, requestData);
        showToast("Service updated.");
      }

      setShowModal(false);
      await loadServices();
    } catch (requestError) {
      showToast(
        requestError instanceof Error
          ? requestError.message
          : "Could not save this service.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!serviceToDelete) return;

    setDeletingId(serviceToDelete._id);
    setError("");

    try {
      await deleteService(serviceToDelete._id);
      setServiceToDelete(null);
      showToast("Service deleted.");
      await loadServices();
    } catch (requestError) {
      showToast(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete this service.",
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="admin-page-header d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="admin-page-header-copy">
          <h1 className="h3 fw-bold text-dark mb-1">Services Management</h1>
          <p className="text-muted small mb-0">
            Add, configure, and manage your offered business services.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn btn-dark fw-semibold px-3"
        >
          <HiPlus className="me-2" aria-hidden="true" />
          Add New Service
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}
      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          {loading ? (
            <AdminTableSkeleton type="services" />
          ) : services.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-0">
                No services found. Add your first service offering!
              </p>
            </div>
          ) : (
            <div
              className="table-responsive admin-table-responsive"
              role="region"
              aria-label="Service management table"
              tabIndex={0}
            >
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-secondary small text-uppercase">
                  <tr>
                    <th className="py-3 ps-4">Service Title</th>
                    <th className="py-3">Icon</th>
                    <th className="py-3">Description</th>
                    <th className="py-3">Order</th>
                    <th className="py-3 text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service._id}>
                      <td className="ps-4 fw-semibold text-dark">
                        {service.title}
                      </td>
                      <td>
                        <ServiceIcon name={service.icon} size={22} />
                      </td>
                      <td
                        className="text-muted small text-truncate"
                        style={{ maxWidth: "350px" }}
                      >
                        {service.description}
                      </td>
                      <td>{service.order}</td>
                      <td className="text-end pe-4 text-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="btn btn-sm border-0 bg-transparent text-secondary me-2 p-1"
                          aria-label={`Edit ${service.title}`}
                          title={`Edit ${service.title}`}
                        >
                          <HiPencil className="fs-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setServiceToDelete(service)}
                          className="btn btn-sm border-0 bg-transparent text-danger p-1"
                          disabled={deletingId === service._id}
                          aria-label={`Delete ${service.title}`}
                          title={`Delete ${service.title}`}
                        >
                          <HiTrash className="fs-5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {serviceToDelete && (
        <ConfirmDeleteModal
          itemName={serviceToDelete.title}
          itemType="service"
          isDeleting={deletingId === serviceToDelete._id}
          onCancel={() => setServiceToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      {showModal && (
        <div
          className="modal show d-block"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow rounded-3">
              <div className="modal-header border-bottom px-4 py-3">
                <h2 id="service-modal-title" className="modal-title h5 fw-bold">
                  {currentServiceId === null ? "Add New Service" : "Edit Service"}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                  disabled={submitting}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  {error && (
                    <div className="alert alert-danger py-2" role="alert">
                      {error}
                    </div>
                  )}
                  <div className="row g-3">
                    <div className="col-12">
                      <label
                        htmlFor="service-title"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Service Title
                      </label>
                      <input
                        id="service-title"
                        type="text"
                        className="form-control"
                        value={formData.title}
                        maxLength={150}
                        onChange={(event) =>
                          setFormData({ ...formData, title: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label
                        htmlFor="service-icon"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Icon
                      </label>
                      <select
                        id="service-icon"
                        className="form-select"
                        value={isCustomIcon ? "custom" : formData.icon}
                        onChange={(event) => {
                          if (event.target.value !== "custom") {
                            setFormData({ ...formData, icon: event.target.value });
                          }
                        }}
                      >
                        {isCustomIcon && <option value="custom">Uploaded custom icon</option>}
                        {serviceIconOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <IconUploadField
                        id="service-custom-icon"
                        value={formData.icon}
                        onChange={(icon) => {
                          setError("");
                          setFormData((current) => ({ ...current, icon }));
                        }}
                        onError={setError}
                      />
                    </div>
                    <div className="col-md-6">
                      <label
                        htmlFor="service-order"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Display Order
                      </label>
                      <input
                        id="service-order"
                        type="number"
                        className="form-control"
                        min="0"
                        step="1"
                        value={formData.order}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            order: Number(event.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="col-12">
                      <label
                        htmlFor="service-image"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Service Image
                      </label>
                      <input
                        id="service-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="form-control"
                        onChange={handleImageChange}
                        required={!formData.image}
                        aria-describedby="service-image-help"
                      />
                      <div id="service-image-help" className="form-text">
                        JPEG, PNG, or WebP; maximum size 5 MB.
                      </div>
                      {imageError && (
                        <div className="invalid-feedback d-block" role="alert">
                          {imageError}
                        </div>
                      )}
                      {(imagePreview || formData.image) && (
                        <img
                          src={imagePreview || formData.image}
                          alt="Service image preview"
                          className="img-thumbnail mt-2"
                          style={{ maxHeight: "180px", maxWidth: "100%" }}
                        />
                      )}
                    </div>
                    <div className="col-12">
                      <label
                        htmlFor="service-description"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Description
                      </label>
                      <textarea
                        id="service-description"
                        className="form-control"
                        rows="3"
                        value={formData.description}
                        maxLength={2000}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            description: event.target.value,
                          })
                        }
                        required
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={() => setShowModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-dark px-4 fw-semibold"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Saving..."
                      : currentServiceId === null
                        ? "Save Service"
                        : "Update Service"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

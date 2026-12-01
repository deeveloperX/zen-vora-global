import { useState, useEffect, useRef, useCallback } from "react";
import {
  getAdminBlogs,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "../api/blogs";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import ConfirmDeleteModal from "./Components/ConfirmDeleteModal";
import AdminTableSkeleton from "./Components/AdminTableSkeleton";
import useToast from "./Components/useToast";
import { HiPencil, HiPlus, HiTrash } from "react-icons/hi";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageSize = 5 * 1024 * 1024;

const editorModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "link"],
    ["clean"],
  ],
};

const hasRichTextContent = (content) => {
  const text = new DOMParser().parseFromString(content, "text/html").body
    .textContent;
  return Boolean(text?.trim());
};

// Helper function to automatically generate a URL-friendly slug from the title
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

const createUniqueSlug = (title, existingBlogs) => {
  const baseSlug = slugify(title) || "blog-post";
  const existingSlugs = new Set(existingBlogs.map((blog) => blog.slug));
  let slug = baseSlug;
  let suffix = 2;

  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
};

export default function BlogManagement() {
  const showToast = useToast();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // State for error handling

  const fetchBlogs = useCallback(async () => {
    try {
      const data = await getAdminBlogs();
      setBlogs(data);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setError("Failed to load blog posts. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch blogs from MongoDB backend on component load
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBlogs();
  }, [fetchBlogs]);

  // Modal & Form State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentBlogId, setCurrentBlogId] = useState(null);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const initialFormState = {
    title: "",
    category: "",
    excerpt: "",
    content: "",
    author: "",
    readTime: "",
    image: "",
    published: true, // Default to published for new posts
  };

  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [contentError, setContentError] = useState("");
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

  const handleInputChange = (e) => {
    const {name, type, checked, value} = e.target;
    const fieldValue = type === "checkbox" ? checked : value;
    setFormData({ ...formData, [name]: fieldValue });
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && !allowedImageTypes.has(file.type)) {
      setSelectedImage(null);
      setImageError("Choose a JPEG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }
    if (file && file.size > maxImageSize) {
      setSelectedImage(null);
      setImageError("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImageError("");
  };

  const handleContentChange = (content) => {
    setFormData((previousFormData) => ({ ...previousFormData, content }));
    if (hasRichTextContent(content)) {
      setContentError("");
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setIsEditing(false);
    setFormData(initialFormState);
    setContentError("");
    setSelectedImage(null);
    setImageError("");
    setShowModal(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (blog) => {
    setIsEditing(true);
    setCurrentBlogId(blog._id);
    setFormData({
      title: blog.title || "",
      category: blog.category || "",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      author: blog.author || "",
      readTime: blog.readTime || "",
      image: blog.coverImage || blog.image || "",
      published: blog.published ?? true, // Map backend published status back to frontend
    });
    setContentError("");
    setSelectedImage(null);
    setImageError("");
    setShowModal(true);
  };

  // Submit form (Create or Update) to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasRichTextContent(formData.content)) {
      setContentError("Blog content is required.");
      return;
    }
    if (!imageFile && !formData.image) {
      setImageError("Choose a cover image to upload.");
      return;
    }
    setContentError("");
    setImageError("");
    setSubmitting(true);

    // Construct the payload matching backend Mongoose schema requirements
    const payload = {
      title: formData.title,
      // Generate slug only for new posts; keep existing slug for edits
      ...(isEditing ? {} : { slug: createUniqueSlug(formData.title, blogs) }),
      category: formData.category,
      excerpt: formData.excerpt,
      content: formData.content,
      author: formData.author,
      readTime: formData.readTime,
      coverImage: formData.image, // Maps frontend 'image' to backend 'coverImage'
      published: formData.published, // Passes true/false to MongoDB backend
    };
    const requestPayload = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      requestPayload.append(key, String(value ?? ""));
    });
    if (imageFile) {
      requestPayload.append("image", imageFile);
    }

    try {
      if (isEditing) {
        await updateBlogPost(currentBlogId, requestPayload);
      } else {
        await createBlogPost(requestPayload);
      }
      showToast(isEditing ? "Blog post updated." : "Blog post created.");
      setShowModal(false);
      fetchBlogs(); // Refresh list from server
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save blog post.";
      showToast(
        !isEditing && /E11000|duplicate key/i.test(message)
          ? "This blog URL is already in use. Please try again."
          : message,
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete blog post from Backend
  const confirmDelete = async () => {
    if (!blogToDelete) return;
    setDeletingId(blogToDelete._id);

    try {
      await deleteBlogPost(blogToDelete._id);
      setBlogToDelete(null);
      showToast("Blog post deleted.");
      await fetchBlogs();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete blog post.",
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header section with Create Button */}
      <div className="admin-page-header d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div className="admin-page-header-copy">
          <h1 className="h3 fw-bold text-dark mb-1">Blog Management</h1>
          <p className="text-muted small mb-0">
            Create, edit, and delete your website blog posts.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn btn-dark fw-semibold px-3"
        >
          <HiPlus className="me-2" aria-hidden="true" /> Add New Blog
        </button>
      </div>
      {/* Visible Error Banner for Admin */}
      {error && (
        <div className="alert alert-danger text-center rounded-4 shadow-sm py-4 mb-4">
          <h5 className="fw-bold mb-1">Admin Dashboard Error</h5>
          <p className="mb-0">{error}</p>
        </div>
      )}
      {/* Main Table Card */}
      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          {loading ? (
            <AdminTableSkeleton type="blogs" />
          ) : blogs.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-0">
                No blog posts found. Create your first one!
              </p>
            </div>
          ) : (
            <div
              className="table-responsive admin-table-responsive"
              role="region"
              aria-label="Blog management table"
              tabIndex={0}
            >
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-secondary small uppercase">
                  <tr>
                    <th className="py-3 ps-4">Title</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Author</th>
                    <th className="py-3">Read Time</th>
                    <th className="py-3 text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog._id}>
                      <td
                        className="ps-4 fw-semibold text-dark"
                        style={{ maxWidth: "300px" }}
                      >
                        <div className="text-truncate">{blog.title}</div>
                        <small className="text-muted fw-normal text-truncate d-block">
                          {blog.excerpt}
                        </small>
                      </td>
                      <td>
                        <span className="badge bg-light text-primary border border-primary-subtle px-2 py-1">
                          {blog.category || "General"}
                        </span>
                      </td>
                      <td className="text-muted small">
                        {blog.author || "Admin"}
                      </td>
                      <td className="text-muted small">
                        {blog.readTime || "5 min"}
                      </td>
                      <td className="text-end pe-4">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(blog)}
                          className="btn btn-sm border-0 bg-transparent text-secondary me-2 p-1"
                          aria-label={`Edit ${blog.title}`}
                          title={`Edit ${blog.title}`}
                        >
                          <HiPencil className="fs-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlogToDelete(blog)}
                          className="btn btn-sm border-0 bg-transparent text-danger p-1"
                          disabled={deletingId === blog._id}
                          aria-label={`Delete ${blog.title}`}
                          title={`Delete ${blog.title}`}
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

      {blogToDelete && (
        <ConfirmDeleteModal
          itemName={blogToDelete.title}
          itemType="blog post"
          isDeleting={deletingId === blogToDelete._id}
          onCancel={() => setBlogToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow rounded-3">
              <div className="modal-header border-bottom px-4 py-3">
                <h5 className="modal-title fw-bold">
                  {isEditing ? "Edit Blog Post" : "Create New Blog Post"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Blog Title
                      </label>
                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        value={formData.title}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Category
                      </label>
                      <input
                        type="text"
                        name="category"
                        className="form-control"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Author
                      </label>
                      <input
                        type="text"
                        name="author"
                        className="form-control"
                        value={formData.author}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-12">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          name="published"
                          className="form-check-input"
                          checked={formData.published}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label fw-semibold small text-secondary">
                          Published
                        </label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Read Time (e.g., "5 min read")
                      </label>
                      <input
                        type="text"
                        name="readTime"
                        className="form-control"
                        value={formData.readTime}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label
                        htmlFor="blog-cover-image"
                        className="form-label fw-semibold small text-secondary"
                      >
                        Cover Image
                      </label>
                      <input
                        id="blog-cover-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="form-control"
                        onChange={handleImageChange}
                        required={!formData.image}
                        aria-describedby="blog-cover-image-help"
                      />
                      <div id="blog-cover-image-help" className="form-text">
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
                          alt="Blog cover preview"
                          className="img-thumbnail mt-2"
                          style={{ maxHeight: "180px", maxWidth: "100%" }}
                        />
                      )}
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Excerpt / Short Description
                      </label>
                      <textarea
                        name="excerpt"
                        className="form-control"
                        rows="2"
                        value={formData.excerpt}
                        onChange={handleInputChange}
                      ></textarea>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Full Content
                      </label>
                      <ReactQuill
                        className="blog-content-editor"
                        theme="snow"
                        value={formData.content}
                        onChange={handleContentChange}
                        modules={editorModules}
                        aria-label="Full blog content"
                      />
                      {contentError && (
                        <div className="invalid-feedback d-block" role="alert">
                          {contentError}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={() => setShowModal(false)}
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
                      : isEditing
                      ? "Update Post"
                      : "Publish Post"}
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
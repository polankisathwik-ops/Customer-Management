import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  Eye,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CREATE_DELETE_ROLES = ["admin", "manager", "staff"];
const EDIT_ROLES = ["admin", "manager", "staff", "support"];

function formatDate(dateString) {
  if (!dateString) return "—";
  const d = new Date(dateString);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

function escapeCsv(value) {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const canCreateOrDelete = CREATE_DELETE_ROLES.includes(user?.role);
  const canEdit = EDIT_ROLES.includes(user?.role);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");
      const data = response.data;
      const customerList = Array.isArray(data)
        ? data
        : data.customers || data.data || [];

      setCustomers(customerList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const processedCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? customers.filter((c) =>
          [c.name, c.email, c.phone, c.address].some((field) =>
            String(field || "")
              .toLowerCase()
              .includes(query)
          )
        )
      : [...customers];

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "");
        case "name-desc":
          return (b.name || "").localeCompare(a.name || "");
        case "email-asc":
          return (a.email || "").localeCompare(b.email || "");
        case "newest":
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

    return filtered;
  }, [customers, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(processedCustomers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedCustomers = processedCustomers.slice(
    startIndex,
    startIndex + pageSize
  );

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await api.delete(`/customers/${customerToDelete._id}`);
      setCustomers((prev) =>
        prev.filter((c) => c._id !== customerToDelete._id)
      );
      if (selectedCustomer?._id === customerToDelete._id) {
        setSelectedCustomer(null);
      }
      setSuccess(`Customer "${customerToDelete.name}" deleted successfully.`);
      setCustomerToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete customer.");
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ["Name", "Email", "Phone", "Address", "Created At"];
    const rows = processedCustomers.map((c) => [
      escapeCsv(c.name),
      escapeCsv(c.email),
      escapeCsv(c.phone),
      escapeCsv(c.address),
      escapeCsv(formatDate(c.createdAt)),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `customers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Customer Management</h1>
          <p>View, search, sort, and manage all your customer records.</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportCsv}
            disabled={loading || processedCustomers.length === 0}
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchCustomers}
            disabled={loading}
          >
            <RefreshCw size={16} />
            <span>Refresh</span>
          </button>

          {canCreateOrDelete && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/customers/add")}
            >
              <Plus size={16} />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      <div className="stats-row">
        <div className="dashboard-card">
          <div className="card-icon">
            <Users size={22} />
          </div>
          <h3>Total Customers</h3>
          <div className="stat-value">{customers.length}</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, email, phone, or address..."
          />
        </div>

        <div className="toolbar-controls">
          <select
            className="select-input"
            value={sortBy}
            onChange={handleSortChange}
            aria-label="Sort customers"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="email-asc">Email (A–Z)</option>
          </select>

          <select
            className="select-input"
            value={pageSize}
            onChange={handlePageSizeChange}
            aria-label="Rows per page"
          >
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {loading ? (
        <p>Loading customers...</p>
      ) : (
        <div className="customer-table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedCustomers.length > 0 ? (
                paginatedCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.address}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View details"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          <Eye size={15} />
                        </button>

                        {canEdit && (
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit customer"
                            onClick={() =>
                              navigate(`/customers/edit/${customer._id}`)
                            }
                          >
                            <Pencil size={15} />
                          </button>
                        )}

                        {canCreateOrDelete && (
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            title="Delete customer"
                            onClick={() => setCustomerToDelete(customer)}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    {search.trim()
                      ? "No customers match your search."
                      : "No customers found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {processedCustomers.length > 0 && (
            <div className="pagination-bar">
              <span>
                Showing {startIndex + 1}–
                {Math.min(startIndex + pageSize, processedCustomers.length)} of{" "}
                {processedCustomers.length}
              </span>

              <div className="pagination-controls">
                <button
                  type="button"
                  className="icon-btn"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  className="icon-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {selectedCustomer && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedCustomer(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Customer Details</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="detail-grid">
              <div className="detail-row">
                <span className="detail-label">Name</span>
                <span className="detail-value">{selectedCustomer.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span className="detail-value">{selectedCustomer.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{selectedCustomer.phone}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Address</span>
                <span className="detail-value">{selectedCustomer.address}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Created</span>
                <span className="detail-value">
                  {formatDate(selectedCustomer.createdAt)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">
                  {formatDate(selectedCustomer.updatedAt)}
                </span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>
              {canEdit && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    navigate(`/customers/edit/${selectedCustomer._id}`)
                  }
                >
                  <Pencil size={15} />
                  <span>Edit</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {customerToDelete && (
        <div
          className="modal-backdrop"
          onClick={() => !deleting && setCustomerToDelete(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Customer</h2>
              <button
                type="button"
                className="icon-btn"
                disabled={deleting}
                onClick={() => setCustomerToDelete(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <p>
              Are you sure you want to delete{" "}
              <strong>{customerToDelete.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={deleting}
                onClick={() => setCustomerToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                <Trash2 size={15} />
                <span>{deleting ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;

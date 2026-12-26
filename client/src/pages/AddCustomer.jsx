import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import api from "../services/api";

function AddCustomer() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditMode) return;

    let active = true;
    setLoading(true);
    setError("");

    api
      .get(`/customers/${id}`)
      .then((res) => {
        if (!active) return;
        const c = res.data;
        setFormData({
          name: c.name || "",
          email: c.email || "",
          phone: c.phone || "",
          address: c.address || "",
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || "Failed to load customer details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isEditMode) {
        await api.put(`/customers/${id}`, formData);
      } else {
        await api.post("/customers", formData);
      }
      navigate("/customers");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${isEditMode ? "update" : "create"} customer.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isEditMode ? "Edit Customer" : "Add Customer"}</h1>
          <p>
            {isEditMode
              ? "Update customer contact and address details."
              : "Create a new customer record."}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/customers")}
          >
            <ArrowLeft size={16} />
            <span>Back to Customers</span>
          </button>
        </div>
      </div>

      <div className="form-card">
        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p>Loading customer details...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="customer-name">Full Name</label>
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customer-email">Email</label>
                <input
                  id="customer-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter customer email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customer-phone">Phone</label>
                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customer-address">Address</label>
                <textarea
                  id="customer-address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter customer address"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/customers")}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Save size={16} />
                <span>
                  {submitting
                    ? "Saving..."
                    : isEditMode
                    ? "Update Customer"
                    : "Create Customer"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AddCustomer;

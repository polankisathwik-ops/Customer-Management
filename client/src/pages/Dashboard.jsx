import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Users, UserPlus, ShieldCheck, ArrowRight } from "lucide-react";
import api from "../services/api";

const CREATE_DELETE_ROLES = ["admin", "manager", "staff"];
const EDIT_ROLES = ["admin", "manager", "staff", "support"];

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const role = user?.role || "user";
  const canCreateOrDelete = CREATE_DELETE_ROLES.includes(role);
  const canEdit = EDIT_ROLES.includes(role);

  useEffect(() => {
    let active = true;
    api
      .get("/customers")
      .then((res) => {
        if (!active) return;
        const data = res.data;
        const list = Array.isArray(data)
          ? data
          : data?.customers || data?.data || [];
        setCustomers(list);
      })
      .catch(() => {
        if (active) setCustomers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const recentCustomers = customers.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name || "User"}!</h1>
          <p>Manage your customers and account from one place.</p>
        </div>

        <div className="header-actions">
          {canCreateOrDelete && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/customers/add")}
            >
              <UserPlus size={16} />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <div className="card-icon">
            <Users size={24} />
          </div>
          <h3>Total Customers</h3>
          <div className="stat-value">{loading ? "—" : customers.length}</div>
          <p>View, search, sort, and manage all customer records.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/customers")}
          >
            View Customers
          </button>
        </div>

        <div className="dashboard-card">
          <div className="card-icon">
            <UserPlus size={24} />
          </div>
          <h3>Add Customer</h3>
          <p>
            {canCreateOrDelete
              ? "Create a new customer record in the directory."
              : "Requires admin, manager, or staff role to create customers."}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canCreateOrDelete}
            onClick={() => navigate("/customers/add")}
          >
            Add Customer
          </button>
        </div>

        <div className="dashboard-card">
          <div className="card-icon">
            <ShieldCheck size={24} />
          </div>
          <h3>Account</h3>
          <p>
            Signed in as <strong>{user?.email || "—"}</strong>
          </p>
          <p>
            Role: <span className="role-badge">{role}</span>
          </p>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section-card">
          <div className="section-card-header">
            <h2>Recent Customers</h2>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/customers")}
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {loading ? (
            <p className="recent-item-sub">Loading recent customers...</p>
          ) : recentCustomers.length > 0 ? (
            <div className="recent-list">
              {recentCustomers.map((customer) => (
                <div key={customer._id} className="recent-item">
                  <div>
                    <div className="recent-item-title">{customer.name}</div>
                    <div className="recent-item-sub">
                      {customer.email} · {customer.phone}
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => navigate(`/customers/edit/${customer._id}`)}
                    >
                      Edit
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="recent-item-sub">No customers added yet.</p>
          )}
        </div>

        <div className="section-card">
          <div className="section-card-header">
            <h2>Role Permissions</h2>
            <span className="role-badge">{role}</span>
          </div>

          <div className="permission-list">
            <div className="permission-item">
              <span>View Customers</span>
              <span className="perm-badge perm-allowed">Allowed</span>
            </div>
            <div className="permission-item">
              <span>Create Customers</span>
              <span
                className={`perm-badge ${
                  canCreateOrDelete ? "perm-allowed" : "perm-denied"
                }`}
              >
                {canCreateOrDelete ? "Allowed" : "Restricted"}
              </span>
            </div>
            <div className="permission-item">
              <span>Edit Customers</span>
              <span
                className={`perm-badge ${
                  canEdit ? "perm-allowed" : "perm-denied"
                }`}
              >
                {canEdit ? "Allowed" : "Restricted"}
              </span>
            </div>
            <div className="permission-item">
              <span>Delete Customers</span>
              <span
                className={`perm-badge ${
                  canCreateOrDelete ? "perm-allowed" : "perm-denied"
                }`}
              >
                {canCreateOrDelete ? "Allowed" : "Restricted"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

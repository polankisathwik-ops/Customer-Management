import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, UserPlus, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const CREATE_ROLES = ["admin", "manager", "staff"];

function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const canCreate = CREATE_ROLES.includes(user?.role);

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-mobile-header">
          <span className="brand-name">Navigation</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/customers"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <Users size={18} />
            <span>Customers</span>
          </NavLink>

          {canCreate && (
            <NavLink
              to="/customers/add"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <UserPlus size={18} />
              <span>Add Customer</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-footer-label">Signed in as</p>
          <p className="sidebar-footer-value">{user?.email || "Authenticated User"}</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

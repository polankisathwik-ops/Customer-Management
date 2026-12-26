import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, UserCircle2, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>

        <div className="navbar-brand" onClick={() => navigate("/dashboard")}>
          <span className="brand-icon-sm">C</span>
          <span className="brand-name">CustomerHub</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="user-pill">
          <UserCircle2 size={18} />
          <span className="user-name">{user?.name || user?.email || "User"}</span>
          <span className="role-badge">{user?.role || "user"}</span>
        </div>

        <button type="button" className="btn btn-outline-danger" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;


import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  FileBarChart,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  GraduationCap,
  Search,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  { name: "Overview", path: "/super-admin", icon: LayoutDashboard },
  { name: "Colleges", path: "/super-admin/colleges", icon: Building2 },
  { name: "College Admins", path: "/super-admin/college-admins", icon: Users },
  { name: "Reports", path: "/super-admin/reports", icon: FileBarChart },
  { name: "Settings", path: "/super-admin/settings", icon: Settings },
];

function SuperAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("Unable to log out. Please try again.");
    }
  };

  const currentPage =
    navigation.find((item) => item.path === location.pathname)?.name ||
    "Super Admin";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <GraduationCap size={27} />
            </div>
            <div>
              <h1 className="text-xl font-bold">
                Campus<span className="text-blue-400">Connect</span>
              </h1>
              <p className="text-[10px] tracking-[2px] text-slate-400">
                SUPER ADMIN
              </p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 px-5 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/super-admin"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-800 p-5">
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-slate-900 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold">
              SA
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Super Admin</p>
              <p className="text-xs text-slate-400">Platform Owner</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {currentPage}
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Super Admin / {currentPage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 md:flex">
              <Search size={17} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-36 bg-transparent text-sm outline-none"
              />
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={21} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              SA
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default SuperAdminLayout;

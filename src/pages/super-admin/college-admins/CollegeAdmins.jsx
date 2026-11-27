import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  Eye,
  Pencil,
  Mail,
  Building2,
  AlertCircle,
} from "lucide-react";

import { getCollegeAdmins } from "../../../services/collegeAdminService";

function CollegeAdmins() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCollegeAdmins();

      if (!result.success) {
        throw new Error(result.message || "Unable to load College Admins.");
      }

      setAdmins(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load College Admins."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        admin.name?.toLowerCase().includes(searchText) ||
        admin.email?.toLowerCase().includes(searchText) ||
        admin.college_name?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || admin.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [admins, search, statusFilter]);

  const activeCount = admins.filter(
    (admin) => admin.status === "Active"
  ).length;

  const inactiveCount = admins.filter(
    (admin) => admin.status === "Inactive"
  ).length;

  const blockedCount = admins.filter(
    (admin) => admin.status === "Blocked"
  ).length;

  const stats = [
    {
      label: "Total Admins",
      value: admins.length,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Active Admins",
      value: activeCount,
      icon: UserCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "Inactive / Blocked",
      value: inactiveCount + blockedCount,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Platform Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            College Admins
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage administrators and their college assignments.
          </p>
        </div>

        <Link
          to="/super-admin/college-admins/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add College Admin
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {loading ? "—" : stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Administrator Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              All registered College Admin accounts.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search admins..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>

            <button
              type="button"
              onClick={fetchAdmins}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                Unable to load administrators
              </p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Administrator</th>
                <th className="px-6 py-4 font-semibold">Assigned College</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Last Login</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    Loading administrators...
                  </td>
                </tr>
              ) : filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center">
                    <Users size={35} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-semibold text-slate-700">
                      {admins.length === 0
                        ? "No College Admins yet"
                        : "No matching administrators"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {admins.length === 0
                        ? "Create an administrator to get started."
                        : "Try changing your search or filters."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((admin) => (
                  <tr
                    key={admin.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {admin.name?.charAt(0)?.toUpperCase() || "A"}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {admin.name}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail size={13} />
                            {admin.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Building2 size={16} className="text-slate-400" />
                        {admin.college_name || "College not assigned"}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          admin.status === "Active"
                            ? "bg-emerald-100 text-emerald-700"
                            : admin.status === "Blocked"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {admin.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {admin.last_login
                        ? new Date(
                            admin.last_login.replace(" ", "T")
                          ).toLocaleString()
                        : "Never logged in"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/super-admin/college-admins/${admin.id}`}
                          title="View admin"
                          aria-label={`View ${admin.name}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          to={`/super-admin/college-admins/edit/${admin.id}`}
                          title="Edit admin (coming soon)"
                          aria-label={`Edit ${admin.name}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                        >
                          <Pencil size={17} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
          Showing {loading ? 0 : filteredAdmins.length} of {admins.length} administrators
        </div>
      </div>
    </div>
  );
}

export default CollegeAdmins;
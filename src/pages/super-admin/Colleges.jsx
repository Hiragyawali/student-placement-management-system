
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Building2,
  Users,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  getColleges,
  updateCollege,
  deleteCollege,
} from "../../services/collegeService";

function Colleges() {
  const [colleges, setColleges] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchColleges = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getColleges();

      if (result.success) {
        setColleges(result.data || []);
      } else {
        setError(result.message || "Unable to load colleges.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not connect to the backend. Check XAMPP."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  const handleStatusChange = async (college, status) => {
    try {
      const result = await updateCollege({ ...college, status });

      if (!result.success) {
        alert(result.message || "Status update failed.");
        return;
      }

      await fetchColleges();
    } catch (err) {
      alert(err.response?.data?.message || "Status update failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this college?")) {
      return;
    }

    try {
      const result = await deleteCollege(id);

      if (result.success) {
        setColleges((previous) =>
          previous.filter((college) => String(college.id) !== String(id))
        );
      } else {
        alert(result.message || "Could not delete college.");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete college.");
    }
  };

  const filteredColleges = colleges.filter((college) => {
    const term = search.toLowerCase();

    const matchesSearch =
      college.name?.toLowerCase().includes(term) ||
      college.code?.toLowerCase().includes(term) ||
      college.email?.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "All" || college.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = colleges.filter(
    (college) => college.status === "Active"
  ).length;

  const pendingCount = colleges.filter(
    (college) => college.status === "Pending"
  ).length;

  const stats = [
    {
      label: "Total Colleges",
      value: colleges.length,
      icon: Building2,
    },
    {
      label: "Active Colleges",
      value: activeCount,
      icon: CheckCircle,
    },
    {
      label: "Pending Colleges",
      value: pendingCount,
      icon: Clock,
    },
    {
      label: "Total Students",
      value: colleges.reduce(
        (total, college) => total + Number(college.students || 0),
        0
      ),
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Colleges</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all registered colleges on the platform.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchColleges}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/super-admin/colleges/add"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add College
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <Icon size={20} className="text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by college name, code or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500">
                <th className="px-4 py-3 font-medium">College</th>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Students</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-gray-500">
                    Loading colleges...
                  </td>
                </tr>
              ) : filteredColleges.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-gray-500">
                    No colleges found.
                  </td>
                </tr>
              ) : (
                filteredColleges.map((college) => (
                  <tr
                    key={college.id}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-900">
                        {college.name}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {college.email}
                      </div>
                    </td>

                    <td className="px-4 py-4 font-medium text-gray-700">
                      {college.code}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {[college.city, college.state]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {college.students || 0}
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={college.status}
                        onChange={(e) =>
                          handleStatusChange(college, e.target.value)
                        }
                        className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs"
                      >
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/super-admin/colleges/${college.id}`}
                          title="View"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          to={`/super-admin/colleges/edit/${college.id}`}
                          title="Edit"
                          className="text-amber-600 hover:text-amber-800"
                        >
                          <Edit size={17} />
                        </Link>

                        <button
                          onClick={() => handleDelete(college.id)}
                          title="Delete"
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Colleges;

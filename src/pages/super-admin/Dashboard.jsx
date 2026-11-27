import { useEffect, useState } from "react";
import {
  Building2,
  GraduationCap,
  Users,
  UserCheck,
  TrendingUp,
  ClipboardList,
  BriefcaseBusiness,
  Plus,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getColleges } from "../../services/collegeService";

function Dashboard() {
  const navigate = useNavigate();

  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getColleges();

      if (result.success) {
        setColleges(result.data || []);
      } else {
        setError(result.message || "Unable to load dashboard data.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the backend. Check XAMPP."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const activeCount = colleges.filter(
    (college) => college.status === "Active"
  ).length;

  const pendingCount = colleges.filter(
    (college) => college.status === "Pending"
  ).length;

  const stats = [
    {
      title: "Total Colleges",
      value: colleges.length,
      change: "Registered institutions",
      icon: Building2,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Total Students",
      value: "—",
      change: "Student module not connected",
      icon: GraduationCap,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "College Admins",
      value: "—",
      change: "Admin module not connected",
      icon: Users,
      color: "bg-orange-100 text-orange-700",
    },
    {
      title: "Placed Students",
      value: "—",
      change: "Placement module not connected",
      icon: UserCheck,
      color: "bg-green-100 text-green-700",
    },
  ];

  const recentColleges = [...colleges].slice(-5).reverse();

  return (
    <div>
      {/* Heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor colleges, students and placement activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => navigate("/super-admin/colleges/add")}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Plus size={18} />
            Add New College
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-900">
                {loading ? "..." : stat.value}
              </h3>

              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-slate-500">
                {stat.title === "Total Colleges" && (
                  <TrendingUp size={14} />
                )}
                {stat.change}
              </p>
            </div>
          );
        })}
      </div>

      {/* College status summary */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Colleges</p>
          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {loading ? "..." : activeCount}
          </h3>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Pending Colleges</p>
          <h3 className="mt-2 text-2xl font-bold text-orange-600">
            {loading ? "..." : pendingCount}
          </h3>
        </div>
      </div>

      {/* Tables and activity */}
      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h3 className="font-bold text-slate-900">Recent Colleges</h3>
              <p className="mt-1 text-xs text-slate-500">
                Recently added colleges on the platform
              </p>
            </div>

            <button
              onClick={() => navigate("/super-admin/colleges")}
              className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">College</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Students</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      Loading colleges...
                    </td>
                  </tr>
                ) : recentColleges.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      No colleges registered yet.
                      <br />
                      <button
                        onClick={() =>
                          navigate("/super-admin/colleges/add")
                        }
                        className="mt-2 font-semibold text-blue-700 hover:underline"
                      >
                        Add your first college
                      </button>
                    </td>
                  </tr>
                ) : (
                  recentColleges.map((college) => (
                    <tr
                      key={college.id}
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() =>
                        navigate(`/super-admin/colleges/${college.id}`)
                      }
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        {college.name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {[college.city, college.state]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">—</td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            college.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : college.status === "Pending"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {college.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">Recent Activity</h3>
          <p className="mt-1 text-xs text-slate-500">
            Activity tracking will be available soon.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center py-10 text-center">
            <div className="rounded-full bg-blue-100 p-4 text-blue-700">
              <ClipboardList size={26} />
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-700">
              No recent activity
            </p>
            <p className="mt-1 text-xs text-slate-500">
              System activities will appear here once activity tracking is implemented.
            </p>
          </div>
        </div>
      </div>

      {/* Placement summary */}
      <div className="mt-8 rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-900 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-blue-200">
              PLATFORM PLACEMENT SUMMARY
            </p>
            <h3 className="mt-2 text-3xl font-bold">Not available yet</h3>
            <p className="mt-2 text-sm text-blue-100">
              Placement statistics will appear after placement records are implemented.
            </p>
          </div>

          <div className="rounded-xl bg-white/10 p-4">
            <BriefcaseBusiness size={35} />
            <p className="mt-3 text-2xl font-bold">—</p>
            <p className="text-xs text-blue-100">Students placed</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;